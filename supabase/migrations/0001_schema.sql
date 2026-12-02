-- =============================================================================
-- JUNIOR Barber Club — 0001 Esquema base
-- Ejecutar en el SQL Editor de Supabase en orden numerico (0001 -> 0005).
-- =============================================================================

create extension if not exists pgcrypto;
create extension if not exists btree_gist;

-- -----------------------------------------------------------------------------
-- Tipos
-- -----------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_type where typname = 'appointment_status') then
    create type appointment_status as enum ('registrada', 'atendida', 'cancelada');
  end if;
  if not exists (select 1 from pg_type where typname = 'barber_role') then
    create type barber_role as enum ('owner', 'barber');
  end if;
end $$;

-- -----------------------------------------------------------------------------
-- Configuracion global del negocio (tabla de una sola fila)
-- -----------------------------------------------------------------------------
create table if not exists public.app_settings (
  id                  boolean       primary key default true check (id),
  business_name       text          not null default 'JUNIOR Barber Club',
  timezone            text          not null default 'America/Bogota',
  booking_horizon_days integer      not null default 14 check (booking_horizon_days between 1 and 120),
  default_base_price  numeric(12,2) not null default 40000 check (default_base_price >= 0),
  default_slot_minutes integer      not null default 60 check (default_slot_minutes between 15 and 240),
  updated_at          timestamptz   not null default now()
);

comment on table public.app_settings is 'Fila unica con la configuracion general del negocio.';

-- -----------------------------------------------------------------------------
-- Barberos. Cada barbero es tambien un administrador de su propia agenda.
-- -----------------------------------------------------------------------------
create table if not exists public.barbers (
  id            uuid          primary key default gen_random_uuid(),
  auth_user_id  uuid          unique references auth.users (id) on delete set null,
  full_name     text          not null check (length(trim(full_name)) >= 2),
  nickname      text,
  phone         text,
  avatar_url    text,
  role          barber_role   not null default 'barber',
  slot_minutes  integer       not null default 60 check (slot_minutes between 15 and 240),
  base_price    numeric(12,2) not null default 40000 check (base_price >= 0),
  is_active     boolean       not null default true,
  display_order integer       not null default 0,
  created_at    timestamptz   not null default now(),
  updated_at    timestamptz   not null default now()
);

comment on column public.barbers.slot_minutes is 'Duracion de cada cita de este barbero, en minutos. Configurable por el admin.';
comment on column public.barbers.role is 'owner ve y administra todo; barber solo su propia agenda.';

create index if not exists barbers_active_idx on public.barbers (is_active, display_order);

-- -----------------------------------------------------------------------------
-- Horario semanal recurrente, por barbero. Configuracion "general".
-- weekday: 0 = domingo ... 6 = sabado (igual que extract(dow) y Date.getDay()).
-- -----------------------------------------------------------------------------
create table if not exists public.barber_working_hours (
  id         uuid     primary key default gen_random_uuid(),
  barber_id  uuid     not null references public.barbers (id) on delete cascade,
  weekday    smallint not null check (weekday between 0 and 6),
  is_working boolean  not null default true,
  start_time time     not null default '09:00',
  end_time   time     not null default '19:00',
  unique (barber_id, weekday),
  check (end_time > start_time)
);

comment on table public.barber_working_hours is 'Dias y horas que trabaja cada barbero de forma recurrente. is_working=false inhabilita el dia completo.';

-- -----------------------------------------------------------------------------
-- Bloqueos recurrentes de horas (ej. almuerzo 12:00-13:00).
-- weekday NULL = aplica todos los dias.
-- -----------------------------------------------------------------------------
create table if not exists public.barber_breaks (
  id         uuid     primary key default gen_random_uuid(),
  barber_id  uuid     not null references public.barbers (id) on delete cascade,
  weekday    smallint check (weekday between 0 and 6),
  start_time time     not null,
  end_time   time     not null,
  label      text,
  check (end_time > start_time)
);

comment on column public.barber_breaks.weekday is 'NULL aplica el bloqueo a todos los dias de la semana.';

create index if not exists barber_breaks_barber_idx on public.barber_breaks (barber_id, weekday);

-- -----------------------------------------------------------------------------
-- Excepciones por fecha concreta: dia libre completo o rango de horas bloqueado.
-- start_time y end_time en NULL = el dia entero queda inhabilitado.
-- -----------------------------------------------------------------------------
create table if not exists public.barber_time_off (
  id         uuid primary key default gen_random_uuid(),
  barber_id  uuid not null references public.barbers (id) on delete cascade,
  off_date   date not null,
  start_time time,
  end_time   time,
  reason     text,
  created_at timestamptz not null default now(),
  check (
    (start_time is null and end_time is null)
    or (start_time is not null and end_time is not null and end_time > start_time)
  )
);

comment on table public.barber_time_off is 'Excepciones puntuales por fecha. Sin horas = dia completo libre; con horas = solo ese rango bloqueado.';

create index if not exists barber_time_off_lookup_idx on public.barber_time_off (barber_id, off_date);

-- -----------------------------------------------------------------------------
-- Clientes. Se identifican por celular.
-- -----------------------------------------------------------------------------
create table if not exists public.clients (
  id         uuid        primary key default gen_random_uuid(),
  phone      text        not null unique check (length(phone) >= 7),
  full_name  text        not null check (length(trim(full_name)) >= 2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- Citas
-- -----------------------------------------------------------------------------
create table if not exists public.appointments (
  id           uuid               primary key default gen_random_uuid(),
  barber_id    uuid               not null references public.barbers (id) on delete restrict,
  client_id    uuid               not null references public.clients (id) on delete restrict,
  starts_at    timestamptz        not null,
  ends_at      timestamptz        not null,
  status       appointment_status not null default 'registrada',
  base_price   numeric(12,2)      not null default 40000 check (base_price >= 0),
  extra_amount numeric(12,2)      not null default 0 check (extra_amount >= 0),
  extra_note   text,
  total_amount numeric(12,2)      generated always as (base_price + extra_amount) stored,
  source       text               not null default 'web' check (source in ('web', 'whatsapp', 'admin')),
  created_at   timestamptz        not null default now(),
  updated_at   timestamptz        not null default now(),
  check (ends_at > starts_at)
);

comment on column public.appointments.extra_amount is 'Valor adicional cobrado sobre la tarifa base (servicios extra).';
comment on column public.appointments.total_amount is 'Columna calculada: base_price + extra_amount.';

-- Un barbero no puede tener dos citas solapadas. Las canceladas liberan la franja.
alter table public.appointments drop constraint if exists appointments_no_overlap;
alter table public.appointments add constraint appointments_no_overlap
  exclude using gist (
    barber_id with =,
    tstzrange(starts_at, ends_at) with &&
  ) where (status <> 'cancelada');

create index if not exists appointments_barber_day_idx on public.appointments (barber_id, starts_at);
create index if not exists appointments_status_idx on public.appointments (status, ends_at);
create index if not exists appointments_client_idx on public.appointments (client_id);

-- -----------------------------------------------------------------------------
-- Trigger de updated_at
-- -----------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists barbers_touch on public.barbers;
create trigger barbers_touch before update on public.barbers
  for each row execute function public.touch_updated_at();

drop trigger if exists clients_touch on public.clients;
create trigger clients_touch before update on public.clients
  for each row execute function public.touch_updated_at();

drop trigger if exists appointments_touch on public.appointments;
create trigger appointments_touch before update on public.appointments
  for each row execute function public.touch_updated_at();

drop trigger if exists app_settings_touch on public.app_settings;
create trigger app_settings_touch before update on public.app_settings
  for each row execute function public.touch_updated_at();

-- =============================================================================
-- JUNIOR Barber Club — 0002 Funciones de disponibilidad y reserva
--
-- El cliente anonimo NUNCA consulta las tablas directamente: solo invoca estas
-- funciones. Asi no se filtran telefonos ni nombres de otros clientes.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Helpers de identidad, usados por las politicas RLS de 0003.
-- -----------------------------------------------------------------------------
create or replace function public.current_barber_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id from public.barbers where auth_user_id = auth.uid();
$$;

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.barbers
    where auth_user_id = auth.uid() and role = 'owner'
  );
$$;

create or replace function public.business_timezone()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select timezone from public.app_settings where id), 'America/Bogota');
$$;

-- -----------------------------------------------------------------------------
-- compute_day_slots: genera las franjas de un barbero para un dia concreto.
--
-- Aplica, en orden:
--   1. horario semanal recurrente (barber_working_hours)
--   2. dia libre completo por fecha (barber_time_off sin horas)
--   3. bloqueos recurrentes, ej. almuerzo (barber_breaks)
--   4. bloqueos puntuales por fecha (barber_time_off con horas)
--   5. citas ya existentes y franjas que quedaron en el pasado -> is_free = false
--
-- Devuelve las franjas ofrecidas con su estado. Un dia cerrado devuelve 0 filas.
-- -----------------------------------------------------------------------------
create or replace function public.compute_day_slots(p_barber_id uuid, p_day date)
returns table (slot_start timestamptz, slot_end timestamptz, is_free boolean)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_tz        text;
  v_slot      integer;
  v_dow       smallint;
  v_working   boolean;
  v_start     time;
  v_end       time;
  v_day_start timestamptz;
  v_day_end   timestamptz;
  v_cursor    timestamptz;
  v_cursor_end timestamptz;
begin
  v_tz  := public.business_timezone();
  v_dow := extract(dow from p_day)::smallint;

  select b.slot_minutes into v_slot
  from public.barbers b
  where b.id = p_barber_id and b.is_active;

  if v_slot is null then
    return;
  end if;

  select wh.is_working, wh.start_time, wh.end_time
    into v_working, v_start, v_end
  from public.barber_working_hours wh
  where wh.barber_id = p_barber_id and wh.weekday = v_dow;

  -- Sin fila de horario o marcado como no laboral: el dia no existe en la agenda.
  if v_working is distinct from true then
    return;
  end if;

  -- Dia libre completo declarado para esa fecha.
  if exists (
    select 1 from public.barber_time_off t
    where t.barber_id = p_barber_id
      and t.off_date = p_day
      and t.start_time is null
  ) then
    return;
  end if;

  v_day_start := (p_day::text || ' ' || v_start::text)::timestamp at time zone v_tz;
  v_day_end   := (p_day::text || ' ' || v_end::text)::timestamp at time zone v_tz;

  v_cursor := v_day_start;

  while v_cursor + make_interval(mins => v_slot) <= v_day_end loop
    v_cursor_end := v_cursor + make_interval(mins => v_slot);

    -- La franja se omite por completo si choca con un bloqueo recurrente
    -- o con un bloqueo puntual de esa fecha.
    if not exists (
      select 1 from public.barber_breaks br
      where br.barber_id = p_barber_id
        and (br.weekday is null or br.weekday = v_dow)
        and tstzrange(
              (p_day::text || ' ' || br.start_time::text)::timestamp at time zone v_tz,
              (p_day::text || ' ' || br.end_time::text)::timestamp at time zone v_tz
            ) && tstzrange(v_cursor, v_cursor_end)
    ) and not exists (
      select 1 from public.barber_time_off t
      where t.barber_id = p_barber_id
        and t.off_date = p_day
        and t.start_time is not null
        and tstzrange(
              (p_day::text || ' ' || t.start_time::text)::timestamp at time zone v_tz,
              (p_day::text || ' ' || t.end_time::text)::timestamp at time zone v_tz
            ) && tstzrange(v_cursor, v_cursor_end)
    ) then
      slot_start := v_cursor;
      slot_end   := v_cursor_end;
      is_free    := v_cursor > now() and not exists (
        select 1 from public.appointments a
        where a.barber_id = p_barber_id
          and a.status <> 'cancelada'
          and tstzrange(a.starts_at, a.ends_at) && tstzrange(v_cursor, v_cursor_end)
      );
      return next;
    end if;

    v_cursor := v_cursor_end;
  end loop;
end;
$$;

-- -----------------------------------------------------------------------------
-- get_day_slots: franjas de un dia. Lo consume la lista de horas del cliente.
-- -----------------------------------------------------------------------------
create or replace function public.get_day_slots(p_barber_id uuid, p_day date)
returns table (slot_start timestamptz, slot_end timestamptz, is_free boolean)
language sql
stable
security definer
set search_path = public
as $$
  select s.slot_start, s.slot_end, s.is_free
  from public.compute_day_slots(p_barber_id, p_day) s
  order by s.slot_start;
$$;

-- -----------------------------------------------------------------------------
-- get_open_days: resumen por dia en un rango. Lo consume la tira de dias.
-- Devuelve una fila por cada fecha del rango, abierta o cerrada.
-- -----------------------------------------------------------------------------
create or replace function public.get_open_days(
  p_barber_id uuid,
  p_from      date,
  p_to        date
)
returns table (day date, is_open boolean, total_slots integer, free_slots integer)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_day date;
begin
  if p_to < p_from or p_to - p_from > 120 then
    raise exception 'RANGO_INVALIDO';
  end if;

  for v_day in select generate_series(p_from, p_to, interval '1 day')::date loop
    select v_day,
           count(*) > 0,
           count(*)::integer,
           count(*) filter (where s.is_free)::integer
      into day, is_open, total_slots, free_slots
    from public.compute_day_slots(p_barber_id, v_day) s;

    day := v_day;
    return next;
  end loop;
end;
$$;

-- -----------------------------------------------------------------------------
-- create_booking: unico camino por el que un cliente anonimo crea una cita.
--
-- Valida nombre y telefono, revalida la franja contra la agenda real y hace
-- upsert del cliente. La restriccion de exclusion appointments_no_overlap cubre
-- la condicion de carrera entre dos personas reservando la misma franja.
-- -----------------------------------------------------------------------------
create or replace function public.create_booking(
  p_barber_id    uuid,
  p_slot_start   timestamptz,
  p_client_name  text,
  p_client_phone text
)
returns table (
  appointment_id uuid,
  barber_name    text,
  starts_at      timestamptz,
  ends_at        timestamptz,
  total_amount   numeric
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_phone      text;
  v_name       text;
  v_slot       integer;
  v_price      numeric(12,2);
  v_barber     text;
  v_client_id  uuid;
  v_appt_id    uuid;
  v_local_date date;
begin
  v_phone := regexp_replace(coalesce(p_client_phone, ''), '[^0-9]', '', 'g');
  v_name  := trim(coalesce(p_client_name, ''));

  if length(v_phone) < 7 then
    raise exception 'TELEFONO_INVALIDO';
  end if;

  if length(v_name) < 2 then
    raise exception 'NOMBRE_INVALIDO';
  end if;

  select b.slot_minutes, b.base_price, coalesce(b.nickname, b.full_name)
    into v_slot, v_price, v_barber
  from public.barbers b
  where b.id = p_barber_id and b.is_active;

  if v_slot is null then
    raise exception 'BARBERO_NO_DISPONIBLE';
  end if;

  v_local_date := (p_slot_start at time zone public.business_timezone())::date;

  if not exists (
    select 1
    from public.compute_day_slots(p_barber_id, v_local_date) s
    where s.slot_start = p_slot_start and s.is_free
  ) then
    raise exception 'FRANJA_NO_DISPONIBLE';
  end if;

  insert into public.clients (phone, full_name)
  values (v_phone, v_name)
  on conflict (phone) do update set full_name = excluded.full_name
  returning id into v_client_id;

  insert into public.appointments (barber_id, client_id, starts_at, ends_at, base_price)
  values (
    p_barber_id,
    v_client_id,
    p_slot_start,
    p_slot_start + make_interval(mins => v_slot),
    v_price
  )
  returning id into v_appt_id;

  return query
    select v_appt_id,
           v_barber,
           a.starts_at,
           a.ends_at,
           a.total_amount
    from public.appointments a
    where a.id = v_appt_id;
end;
$$;

-- -----------------------------------------------------------------------------
-- mark_past_appointments_attended: cierra automaticamente las citas cuya hora
-- ya paso. La invoca el job de pg_cron de 0005 y tambien el admin al entrar,
-- para que la UI nunca muestre un estado vencido.
-- -----------------------------------------------------------------------------
create or replace function public.mark_past_appointments_attended()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  update public.appointments
     set status = 'atendida'
   where status = 'registrada'
     and ends_at <= now();

  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

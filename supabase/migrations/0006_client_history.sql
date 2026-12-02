-- =============================================================================
-- JUNIOR Barber Club — 0006 Historial de citas del cliente
--
-- El cliente no se autentica, asi que no puede bastar con su celular para
-- consultar citas: un celular se adivina y lo guardado en el navegador se
-- edita. Cualquiera podria ver a que hora va a estar otra persona en el local.
--
-- Cada cita lleva un token aleatorio que se entrega UNA VEZ, al reservar, a
-- quien la reservo. Consultar exige presentar el par (id, token): solo se ve
-- lo que uno mismo reservo, y no hay forma de enumerar.
--
-- El token es por cita y no por cliente a proposito. `create_booking` resuelve
-- el cliente por celular, asi que un token de cliente se entregaria a quien
-- reservara escribiendo un numero ajeno, y con el leeria su historial.
-- =============================================================================

alter table public.appointments
  add column if not exists access_token uuid not null default gen_random_uuid();

comment on column public.appointments.access_token is
  'Secreto entregado al reservar. Autoriza a consultar esta cita sin login.';

-- -----------------------------------------------------------------------------
-- create_booking: ahora devuelve el cliente y el token de la cita.
-- Cambia el tipo de retorno, asi que hay que recrearla.
-- -----------------------------------------------------------------------------
drop function if exists public.create_booking(uuid, timestamptz, text, text);

create function public.create_booking(
  p_barber_id    uuid,
  p_slot_start   timestamptz,
  p_client_name  text,
  p_client_phone text
)
returns table (
  appointment_id uuid,
  client_id      uuid,
  access_token   uuid,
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
    select a.id,
           a.client_id,
           a.access_token,
           v_barber,
           a.starts_at,
           a.ends_at,
           a.total_amount
    from public.appointments a
    where a.id = v_appt_id;
end;
$$;

-- -----------------------------------------------------------------------------
-- get_my_appointments: historial de quien presenta los tokens.
--
-- Recibe dos arreglos en paralelo: la cita n debe venir con su token n. Una
-- cita cuyo token no coincide simplemente no aparece, sin revelar si existe.
-- -----------------------------------------------------------------------------
create or replace function public.get_my_appointments(
  p_appointment_ids uuid[],
  p_tokens          uuid[]
)
returns table (
  appointment_id uuid,
  barber_name    text,
  starts_at      timestamptz,
  ends_at        timestamptz,
  status         appointment_status,
  base_price     numeric,
  extra_amount   numeric,
  total_amount   numeric
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if p_appointment_ids is null or array_length(p_appointment_ids, 1) is null then
    return;
  end if;

  -- Tope defensivo: evita que se envie un arreglo enorme para forzar trabajo.
  if array_length(p_appointment_ids, 1) > 100 then
    raise exception 'DEMASIADAS_CITAS';
  end if;

  -- El alias NO usa los nombres de `returns table`: esos nombres son variables
  -- de PL/pgSQL y una coincidencia haria ambigua la referencia.
  return query
    select a.id,
           coalesce(b.nickname, b.full_name),
           a.starts_at,
           a.ends_at,
           a.status,
           a.base_price,
           a.extra_amount,
           a.total_amount
    from unnest(p_appointment_ids, p_tokens) as proof(proof_id, proof_token)
    join public.appointments a on a.id = proof.proof_id
                              and a.access_token = proof.proof_token
    join public.barbers b on b.id = a.barber_id
    order by a.starts_at desc;
end;
$$;

-- -----------------------------------------------------------------------------
-- Permisos
-- -----------------------------------------------------------------------------
grant execute on function public.create_booking(uuid, timestamptz, text, text)
  to anon, authenticated;
grant execute on function public.get_my_appointments(uuid[], uuid[])
  to anon, authenticated;

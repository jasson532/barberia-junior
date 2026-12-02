-- =============================================================================
-- JUNIOR Barber Club — 0008 Orden del historial del cliente
--
-- El historial se ordena:
--   1. las citas en estado 'registrada' primero,
--   2. dentro de cada bloque, por la fecha para la que esta agendada la cita
--      (`starts_at`) en orden descendente.
--
-- El orden se resuelve en la base y no en el navegador: asi la pantalla solo
-- pinta lo que recibe y no hay dos criterios que puedan discrepar.
-- =============================================================================

create or replace function public.get_appointments_by_phone(p_phone text)
returns table (
  appointment_id uuid,
  client_name    text,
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
declare
  v_phone text;
begin
  -- El celular se guarda solo con digitos; se normaliza igual que al reservar
  -- para que '300 123 4567' y '3001234567' encuentren lo mismo.
  v_phone := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');

  if length(v_phone) < 10 then
    raise exception 'TELEFONO_INVALIDO';
  end if;

  return query
    select a.id,
           c.full_name,
           coalesce(b.nickname, b.full_name),
           a.starts_at,
           a.ends_at,
           a.status,
           a.base_price,
           a.extra_amount,
           a.total_amount
    from public.clients c
    join public.appointments a on a.client_id = c.id
    join public.barbers b on b.id = a.barber_id
    where c.phone = v_phone
    order by (a.status = 'registrada') desc, a.starts_at desc
    limit 100;
end;
$$;

comment on function public.get_appointments_by_phone(text) is
  'Historial de citas por celular, sin autenticacion. Decision de producto: '
  'cualquiera que conozca o adivine un numero puede consultarlo. Orden: '
  'registradas primero, luego por fecha de la cita descendente.';

grant execute on function public.get_appointments_by_phone(text) to anon, authenticated;

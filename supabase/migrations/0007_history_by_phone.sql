-- =============================================================================
-- JUNIOR Barber Club — 0007 Historial por celular
--
-- DECISION DE PRODUCTO (tomada por el dueño del negocio, 2026-12-02):
-- la consulta del historial no lleva autenticacion. Basta el celular.
--
-- Consecuencia asumida: cualquiera que escriba un numero de celular ve el
-- nombre de esa persona, sus citas, sus horarios y cuanto ha pagado. No hay
-- forma de distinguir al titular del numero de un tercero, porque escribir un
-- numero no prueba nada.
--
-- Sustituye a `get_my_appointments` (0006), que exigia el token de cada cita.
-- La columna `appointments.access_token` se conserva: no molesta y es la base
-- para exigir prueba de identidad cuando se conecte WhatsApp, donde el webhook
-- de Meta si acredita quien es el dueño del numero.
-- =============================================================================

drop function if exists public.get_my_appointments(uuid[], uuid[]);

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
    order by a.starts_at desc
    limit 100;
end;
$$;

comment on function public.get_appointments_by_phone(text) is
  'Historial de citas por celular, sin autenticacion. Decision de producto: '
  'cualquiera que conozca o adivine un numero puede consultarlo.';

grant execute on function public.get_appointments_by_phone(text) to anon, authenticated;

-- =============================================================================
-- JUNIOR Barber Club — 0004 Datos iniciales
-- =============================================================================

-- Configuracion del negocio (fila unica)
insert into public.app_settings (id)
values (true)
on conflict (id) do nothing;

-- Primer barbero: el dueño.
insert into public.barbers (full_name, nickname, role, slot_minutes, base_price, display_order)
select 'Junior', 'Junior', 'owner', 60, 40000, 0
where not exists (select 1 from public.barbers);

-- Horario semanal: lunes a sabado de 9:00 a 19:00, domingo cerrado.
insert into public.barber_working_hours (barber_id, weekday, is_working, start_time, end_time)
select b.id,
       d.weekday,
       d.weekday <> 0,                 -- 0 = domingo, cerrado
       '09:00'::time,
       '19:00'::time
from public.barbers b
cross join (select generate_series(0, 6) as weekday) d
on conflict (barber_id, weekday) do nothing;

-- Almuerzo: 12:00 a 13:00 todos los dias (weekday NULL = todos).
insert into public.barber_breaks (barber_id, weekday, start_time, end_time, label)
select b.id, null, '12:00'::time, '13:00'::time, 'Almuerzo'
from public.barbers b
where not exists (
  select 1 from public.barber_breaks br
  where br.barber_id = b.id and br.label = 'Almuerzo'
);

-- -----------------------------------------------------------------------------
-- Vincular el barbero con su usuario de Supabase Auth.
--
-- Pasos:
--   1. Authentication > Users > Add user (email + contraseña, confirmado).
--   2. Ejecutar esto reemplazando el email.
-- -----------------------------------------------------------------------------
update public.barbers b
   set auth_user_id = u.id
   from auth.users u
  where u.email = 'TU_EMAIL@ejemplo.com'
    and b.role  = 'owner';

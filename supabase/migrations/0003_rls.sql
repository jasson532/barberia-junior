-- =============================================================================
-- JUNIOR Barber Club — 0003 Row Level Security y permisos
--
-- Modelo de acceso:
--   anon          -> solo lee el negocio y los barberos activos, y reserva via RPC.
--                    No tiene acceso a citas ni a datos de otros clientes.
--   authenticated -> un barbero administra SU agenda y SUS citas.
--                    role = 'owner' administra todo.
-- =============================================================================

alter table public.app_settings          enable row level security;
alter table public.barbers               enable row level security;
alter table public.barber_working_hours  enable row level security;
alter table public.barber_breaks         enable row level security;
alter table public.barber_time_off       enable row level security;
alter table public.clients               enable row level security;
alter table public.appointments          enable row level security;

-- -----------------------------------------------------------------------------
-- app_settings
-- -----------------------------------------------------------------------------
drop policy if exists app_settings_read on public.app_settings;
create policy app_settings_read on public.app_settings
  for select to anon, authenticated using (true);

drop policy if exists app_settings_owner_write on public.app_settings;
create policy app_settings_owner_write on public.app_settings
  for update to authenticated using (public.is_owner()) with check (public.is_owner());

-- -----------------------------------------------------------------------------
-- barbers
-- El publico ve solo los activos y solo las columnas necesarias (grants abajo).
-- -----------------------------------------------------------------------------
drop policy if exists barbers_public_read on public.barbers;
create policy barbers_public_read on public.barbers
  for select to anon using (is_active);

drop policy if exists barbers_staff_read on public.barbers;
create policy barbers_staff_read on public.barbers
  for select to authenticated using (true);

drop policy if exists barbers_self_update on public.barbers;
create policy barbers_self_update on public.barbers
  for update to authenticated
  using (id = public.current_barber_id() or public.is_owner())
  with check (id = public.current_barber_id() or public.is_owner());

drop policy if exists barbers_owner_insert on public.barbers;
create policy barbers_owner_insert on public.barbers
  for insert to authenticated with check (public.is_owner());

drop policy if exists barbers_owner_delete on public.barbers;
create policy barbers_owner_delete on public.barbers
  for delete to authenticated using (public.is_owner());

-- -----------------------------------------------------------------------------
-- Configuracion de agenda: horario semanal, bloqueos recurrentes y excepciones.
-- Mismo patron en las tres tablas: dueño de la fila o owner del negocio.
-- Nada de esto se expone a anon; la disponibilidad se sirve por RPC.
-- -----------------------------------------------------------------------------
drop policy if exists working_hours_manage on public.barber_working_hours;
create policy working_hours_manage on public.barber_working_hours
  for all to authenticated
  using (barber_id = public.current_barber_id() or public.is_owner())
  with check (barber_id = public.current_barber_id() or public.is_owner());

drop policy if exists breaks_manage on public.barber_breaks;
create policy breaks_manage on public.barber_breaks
  for all to authenticated
  using (barber_id = public.current_barber_id() or public.is_owner())
  with check (barber_id = public.current_barber_id() or public.is_owner());

drop policy if exists time_off_manage on public.barber_time_off;
create policy time_off_manage on public.barber_time_off
  for all to authenticated
  using (barber_id = public.current_barber_id() or public.is_owner())
  with check (barber_id = public.current_barber_id() or public.is_owner());

-- -----------------------------------------------------------------------------
-- clients
-- Datos personales: ningun acceso para anon. El alta la hace create_booking,
-- que corre como security definer y por tanto no pasa por estas politicas.
-- -----------------------------------------------------------------------------
drop policy if exists clients_staff_read on public.clients;
create policy clients_staff_read on public.clients
  for select to authenticated using (true);

drop policy if exists clients_staff_write on public.clients;
create policy clients_staff_write on public.clients
  for insert to authenticated with check (true);

drop policy if exists clients_staff_update on public.clients;
create policy clients_staff_update on public.clients
  for update to authenticated using (true) with check (true);

-- -----------------------------------------------------------------------------
-- appointments
-- -----------------------------------------------------------------------------
drop policy if exists appointments_staff_read on public.appointments;
create policy appointments_staff_read on public.appointments
  for select to authenticated
  using (barber_id = public.current_barber_id() or public.is_owner());

drop policy if exists appointments_staff_insert on public.appointments;
create policy appointments_staff_insert on public.appointments
  for insert to authenticated
  with check (barber_id = public.current_barber_id() or public.is_owner());

drop policy if exists appointments_staff_update on public.appointments;
create policy appointments_staff_update on public.appointments
  for update to authenticated
  using (barber_id = public.current_barber_id() or public.is_owner())
  with check (barber_id = public.current_barber_id() or public.is_owner());

-- =============================================================================
-- Permisos de tabla
-- =============================================================================
revoke all on all tables in schema public from anon;

grant select on public.app_settings to anon;
grant select (
  id, full_name, nickname, avatar_url, slot_minutes, base_price, is_active, display_order
) on public.barbers to anon;

grant select, insert, update, delete on
  public.barbers,
  public.barber_working_hours,
  public.barber_breaks,
  public.barber_time_off,
  public.clients,
  public.appointments
to authenticated;

grant select, update on public.app_settings to authenticated;

-- =============================================================================
-- Permisos de funcion
-- compute_day_slots es interna: solo la llaman las funciones definer de arriba.
-- =============================================================================
revoke all on function public.compute_day_slots(uuid, date) from public, anon, authenticated;
revoke all on function public.current_barber_id() from public, anon;
revoke all on function public.is_owner() from public, anon;
revoke all on function public.business_timezone() from public, anon;
revoke all on function public.mark_past_appointments_attended() from public, anon;

grant execute on function public.get_open_days(uuid, date, date) to anon, authenticated;
grant execute on function public.get_day_slots(uuid, date) to anon, authenticated;
grant execute on function public.create_booking(uuid, timestamptz, text, text) to anon, authenticated;
grant execute on function public.current_barber_id() to authenticated;
grant execute on function public.is_owner() to authenticated;
grant execute on function public.business_timezone() to authenticated;
grant execute on function public.mark_past_appointments_attended() to authenticated;

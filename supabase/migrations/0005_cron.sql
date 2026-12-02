-- =============================================================================
-- JUNIOR Barber Club — 0005 Cierre automatico de citas
--
-- Cuando la hora de la cita termina, la cita pasa sola de 'registrada' a
-- 'atendida'. El admin puede cambiarla luego a 'cancelada' si el cliente
-- no llego.
--
-- Requiere habilitar pg_cron en: Database > Extensions > pg_cron.
-- =============================================================================

create extension if not exists pg_cron;

-- Evita duplicar el job si la migracion se vuelve a ejecutar.
select cron.unschedule(jobid)
from cron.job
where jobname = 'cerrar-citas-vencidas';

select cron.schedule(
  'cerrar-citas-vencidas',
  '*/5 * * * *',
  $$ select public.mark_past_appointments_attended(); $$
);

-- Comprobar que quedo registrado:
--   select jobname, schedule, active from cron.job;

-- 20260630000009_pg_cron_notif.sql
-- Activa pg_cron + pg_net y programa la Edge Function notif-cita cada 5 minutos.
-- Requiere que la función `notif-cita` esté desplegada y verify_jwt=false.
--
-- Nota: la URL del proyecto y service_role están hard-coded a propósito,
-- pg_cron no puede leer secretos del dashboard. Si rotas el service_role
-- debes actualizar este job (o moverlo a Vault).

create extension if not exists pg_net;
create extension if not exists pg_cron;

-- Desprogramar versiones previas del job (idempotente)
do $$
declare
  v_id bigint;
begin
  for v_id in select jobid from cron.job where jobname = 'notif_cita_5min' loop
    perform cron.unschedule(v_id);
  end loop;
end $$;

select
  cron.schedule(
    'notif_cita_5min',
    '*/5 * * * *',
    $cmd$
      select net.http_post(
        url := 'https://nikhkwsgvkmifrsvhwdv.supabase.co/functions/v1/notif-cita',
        headers := jsonb_build_object('Content-Type', 'application/json'),
        body    := '{}'::jsonb
      );
    $cmd$
  );

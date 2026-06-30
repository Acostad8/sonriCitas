-- 20260630000008_notif_trigger.sql
-- Encola una notificación en `notificaciones` cuando se crea o cancela una cita.
-- El envío real lo hace la Edge Function `notif-cita`, que procesa la cola.

create or replace function public.enqueue_notif_cita()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profile_id uuid;
  v_tipo text;
begin
  -- Resolver profile del paciente
  select p.profile_id into v_profile_id
  from public.pacientes p
  where p.id = coalesce(new.paciente_id, old.paciente_id);

  if v_profile_id is null then
    return coalesce(new, old);
  end if;

  if tg_op = 'INSERT' then
    v_tipo := 'confirmacion';
  elsif tg_op = 'UPDATE' and new.estado = 'Cancelada' and old.estado <> 'Cancelada' then
    v_tipo := 'cancelacion';
  else
    return coalesce(new, old);
  end if;

  insert into public.notificaciones (profile_id, cita_id, tipo, canal, payload)
  values (
    v_profile_id,
    coalesce(new.id, old.id),
    v_tipo,
    'email',
    jsonb_build_object(
      'cita_id', coalesce(new.id, old.id),
      'fecha',   coalesce(new.fecha, old.fecha),
      'hora',    coalesce(new.hora_inicio, old.hora_inicio),
      'estado',  coalesce(new.estado, old.estado)
    )
  );

  return coalesce(new, old);
end;
$$;

revoke execute on function public.enqueue_notif_cita() from public, anon, authenticated;

drop trigger if exists trg_enqueue_notif_cita on public.citas;
create trigger trg_enqueue_notif_cita
  after insert or update on public.citas
  for each row execute function public.enqueue_notif_cita();

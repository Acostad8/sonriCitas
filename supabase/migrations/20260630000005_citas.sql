-- 20260630000005_citas.sql
-- Tabla citas + constraint anti-traslape (empleado y sillón) + función slots_disponibles.

create extension if not exists btree_gist;

-- ---------------------------------------------------------------
-- Tabla citas
-- ---------------------------------------------------------------
create table if not exists public.citas (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid not null references public.pacientes(id) on delete restrict,
  empleado_id uuid not null references public.empleados(id) on delete restrict,
  sillon_id uuid references public.sillones(id) on delete set null,
  servicio_id uuid not null references public.servicios(id) on delete restrict,
  fecha date not null,
  hora_inicio time not null,
  hora_fin time not null,
  estado text not null default 'Programada'
    check (estado in ('Programada','Confirmada','EnCurso','Atendida','Cancelada','NoAsistio')),
  origen text not null default 'recepcion'
    check (origen in ('web','recepcion')),
  notas text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null,
  check (hora_fin > hora_inicio),
  -- Columna calculada con el rango temporal (zona America/Bogota fija a UTC-5).
  -- Ver docs/decisiones.md sobre uso de tstzrange en lugar de tsrange.
  rango tstzrange generated always as (
    tstzrange(
      ((fecha::timestamp + hora_inicio) at time zone 'America/Bogota'),
      ((fecha::timestamp + hora_fin)    at time zone 'America/Bogota'),
      '[)'
    )
  ) stored
);

create index if not exists idx_citas_fecha on public.citas (fecha);
create index if not exists idx_citas_empleado_fecha on public.citas (empleado_id, fecha);
create index if not exists idx_citas_paciente on public.citas (paciente_id);
create index if not exists idx_citas_estado on public.citas (estado);

drop trigger if exists trg_citas_updated_at on public.citas;
create trigger trg_citas_updated_at
  before update on public.citas
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------
-- Constraints anti-traslape (clave del sistema)
-- ---------------------------------------------------------------
-- Empleado no puede tener dos citas activas que se solapen.
alter table public.citas
  drop constraint if exists no_overlap_empleado;
alter table public.citas
  add constraint no_overlap_empleado
  exclude using gist (
    empleado_id with =,
    rango with &&
  ) where (estado not in ('Cancelada','NoAsistio'));

-- Mismo sillón no puede ser reservado por dos citas activas que se solapen.
alter table public.citas
  drop constraint if exists no_overlap_sillon;
alter table public.citas
  add constraint no_overlap_sillon
  exclude using gist (
    sillon_id with =,
    rango with &&
  ) where (estado not in ('Cancelada','NoAsistio') and sillon_id is not null);

-- Un paciente no debe poder reservar dos citas simultáneas (regla de negocio).
alter table public.citas
  drop constraint if exists no_overlap_paciente;
alter table public.citas
  add constraint no_overlap_paciente
  exclude using gist (
    paciente_id with =,
    rango with &&
  ) where (estado not in ('Cancelada','NoAsistio'));

-- ---------------------------------------------------------------
-- Función: slots_disponibles(empleado, servicio, fecha)
-- Devuelve slots libres considerando horario, ausencias y citas activas.
-- ---------------------------------------------------------------
create or replace function public.slots_disponibles(
  p_empleado_id uuid,
  p_servicio_id uuid,
  p_fecha date
)
returns table (hora_inicio time, hora_fin time)
language plpgsql
stable
as $$
declare
  v_duracion int;
  v_dia int;
  v_step int := 15; -- grilla en minutos
begin
  -- Duración del servicio
  select duracion_min into v_duracion
  from public.servicios
  where id = p_servicio_id and activo;

  if v_duracion is null then
    return;
  end if;

  -- Empleado debe atender el servicio
  if not exists (
    select 1 from public.servicios_empleado
    where empleado_id = p_empleado_id and servicio_id = p_servicio_id
  ) then
    return;
  end if;

  -- Empleado no debe estar ausente esa fecha
  if exists (
    select 1 from public.ausencias
    where empleado_id = p_empleado_id
      and p_fecha between fecha_inicio and fecha_fin
  ) then
    return;
  end if;

  v_dia := extract(dow from p_fecha)::int;

  -- Para cada bloque de horario del empleado en ese día, generamos candidatos
  return query
  with horarios as (
    select h.hora_inicio as bloque_ini, h.hora_fin as bloque_fin
    from public.horarios_empleado h
    where h.empleado_id = p_empleado_id and h.dia_semana = v_dia
  ),
  candidatos as (
    select
      (bloque_ini + (n * interval '1 minute' * v_step))::time as ini,
      (bloque_ini + (n * interval '1 minute' * v_step) + (v_duracion * interval '1 minute'))::time as fin,
      bloque_fin
    from horarios,
         generate_series(
           0,
           floor((extract(epoch from (bloque_fin - bloque_ini)) / 60 - v_duracion) / v_step)::int
         ) as n
  )
  select c.ini, c.fin
  from candidatos c
  where c.fin <= c.bloque_fin
    and not exists (
      select 1
      from public.citas ci
      where ci.empleado_id = p_empleado_id
        and ci.fecha = p_fecha
        and ci.estado not in ('Cancelada','NoAsistio')
        and tstzrange(
              ((p_fecha::timestamp + c.ini) at time zone 'America/Bogota'),
              ((p_fecha::timestamp + c.fin) at time zone 'America/Bogota'),
              '[)'
            ) && ci.rango
    )
  order by c.ini;
end;
$$;

-- ---------------------------------------------------------------
-- RLS citas
-- ---------------------------------------------------------------
alter table public.citas enable row level security;

-- Paciente ve solo sus citas; staff ve todas.
drop policy if exists citas_select_own_or_staff on public.citas;
create policy citas_select_own_or_staff on public.citas
  for select using (
    public.is_staff()
    or exists (
      select 1 from public.pacientes p
      where p.id = citas.paciente_id and p.profile_id = auth.uid()
    )
  );

-- Paciente inserta solo para sí mismo (paciente_id debe coincidir).
drop policy if exists citas_insert_self on public.citas;
create policy citas_insert_self on public.citas
  for insert with check (
    public.is_staff()
    or exists (
      select 1 from public.pacientes p
      where p.id = citas.paciente_id and p.profile_id = auth.uid()
    )
  );

-- Paciente puede actualizar solo estado a 'Cancelada' sobre sus propias citas.
-- Validación adicional la hace la Edge Function / Server Action (política de cancelación).
drop policy if exists citas_update_self_or_staff on public.citas;
create policy citas_update_self_or_staff on public.citas
  for update using (
    public.is_staff()
    or exists (
      select 1 from public.pacientes p
      where p.id = citas.paciente_id and p.profile_id = auth.uid()
    )
  ) with check (
    public.is_staff()
    or exists (
      select 1 from public.pacientes p
      where p.id = citas.paciente_id and p.profile_id = auth.uid()
    )
  );

-- Solo admin borra; preferimos baja lógica vía estado.
drop policy if exists citas_delete_admin on public.citas;
create policy citas_delete_admin on public.citas
  for delete using (public.is_admin());

comment on constraint no_overlap_empleado on public.citas is
  'Impide que un empleado tenga dos citas activas con rangos solapados.';
comment on constraint no_overlap_sillon on public.citas is
  'Impide que un sillón sea reservado por dos citas activas con rangos solapados.';
comment on constraint no_overlap_paciente on public.citas is
  'Impide que un paciente tenga dos citas activas simultáneas.';

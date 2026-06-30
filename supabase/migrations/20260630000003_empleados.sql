-- 20260630000003_empleados.sql
-- empleados, horarios, ausencias, servicios_empleado.

-- ---------------------------------------------------------------
-- empleados
-- ---------------------------------------------------------------
create table if not exists public.empleados (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete cascade,
  cargo text not null,
  especialidad text,
  tarjeta_profesional text unique,
  sede_id uuid references public.sedes(id) on delete set null,
  estado text not null default 'activo'
    check (estado in ('activo','vacaciones','licencia','retirado')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_empleados_sede on public.empleados (sede_id);
create index if not exists idx_empleados_estado on public.empleados (estado);

drop trigger if exists trg_empleados_updated_at on public.empleados;
create trigger trg_empleados_updated_at
  before update on public.empleados
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------
-- horarios_empleado: agenda recurrente por día de la semana
-- ---------------------------------------------------------------
create table if not exists public.horarios_empleado (
  id uuid primary key default gen_random_uuid(),
  empleado_id uuid not null references public.empleados(id) on delete cascade,
  dia_semana int not null check (dia_semana between 0 and 6), -- 0 = domingo
  hora_inicio time not null,
  hora_fin time not null,
  check (hora_fin > hora_inicio),
  unique (empleado_id, dia_semana, hora_inicio)
);

create index if not exists idx_horarios_empleado on public.horarios_empleado (empleado_id, dia_semana);

-- ---------------------------------------------------------------
-- ausencias: bloqueos puntuales (vacaciones, incapacidades)
-- ---------------------------------------------------------------
create table if not exists public.ausencias (
  id uuid primary key default gen_random_uuid(),
  empleado_id uuid not null references public.empleados(id) on delete cascade,
  fecha_inicio date not null,
  fecha_fin date not null,
  tipo text not null check (tipo in ('vacaciones','incapacidad','permiso','otro')),
  motivo text,
  created_at timestamptz not null default now(),
  check (fecha_fin >= fecha_inicio)
);

create index if not exists idx_ausencias_empleado on public.ausencias (empleado_id, fecha_inicio, fecha_fin);

-- ---------------------------------------------------------------
-- servicios_empleado: qué servicios atiende cada empleado
-- ---------------------------------------------------------------
create table if not exists public.servicios_empleado (
  empleado_id uuid not null references public.empleados(id) on delete cascade,
  servicio_id uuid not null references public.servicios(id) on delete cascade,
  primary key (empleado_id, servicio_id)
);

-- ---------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------
alter table public.empleados enable row level security;
alter table public.horarios_empleado enable row level security;
alter table public.ausencias enable row level security;
alter table public.servicios_empleado enable row level security;

-- empleados: lectura para autenticados (paciente debe poder ver odontólogos), escritura solo admin
drop policy if exists empleados_select_auth on public.empleados;
create policy empleados_select_auth on public.empleados
  for select using (auth.role() = 'authenticated');

drop policy if exists empleados_write_admin on public.empleados;
create policy empleados_write_admin on public.empleados
  for all using (public.is_admin()) with check (public.is_admin());

-- horarios: lectura autenticada (paciente necesita slots), escritura admin o el propio empleado
drop policy if exists horarios_select_auth on public.horarios_empleado;
create policy horarios_select_auth on public.horarios_empleado
  for select using (auth.role() = 'authenticated');

drop policy if exists horarios_write_admin on public.horarios_empleado;
create policy horarios_write_admin on public.horarios_empleado
  for all using (
    public.is_admin()
    or exists (
      select 1 from public.empleados e
      where e.id = horarios_empleado.empleado_id and e.profile_id = auth.uid()
    )
  ) with check (
    public.is_admin()
    or exists (
      select 1 from public.empleados e
      where e.id = horarios_empleado.empleado_id and e.profile_id = auth.uid()
    )
  );

-- ausencias: lectura staff, escritura admin
drop policy if exists ausencias_select_staff on public.ausencias;
create policy ausencias_select_staff on public.ausencias
  for select using (public.is_staff());

drop policy if exists ausencias_write_admin on public.ausencias;
create policy ausencias_write_admin on public.ausencias
  for all using (public.is_admin()) with check (public.is_admin());

-- servicios_empleado: lectura autenticada, escritura admin
drop policy if exists se_select_auth on public.servicios_empleado;
create policy se_select_auth on public.servicios_empleado
  for select using (auth.role() = 'authenticated');

drop policy if exists se_write_admin on public.servicios_empleado;
create policy se_write_admin on public.servicios_empleado
  for all using (public.is_admin()) with check (public.is_admin());

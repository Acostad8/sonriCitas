-- 20260630000002_catalog.sql
-- Sedes, sillones y servicios. RLS: lectura abierta para autenticados, escritura solo admin.

-- ---------------------------------------------------------------
-- sedes
-- ---------------------------------------------------------------
create table if not exists public.sedes (
  id uuid primary key default gen_random_uuid(),
  nombre text not null unique,
  direccion text,
  telefono text,
  activo boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.sedes enable row level security;

drop policy if exists sedes_select_auth on public.sedes;
create policy sedes_select_auth on public.sedes
  for select using (auth.role() = 'authenticated');

drop policy if exists sedes_write_admin on public.sedes;
create policy sedes_write_admin on public.sedes
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------
-- sillones
-- ---------------------------------------------------------------
create table if not exists public.sillones (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  sede_id uuid not null references public.sedes(id) on delete restrict,
  estado text not null default 'activo'
    check (estado in ('activo','mantenimiento','retirado')),
  created_at timestamptz not null default now(),
  unique (sede_id, nombre)
);

create index if not exists idx_sillones_sede on public.sillones (sede_id);

alter table public.sillones enable row level security;

drop policy if exists sillones_select_auth on public.sillones;
create policy sillones_select_auth on public.sillones
  for select using (auth.role() = 'authenticated');

drop policy if exists sillones_write_admin on public.sillones;
create policy sillones_write_admin on public.sillones
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------
-- servicios
-- ---------------------------------------------------------------
create table if not exists public.servicios (
  id uuid primary key default gen_random_uuid(),
  nombre text not null unique,
  descripcion text,
  duracion_min int not null check (duracion_min > 0 and duracion_min <= 480),
  precio_base numeric(12,2) not null check (precio_base >= 0),
  especialidad_requerida text,
  activo boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.servicios enable row level security;

drop policy if exists servicios_select_auth on public.servicios;
create policy servicios_select_auth on public.servicios
  for select using (auth.role() = 'authenticated');

drop policy if exists servicios_write_admin on public.servicios;
create policy servicios_write_admin on public.servicios
  for all using (public.is_admin()) with check (public.is_admin());

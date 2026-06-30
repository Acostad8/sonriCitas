-- 20260630000006_clinical_and_audit.sql
-- Esqueleto clínico + pagos + notificaciones + auditoría + lista de espera.
-- Tablas creadas con RLS estricta. Lógica UI completa queda para Fase 2.

-- ---------------------------------------------------------------
-- historia_clinica
-- ---------------------------------------------------------------
create table if not exists public.historia_clinica (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid not null references public.pacientes(id) on delete cascade,
  empleado_id uuid references public.empleados(id) on delete set null,
  cita_id uuid references public.citas(id) on delete set null,
  fecha date not null default current_date,
  diagnostico text,
  tratamiento_realizado text,
  observaciones text,
  created_at timestamptz not null default now()
);

create index if not exists idx_hc_paciente on public.historia_clinica (paciente_id, fecha);

alter table public.historia_clinica enable row level security;

-- Solo clínicos / admin acceden directamente.
drop policy if exists hc_select_clinico on public.historia_clinica;
create policy hc_select_clinico on public.historia_clinica
  for select using (
    public.current_rol() in ('admin','odontologo','auxiliar')
  );

drop policy if exists hc_write_clinico on public.historia_clinica;
create policy hc_write_clinico on public.historia_clinica
  for all using (
    public.current_rol() in ('admin','odontologo','auxiliar')
  ) with check (
    public.current_rol() in ('admin','odontologo','auxiliar')
  );

-- ---------------------------------------------------------------
-- odontograma
-- ---------------------------------------------------------------
create table if not exists public.odontograma (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid not null references public.pacientes(id) on delete cascade,
  pieza_dental int not null check (pieza_dental between 11 and 85), -- FDI
  estado text not null,
  fecha_registro date not null default current_date,
  observaciones text,
  created_at timestamptz not null default now()
);

create index if not exists idx_odon_paciente on public.odontograma (paciente_id);

alter table public.odontograma enable row level security;

drop policy if exists odon_select_clinico on public.odontograma;
create policy odon_select_clinico on public.odontograma
  for select using (public.current_rol() in ('admin','odontologo','auxiliar'));

drop policy if exists odon_write_clinico on public.odontograma;
create policy odon_write_clinico on public.odontograma
  for all using (public.current_rol() in ('admin','odontologo','auxiliar'))
  with check (public.current_rol() in ('admin','odontologo','auxiliar'));

-- ---------------------------------------------------------------
-- archivos_clinicos (puntero a Supabase Storage)
-- ---------------------------------------------------------------
create table if not exists public.archivos_clinicos (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid not null references public.pacientes(id) on delete cascade,
  tipo text not null check (tipo in ('radiografia','consentimiento','foto','otro')),
  storage_path text not null,
  fecha_carga timestamptz not null default now()
);

alter table public.archivos_clinicos enable row level security;

drop policy if exists arch_select_clinico on public.archivos_clinicos;
create policy arch_select_clinico on public.archivos_clinicos
  for select using (public.current_rol() in ('admin','odontologo','auxiliar'));

drop policy if exists arch_write_clinico on public.archivos_clinicos;
create policy arch_write_clinico on public.archivos_clinicos
  for all using (public.current_rol() in ('admin','odontologo','auxiliar'))
  with check (public.current_rol() in ('admin','odontologo','auxiliar'));

-- ---------------------------------------------------------------
-- pagos
-- ---------------------------------------------------------------
create table if not exists public.pagos (
  id uuid primary key default gen_random_uuid(),
  cita_id uuid not null references public.citas(id) on delete restrict,
  monto numeric(12,2) not null check (monto >= 0),
  metodo_pago text not null check (metodo_pago in ('efectivo','tarjeta','transferencia','pse','otro')),
  estado text not null default 'pendiente'
    check (estado in ('pendiente','aprobado','rechazado','reembolsado')),
  fecha timestamptz not null default now(),
  referencia_externa text
);

create index if not exists idx_pagos_cita on public.pagos (cita_id);
create index if not exists idx_pagos_estado on public.pagos (estado);

alter table public.pagos enable row level security;

drop policy if exists pagos_select on public.pagos;
create policy pagos_select on public.pagos
  for select using (
    public.is_staff()
    or exists (
      select 1
      from public.citas c
      join public.pacientes p on p.id = c.paciente_id
      where c.id = pagos.cita_id and p.profile_id = auth.uid()
    )
  );

drop policy if exists pagos_write_staff on public.pagos;
create policy pagos_write_staff on public.pagos
  for all using (public.current_rol() in ('admin','recepcion'))
  with check (public.current_rol() in ('admin','recepcion'));

-- ---------------------------------------------------------------
-- notificaciones (cola de envíos)
-- ---------------------------------------------------------------
create table if not exists public.notificaciones (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  cita_id uuid references public.citas(id) on delete set null,
  tipo text not null check (tipo in ('confirmacion','recordatorio','cancelacion','reprogramacion')),
  canal text not null check (canal in ('email','sms','whatsapp','push')),
  estado_envio text not null default 'pendiente'
    check (estado_envio in ('pendiente','enviado','fallido')),
  fecha_programada timestamptz not null default now(),
  fecha_envio timestamptz,
  payload jsonb,
  error text
);

create index if not exists idx_notif_estado on public.notificaciones (estado_envio, fecha_programada);

alter table public.notificaciones enable row level security;

drop policy if exists notif_select_own on public.notificaciones;
create policy notif_select_own on public.notificaciones
  for select using (profile_id = auth.uid() or public.is_admin());

drop policy if exists notif_write_admin on public.notificaciones;
create policy notif_write_admin on public.notificaciones
  for all using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------
-- lista_espera
-- ---------------------------------------------------------------
create table if not exists public.lista_espera (
  id uuid primary key default gen_random_uuid(),
  paciente_id uuid not null references public.pacientes(id) on delete cascade,
  servicio_id uuid not null references public.servicios(id) on delete restrict,
  empleado_id_preferido uuid references public.empleados(id) on delete set null,
  rango_fecha_inicio date not null,
  rango_fecha_fin date not null,
  estado text not null default 'pendiente'
    check (estado in ('pendiente','asignada','expirada','cancelada')),
  created_at timestamptz not null default now(),
  check (rango_fecha_fin >= rango_fecha_inicio)
);

create index if not exists idx_le_paciente on public.lista_espera (paciente_id);

alter table public.lista_espera enable row level security;

drop policy if exists le_select on public.lista_espera;
create policy le_select on public.lista_espera
  for select using (
    public.is_staff()
    or exists (
      select 1 from public.pacientes p
      where p.id = lista_espera.paciente_id and p.profile_id = auth.uid()
    )
  );

drop policy if exists le_insert on public.lista_espera;
create policy le_insert on public.lista_espera
  for insert with check (
    public.is_staff()
    or exists (
      select 1 from public.pacientes p
      where p.id = lista_espera.paciente_id and p.profile_id = auth.uid()
    )
  );

drop policy if exists le_update_staff on public.lista_espera;
create policy le_update_staff on public.lista_espera
  for update using (public.is_staff()) with check (public.is_staff());

-- ---------------------------------------------------------------
-- auditoria_logs (insertable solo vía trigger / service role)
-- ---------------------------------------------------------------
create table if not exists public.auditoria_logs (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  accion text not null,
  entidad_afectada text not null,
  entidad_id text,
  fecha timestamptz not null default now(),
  detalle jsonb
);

create index if not exists idx_audit_fecha on public.auditoria_logs (fecha desc);
create index if not exists idx_audit_entidad on public.auditoria_logs (entidad_afectada, entidad_id);

alter table public.auditoria_logs enable row level security;

drop policy if exists audit_select_admin on public.auditoria_logs;
create policy audit_select_admin on public.auditoria_logs
  for select using (public.is_admin());

-- Nadie inserta vía cliente; service role bypassa RLS.
drop policy if exists audit_insert_none on public.auditoria_logs;
create policy audit_insert_none on public.auditoria_logs
  for insert with check (false);

-- Trigger de auditoría genérico para tabla citas
create or replace function public.log_cita_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.auditoria_logs (profile_id, accion, entidad_afectada, entidad_id, detalle)
  values (
    auth.uid(),
    tg_op,
    'citas',
    coalesce(new.id, old.id)::text,
    jsonb_build_object(
      'old', case when tg_op <> 'INSERT' then to_jsonb(old) else null end,
      'new', case when tg_op <> 'DELETE' then to_jsonb(new) else null end
    )
  );
  return coalesce(new, old);
end;
$$;

drop trigger if exists trg_audit_citas on public.citas;
create trigger trg_audit_citas
  after insert or update or delete on public.citas
  for each row execute function public.log_cita_change();

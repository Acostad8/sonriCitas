-- 20260630000004_pacientes.sql
-- pacientes: extiende profiles con datos clínicos básicos.

create table if not exists public.pacientes (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete cascade,
  documento text unique,
  fecha_nacimiento date,
  eps text,
  contacto_emergencia text,
  alergias text[],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_pacientes_documento on public.pacientes (documento);

drop trigger if exists trg_pacientes_updated_at on public.pacientes;
create trigger trg_pacientes_updated_at
  before update on public.pacientes
  for each row execute function public.set_updated_at();

-- Auto-crear fila paciente cuando se crea un profile con rol = 'paciente'
create or replace function public.handle_new_paciente()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.rol = 'paciente' then
    insert into public.pacientes (profile_id)
    values (new.id)
    on conflict (profile_id) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists on_profile_created_paciente on public.profiles;
create trigger on_profile_created_paciente
  after insert on public.profiles
  for each row execute function public.handle_new_paciente();

-- ---------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------
alter table public.pacientes enable row level security;

-- paciente lee y actualiza su propia fila
drop policy if exists pacientes_select_own on public.pacientes;
create policy pacientes_select_own on public.pacientes
  for select using (profile_id = auth.uid() or public.is_staff());

drop policy if exists pacientes_update_own on public.pacientes;
create policy pacientes_update_own on public.pacientes
  for update using (profile_id = auth.uid() or public.is_staff())
  with check (profile_id = auth.uid() or public.is_staff());

-- inserts vía trigger handle_new_paciente o desde staff
drop policy if exists pacientes_insert_staff on public.pacientes;
create policy pacientes_insert_staff on public.pacientes
  for insert with check (public.is_staff());

drop policy if exists pacientes_delete_admin on public.pacientes;
create policy pacientes_delete_admin on public.pacientes
  for delete using (public.is_admin());

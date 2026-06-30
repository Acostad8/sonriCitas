-- 20260630000001_profiles_and_auth.sql
-- Roles, tabla profiles, trigger handle_new_user y RLS base.

create extension if not exists "uuid-ossp";
create extension if not exists pgcrypto;

-- ---------------------------------------------------------------
-- Enum de roles del sistema
-- ---------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_type where typname = 'rol_sistema') then
    create type rol_sistema as enum (
      'admin',
      'recepcion',
      'odontologo',
      'auxiliar',
      'paciente'
    );
  end if;
end $$;

-- ---------------------------------------------------------------
-- Tabla profiles: extiende auth.users
-- ---------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nombre text not null,
  rol rol_sistema not null default 'paciente',
  telefono text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_rol on public.profiles (rol);

-- Helper: rol actual del usuario autenticado
create or replace function public.current_rol()
returns rol_sistema
language sql
stable
security definer
set search_path = public
as $$
  select rol from public.profiles where id = auth.uid();
$$;

-- Helper booleano para staff (todos menos paciente)
create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select rol from public.profiles where id = auth.uid())
      in ('admin','recepcion','odontologo','auxiliar'),
    false
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select rol from public.profiles where id = auth.uid()) = 'admin',
    false
  );
$$;

-- ---------------------------------------------------------------
-- Trigger: crear profile al registrar usuario en auth.users
-- ---------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_nombre text;
  v_rol rol_sistema;
begin
  v_nombre := coalesce(new.raw_user_meta_data ->> 'nombre', split_part(new.email, '@', 1));
  v_rol := coalesce((new.raw_user_meta_data ->> 'rol')::rol_sistema, 'paciente');

  insert into public.profiles (id, nombre, rol, telefono)
  values (
    new.id,
    v_nombre,
    v_rol,
    new.raw_user_meta_data ->> 'telefono'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Trigger updated_at genérico, lo reutilizamos en todas las tablas
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------
alter table public.profiles enable row level security;

drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles
  for select using (auth.uid() = id or public.is_staff());

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

-- Inserts solo vía trigger handle_new_user (security definer). Negamos cliente.
drop policy if exists profiles_insert_none on public.profiles;
create policy profiles_insert_none on public.profiles
  for insert with check (false);

-- Solo admin puede borrar (en la práctica, baja lógica preferida)
drop policy if exists profiles_delete_admin on public.profiles;
create policy profiles_delete_admin on public.profiles
  for delete using (public.is_admin());

comment on table public.profiles is 'Perfiles de usuarios. Una fila por auth.users.';

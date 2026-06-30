-- 20260630000007_security_hardening.sql
-- Resuelve los warnings del Supabase database linter:
-- 1) Fija search_path a funciones que no lo tenían.
-- 2) Revoca EXECUTE público de funciones de trigger (no deben ser RPC).
-- 3) Revoca EXECUTE al rol anon de los helpers de rol (las policies usan el JWT, no la RPC).

-- (1) search_path explícito
alter function public.set_updated_at() set search_path = public;
alter function public.slots_disponibles(uuid, uuid, date) set search_path = public;

-- (2) funciones de trigger no son API: sin EXECUTE para ningún rol cliente
revoke execute on function public.handle_new_user()      from public, anon, authenticated;
revoke execute on function public.handle_new_paciente()  from public, anon, authenticated;
revoke execute on function public.log_cita_change()      from public, anon, authenticated;
revoke execute on function public.set_updated_at()       from public, anon, authenticated;

-- (3) helpers de rol: utilizables vía SQL en policies pero no expuestos a anon
revoke execute on function public.current_rol()          from public, anon;
revoke execute on function public.is_admin()             from public, anon;
revoke execute on function public.is_staff()             from public, anon;

-- NOTA: btree_gist queda en `public` por simplicidad y porque Supabase no expone
-- `extensions` por defecto en el cliente. Mover requiere recrear todos los índices GiST.
-- Decisión registrada en docs/decisiones.md.

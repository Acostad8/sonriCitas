-- Los pacientes necesitan ver el nombre de los profesionales al reservar cita.
-- La política profiles_select_own solo permite leer el perfil propio o ser staff,
-- lo que vaciaba el join empleados -> profiles en el portal del paciente.
-- Se permite a cualquier usuario autenticado leer perfiles que pertenezcan a un empleado.

drop policy if exists profiles_select_empleado on public.profiles;
create policy profiles_select_empleado on public.profiles
  for select using (
    auth.role() = 'authenticated'
    and exists (
      select 1 from public.empleados e where e.profile_id = profiles.id
    )
  );

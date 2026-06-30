-- supabase/seed.sql
-- Datos de desarrollo. NO usar en producción.
-- Se ejecuta tras `supabase db reset` o se invoca manualmente.

-- ---------------------------------------------------------------
-- Sedes
-- ---------------------------------------------------------------
insert into public.sedes (id, nombre, direccion, telefono) values
  ('11111111-1111-1111-1111-111111111111', 'Sede Centro', 'Cra 5 #10-20, Cúcuta', '+57 300 000 0001'),
  ('22222222-2222-2222-2222-222222222222', 'Sede Norte',  'Av Libertadores #99-10, Cúcuta', '+57 300 000 0002')
on conflict (nombre) do nothing;

-- ---------------------------------------------------------------
-- Sillones
-- ---------------------------------------------------------------
insert into public.sillones (nombre, sede_id) values
  ('Sillón 1', '11111111-1111-1111-1111-111111111111'),
  ('Sillón 2', '11111111-1111-1111-1111-111111111111'),
  ('Sillón Norte 1', '22222222-2222-2222-2222-222222222222')
on conflict (sede_id, nombre) do nothing;

-- ---------------------------------------------------------------
-- Servicios
-- ---------------------------------------------------------------
insert into public.servicios (nombre, descripcion, duracion_min, precio_base, especialidad_requerida) values
  ('Consulta general',        'Valoración inicial',                           30,  50000, null),
  ('Limpieza dental',         'Profilaxis + detartraje',                       45,  90000, null),
  ('Resina simple',           'Restauración con resina',                       45, 120000, 'odontologia_general'),
  ('Endodoncia unirradicular','Tratamiento de conducto en pieza unirradicular',60, 350000, 'endodoncia'),
  ('Ortodoncia control',      'Control mensual de ortodoncia',                 30,  80000, 'ortodoncia'),
  ('Blanqueamiento',          'Blanqueamiento dental en consultorio',          90, 400000, 'odontologia_estetica')
on conflict (nombre) do nothing;

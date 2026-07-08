# TODO — SonriCitas

Fuente de verdad de tareas. Marcar `[x]` al completar.

## Fase 1 — MVP

### Sprint 0 — Setup
- [x] Scaffolding Next.js 14 (App Router) + TypeScript + Tailwind
- [x] Clientes Supabase (`browser.ts`, `server.ts`, `middleware.ts`)
- [x] `.env.example` con todas las variables del plan
- [x] `.gitignore` Node/Next/Supabase + `.claude/`
- [x] `package.json` scripts (dev, build, lint, test, db:*)

### Sprint 1 — Base de datos
- [x] Proyecto Supabase aprovisionado (`sonricitas`, ref `nikhkwsgvkmifrsvhwdv`)
- [x] Migración 0001 — `profiles` + rol enum + trigger `handle_new_user` + RLS
- [x] Migración 0002 — `sedes`, `sillones`, `servicios` + RLS
- [x] Migración 0003 — `empleados`, `horarios_empleado`, `ausencias`, `servicios_empleado` + RLS
- [x] Migración 0004 — `pacientes` (autocreado al crear profile paciente) + RLS
- [x] Migración 0005 — `citas` + 3 constraints EXCLUDE (empleado, sillón, paciente) + `slots_disponibles`
- [x] Migración 0006 — clínica, pagos, notificaciones, auditoría, lista_espera + RLS
- [x] Migración 0007 — security hardening (search_path + revoke EXECUTE)
- [x] Migración 0008 — trigger `enqueue_notif_cita`
- [x] `seed.sql` con sede, sillones y servicios de prueba (cargado en remoto)

### Sprint 2 — Auth
- [x] Página `/login` (email + password)
- [x] Página `/registro` (paciente, trigger crea profile + paciente)
- [x] Middleware Next.js refresca sesión y protege rutas
- [x] `/auth/callback` y `/auth/logout`

### Sprint 3 — Panel admin
- [x] Listado de empleados
- [x] Crear empleado (Server Action + service_role)
- [x] Editar empleado (cargo, sede, estado)
- [x] Asignar horarios semanales
- [x] Asignar servicios que atiende cada empleado
- [x] Agenda diaria (filtros + listado)
- [x] Crear cita desde recepción (constraint anti-traslape)
- [x] Cancelar cita desde el panel

### Sprint 4 — Portal paciente
- [x] Página de reserva tipo wizard (servicio → profesional → fecha → slot)
- [x] RPC `slots_disponibles(empleado, servicio, fecha)` consumido desde UI
- [x] Confirmación de reserva (Server Action)
- [x] Vista "Mis citas" con próximas e historial
- [x] Cancelación con política de 6h de antelación

### Sprint 5 — Notificaciones y QA
- [x] Edge Function `notif-cita` desplegada (Resend, gracefully no-op sin API key)
- [x] Trigger Postgres encola en `notificaciones`
- [x] Tests Vitest + `pg` (single insert, solape, adyacencia, cancelación, 3 inserts concurrentes, exclusión en slots)
- [x] Smoke test del constraint ejecutado en Supabase real → PASS
- [x] `RESUMEN_SESION.md` final

### Sprint 6 — Rediseño UI (2026-07-07)
- [x] Sidebar modular panel-admin (Agenda, Pacientes, Empleados, Servicios, Sedes) responsive
- [x] Paleta teal salud (token `brand` remapeado) + lucide-react + primitivas `components/ui/`
- [x] Páginas nuevas: listado pacientes (con búsqueda), servicios, sedes+sillones
- [x] Restyle agenda, empleados, portal paciente, landing y layout público

## Backlog — pendiente Fase 2 (no esta sesión)
- Programar Edge Function `notif-cita` con `pg_cron` o Supabase Cron
- Conseguir `SUPABASE_SERVICE_ROLE_KEY` y pegarla en `.env.local` (alta empleado lo necesita)
- Conseguir `RESEND_API_KEY` y guardarla en Settings → Functions → Secrets
- `npm install` local y `npm run dev` para validación visual end-to-end
- Recordatorios por WhatsApp (Twilio) y SMS
- Historia clínica completa + odontograma interactivo
- Reportes y dashboards (ocupación, ingresos, no-show)
- Pagos (Stripe / Wompi)
- App móvil / PWA

---
Última actualización: 2026-06-30

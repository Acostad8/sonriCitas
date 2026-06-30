# TODO — SonriCitas

Fuente de verdad de tareas. Marcar `[x]` al completar.

## Fase 1 — MVP

### Sprint 0 — Setup
- [ ] Scaffolding Next.js 14 (App Router) + TypeScript + Tailwind
- [ ] Clientes Supabase (`browser.ts`, `server.ts`, `middleware.ts`)
- [ ] `.env.example` con todas las variables del plan
- [ ] `.gitignore` Node/Next/Supabase
- [ ] `package.json` scripts (dev, build, lint, test, db:reset, db:push)

### Sprint 1 — Base de datos
- [ ] Migración 0001 — `profiles` + rol enum + trigger `handle_new_user` + RLS
- [ ] Migración 0002 — `sedes`, `sillones`, `servicios` + RLS
- [ ] Migración 0003 — `empleados`, `horarios_empleado`, `ausencias`, `servicios_empleado` + RLS
- [ ] Migración 0004 — `pacientes` + RLS
- [ ] Migración 0005 — `citas` + constraint anti-traslape (empleado y sillón) + RLS
- [ ] Migración 0006 — clínica, pagos, notificaciones, auditoría, lista_espera + RLS
- [ ] `seed.sql` con sede, sillones y servicios de prueba

### Sprint 2 — Auth
- [ ] Página `/login` (email + password)
- [ ] Página `/registro` (paciente)
- [ ] Middleware Next.js para refresco de sesión
- [ ] Layout protegido y redirección por rol

### Sprint 3 — Panel admin
- [ ] Listado de empleados
- [ ] Crear / editar empleado (Server Action)
- [ ] Asignar horarios y servicios al empleado
- [ ] Agenda interna (vista por día / por empleado)
- [ ] Crear cita desde recepción

### Sprint 4 — Portal paciente
- [ ] Listado de servicios
- [ ] Selección servicio → odontólogo → fecha
- [ ] Función SQL `slots_disponibles(empleado, servicio, fecha)`
- [ ] Confirmación de reserva
- [ ] Vista "Mis citas" con cancelación

### Sprint 5 — Notificaciones y QA
- [ ] Edge Function `notif-cita` con Resend
- [ ] Trigger Postgres → webhook → Edge Function
- [ ] Tests de no-traslape con Vitest + `pg`
- [ ] `RESUMEN_SESION.md`

## Backlog (Fase 2 — fuera de este sprint nocturno)
- Pagos (Stripe / Wompi)
- Recordatorios WhatsApp (Twilio)
- Historia clínica completa + odontograma interactivo
- Reportes y dashboards
- App móvil

---
Última actualización: 2026-06-30

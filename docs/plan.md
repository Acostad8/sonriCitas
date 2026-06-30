# plan.md — SonriCitas (Sistema de Gestión y Apartado de Citas Odontológicas)

> Documento técnico de referencia para desarrollo. Fuente de verdad para Claude Code.
> El documento narrativo completo (objetivos, justificación, roadmap detallado) está en `docs/Plan_Sistema_Citas_Odontologicas.docx`. Este archivo contiene lo que el agente necesita para ejecutar sin tener que volver a preguntar.

## 1. Stack

- **Frontend:** Next.js 14+ (App Router) + TypeScript + TailwindCSS + shadcn/ui
- **Backend:** Supabase (Postgres + Auth + Storage + Realtime + Edge Functions)
  - No se construye un backend Node separado salvo lógica que no pueda vivir en RLS/Edge Functions (ej. envío de WhatsApp/SMS, jobs programados)
- **ORM/Cliente DB:** `@supabase/supabase-js` en frontend; `@supabase/ssr` para auth en Next.js
- **Auth:** Supabase Auth (email/password + Google OAuth para pacientes; email/password para staff)
- **Notificaciones:** Supabase Edge Functions + Resend (correo) y Twilio o WhatsApp Business API (recordatorios), disparadas por `pg_cron` o Supabase Scheduled Functions
- **Almacenamiento de archivos:** Supabase Storage (buckets separados: `radiografias`, `consentimientos`, `avatares`)
- **Despliegue:** Vercel (frontend) + Supabase Cloud (backend/DB)
- **Pagos (Fase 2):** Stripe o pasarela local (Wompi/PayU) vía Edge Function

## 2. Estructura de carpetas esperada

```
/app                # Next.js App Router
  /(public)          # landing, login, registro
  /(portal-paciente) # reserva, mis citas, perfil
  /(panel-admin)     # agenda, empleados, pacientes, reportes
  /api               # solo si se requieren route handlers puntuales
/components
/lib
  /supabase          # clients (browser.ts, server.ts, middleware.ts)
/supabase
  /migrations        # SQL versionado (supabase db diff / migration new)
  /functions          # Edge Functions (recordatorios, webhooks)
  seed.sql
/docs
  plan.md
  decisiones.md
  Plan_Sistema_Citas_Odontologicas.docx
TODO.md
CLAUDE.md
```

## 3. Variables de entorno (.env.example)

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=        # solo en Edge Functions / server, nunca en cliente
RESEND_API_KEY=
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
WHATSAPP_API_TOKEN=
```
Usar valores dummy en desarrollo local. El `SUPABASE_SERVICE_ROLE_KEY` jamás se expone al frontend ni se commitea.

## 4. Modelo de datos (tablas Postgres en Supabase)

Mismo modelo descrito en el plan general, especificado aquí para migraciones SQL directas:

- `profiles` (extiende `auth.users`: id uuid FK, nombre, rol enum['admin','recepcion','odontologo','auxiliar','paciente'], telefono, avatar_url)
- `pacientes` (id, profile_id FK, documento, fecha_nacimiento, eps, contacto_emergencia, alergias text[])
- `empleados` (id, profile_id FK, cargo, especialidad, tarjeta_profesional, sede_id FK, estado)
- `horarios_empleado` (id, empleado_id FK, dia_semana int, hora_inicio time, hora_fin time)
- `ausencias` (id, empleado_id FK, fecha_inicio, fecha_fin, tipo, motivo)
- `sedes` (id, nombre, direccion, telefono)
- `sillones` (id, nombre, sede_id FK, estado)
- `servicios` (id, nombre, descripcion, duracion_min int, precio_base numeric, especialidad_requerida)
- `servicios_empleado` (empleado_id FK, servicio_id FK) — tabla puente
- `citas` (id, paciente_id FK, empleado_id FK, sillon_id FK, servicio_id FK, fecha date, hora_inicio time, hora_fin time, estado enum, origen enum['web','recepcion'], notas, created_at)
- `lista_espera` (id, paciente_id FK, servicio_id FK, empleado_id_preferido FK nullable, rango_fecha_deseado, estado)
- `historia_clinica` (id, paciente_id FK, empleado_id FK, fecha, diagnostico, tratamiento_realizado, observaciones)
- `odontograma` (id, paciente_id FK, pieza_dental int, estado, fecha_registro, observaciones)
- `archivos_clinicos` (id, paciente_id FK, tipo, storage_path, fecha_carga)
- `pagos` (id, cita_id FK, monto, metodo_pago, estado, fecha)
- `notificaciones` (id, profile_id FK, tipo, canal, estado_envio, fecha_programada, fecha_envio)
- `auditoria_logs` (id, profile_id FK, accion, entidad_afectada, fecha, detalle jsonb)

### Constraint crítico (anti-traslape)
```sql
ALTER TABLE citas ADD CONSTRAINT no_overlap_empleado
EXCLUDE USING gist (
  empleado_id WITH =,
  daterange(fecha, fecha, '[]') WITH &&,
  tsrange(fecha + hora_inicio, fecha + hora_fin) WITH &&
) WHERE (estado NOT IN ('Cancelada','No asistió'));
```
Replicar constraint equivalente para `sillon_id`. Requiere extensión `btree_gist`.

## 5. Row Level Security (RLS) — política base

RLS se activa en TODAS las tablas desde la primera migración, no se deja para después.

- `pacientes`: un paciente solo puede SELECT/UPDATE su propia fila (`auth.uid() = profile_id`). Staff (admin/recepcion) puede SELECT/INSERT/UPDATE todas.
- `citas`: paciente puede SELECT/INSERT/UPDATE solo donde `paciente_id` le pertenezca, y solo INSERT/UPDATE si la fecha respeta la política de cancelación (validar también en Edge Function, no confiar solo en RLS para reglas de negocio complejas). Staff tiene acceso completo según rol.
- `historia_clinica`, `odontograma`, `archivos_clinicos`: solo staff clínico (odontólogo/auxiliar/admin) tiene acceso. Pacientes NO tienen SELECT directo en Fase 1 (se expone resumen vía vista controlada si se requiere).
- `auditoria_logs`: solo admin lee; inserción vía trigger, no vía cliente.
- Usar funciones `auth.jwt() ->> 'rol'` o tabla `profiles` para resolver el rol dentro de las policies.

## 6. Convenciones para el agente

- Migraciones siempre vía `supabase migration new <nombre>` + SQL versionado en `/supabase/migrations`, nunca editar el schema a mano en el dashboard sin reflejarlo en migración.
- Cada módulo se entrega con: migración SQL + policies RLS + UI + validación en el cliente. No se considera "completo" sin las tres.
- Server Components para lectura; Server Actions o Edge Functions para escritura sensible (creación de citas, cancelaciones).
- Commits por módulo funcional completo (no por archivo suelto).
- Toda decisión técnica no cubierta aquí se documenta en `docs/decisiones.md`.

## 7. Orden de ejecución (Fase 1 / MVP)

1. Setup proyecto Supabase + Next.js + auth básica (`profiles`, roles)
2. Migraciones: `sedes`, `sillones`, `servicios`, `empleados`, `horarios_empleado`
3. Migraciones: `pacientes`, `citas` (con constraint anti-traslape) + RLS
4. Panel admin: CRUD empleados y agenda interna
5. Portal paciente: búsqueda de disponibilidad + reserva
6. Notificaciones por correo (Edge Function + Resend) al crear/cancelar cita
7. Pruebas de concurrencia sobre el constraint de citas antes de cerrar la fase

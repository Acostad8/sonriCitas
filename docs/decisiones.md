# Decisiones técnicas — SonriCitas

Registro de decisiones tomadas autónomamente por el agente cuando el plan no es explícito o entra en conflicto. Cada entrada: fecha, decisión, alternativas, razón.

---

## 2026-06-30 — Stack backend: Supabase puro, sin NestJS

- **Decisión:** Se descarta Node/NestJS/Express como backend separado. Toda la lógica de servidor vive en Supabase (Postgres + RLS + Edge Functions) y en Server Actions / Route Handlers de Next.js.
- **Razón:** `CLAUDE.md` menciona "Node.js + NestJS (o Express)" como opción, pero `plan.md` (fuente de verdad declarada) en §1 establece explícitamente *"No se construye un backend Node separado salvo lógica que no pueda vivir en RLS/Edge Functions"*. `plan.md` gana.
- **Impacto:** Carpeta `/server` o `/backend` no se crea. Lógica sensible va en `/supabase/functions` o en Server Actions de Next.
- **Reversibilidad:** Alta. Si más adelante se requiere un servicio Node dedicado, se añade como microservicio sin reescribir el frontend.

## 2026-06-30 — Scaffolding manual de Next.js, sin `create-next-app`

- **Decisión:** Se crea el árbol Next.js a mano (`package.json`, `tsconfig`, `next.config.mjs`, `app/`, etc.) en lugar de ejecutar `npx create-next-app`.
- **Razón:** `create-next-app` es interactivo en Windows/PowerShell y no se puede correr con seguridad desde el agente. La estructura es estándar y se reproduce sin asistente.
- **Impacto:** Versión exacta de cada dependencia controlada manualmente. Sin lockfile inicial — se generará al primer `npm install`.

## 2026-06-30 — shadcn/ui pospuesto hasta primer `npm install`

- **Decisión:** No se ejecuta `shadcn init` en esta sesión. Se prepara la base de Tailwind + utilities y los componentes UI se escriben con clases Tailwind directas; cuando el desarrollador corra `npm install` localmente puede añadir componentes shadcn con `pnpm dlx shadcn@latest add <comp>`.
- **Razón:** `shadcn init` requiere instalación previa de dependencias y un prompt interactivo. No se puede ejecutar sin red ni sin Node packages instalados.
- **Impacto:** Los componentes hechos a mano siguen las convenciones de shadcn (estructura `components/ui/`) para que la migración sea trivial.

## 2026-06-30 — Migraciones SQL planas en `/supabase/migrations`

- **Decisión:** Se versionan migraciones como archivos `.sql` con timestamp en `/supabase/migrations`, listas para ejecutarse con `supabase db push` o `psql`. No se ejecutan contra una instancia remota en esta sesión.
- **Razón:** No hay proyecto Supabase aprovisionado ni credenciales en el entorno. El plan exige migraciones versionadas; las dejamos preparadas.
- **Impacto:** Al recibir credenciales, ejecutar `supabase link --project-ref <ref>` y `supabase db push`.

## 2026-06-30 — Constraint anti-traslape usa `tstzrange` indexado

- **Decisión:** El `EXCLUDE USING gist` del plan §4 se implementa con `tstzrange` calculado a partir de `(fecha + hora_inicio)` y `(fecha + hora_fin)` en zona horaria `America/Bogota` (UTC-5), no como `tsrange` plano.
- **Razón:** Evitar bugs por DST y reservas que crucen medianoche. `America/Bogota` no observa DST, pero estandarizar a `tstz` deja el sistema preparado para multi-país.
- **Alternativa descartada:** `tsrange` simple (lo que dice el plan literal). Compatible si se prefiere; cambiar es una migración trivial.
- **Impacto:** Las inserciones y consultas de citas deben pasar `timestamptz`. El frontend trabaja con `fecha` y `hora` separadas y se compone en el servidor.

## 2026-06-30 — Estado de citas como `text` con `CHECK`, no `ENUM`

- **Decisión:** El campo `estado` de `citas` se modela como `text` con un `CHECK (estado IN (...))` en lugar de un tipo `ENUM` Postgres.
- **Razón:** Los `ENUM` de Postgres son rígidos: agregar/quitar valores requiere `ALTER TYPE`, no se pueden eliminar elementos en producción sin gimnasia. `text + CHECK` se ajusta con un simple `ALTER TABLE`.
- **Impacto:** Misma seguridad de tipos; mayor flexibilidad para añadir estados futuros como `Reprogramada` o `EnSala`.

## 2026-06-30 — Hardening tras advisors Supabase

- **Decisión:** Migración `0007_security_hardening.sql` que (a) fija `search_path` en `set_updated_at` y `slots_disponibles`, (b) revoca `EXECUTE` sobre las trigger functions (`handle_new_user`, `handle_new_paciente`, `log_cita_change`, `set_updated_at`) a todos los roles cliente, (c) revoca `EXECUTE` de los helpers de rol (`current_rol`, `is_admin`, `is_staff`) al rol `anon`.
- **Razón:** `supabase get_advisors` marcó 16 warnings de `SECURITY DEFINER` y de `search_path` mutable. Las trigger functions nunca deben ser llamadas vía RPC; los helpers de rol se evalúan dentro de policies (no necesitan estar expuestos a anon).
- **Decisión secundaria:** `btree_gist` se mantiene en `public` (warning `extension_in_public`). Moverlo a `extensions` requiere recrear los índices GiST y aún no aporta valor.

## 2026-06-30 — Proyecto Supabase aprovisionado

- **Proyecto:** `sonricitas` (ref `nikhkwsgvkmifrsvhwdv`, región `us-east-1`).
- **URL pública:** `https://nikhkwsgvkmifrsvhwdv.supabase.co`.
- **Claves:** `anon` (legacy) y `sb_publishable_vs_...` (modern) cargadas en `.env.local`. `service_role` no se exporta por MCP y debe pegarse manualmente desde Settings → API.
- **Estado migraciones:** 7 aplicadas (`profiles_and_auth`, `catalog`, `empleados`, `pacientes`, `citas_and_overlap`, `clinical_and_audit`, `security_hardening`).
- **Seed:** `sedes (2)`, `sillones (3)`, `servicios (6)` cargados.

## 2026-06-30 — Tests anti-traslape: `vitest` + `pg` contra Postgres local

- **Decisión:** Los tests del constraint se escriben con Vitest disparando inserciones concurrentes vía `pg` contra una BD Postgres local (variable `TEST_DATABASE_URL`). No se mockea.
- **Razón:** El constraint es lo único que debe garantizar la no-superposición. Mockear lo invalida. El test exige Postgres con la extensión `btree_gist`; se documenta cómo arrancarlo con `docker run`.
- **Impacto:** El CI necesitará un servicio Postgres. Por ahora los tests se ejecutan localmente.

## 2026-07-07 — Rediseño UI: sidebar modular + paleta teal salud

- **Decisión:** Panel admin pasa de top-nav a sidebar oscuro (slate-900) con módulos: Agenda, Pacientes, Empleados, Servicios, Sedes. Se crean páginas de listado para pacientes, servicios y sedes (solo lectura; escritura sigue vía dashboard/seed hasta que se pida CRUD). Paleta `brand` se remapea de sky (#0ea5e9) a teal (#0f766e, escala 50–900) — tono confianza/salud recomendado para clínicas. Iconos con `lucide-react` (nada de emojis). Primitivas propias en `components/ui/` (Card, Badge, Table, EmptyState, PageHeader), convención shadcn-friendly.
- **Razón:** Solicitud del usuario ("interfaz por módulos en sidebar"). Se remapeó el token `brand` en vez de renombrar clases para que todas las vistas existentes hereden la paleta sin tocar cada archivo.
- **Impacto:** `tailwind.config.ts` con escala brand completa + accent azul; `globals.css` con focus-visible ring global y prefers-reduced-motion. Sidebar responsive: drawer en móvil (<lg), fijo en escritorio.
- **Reversibilidad:** Alta — layout y sidebar son componentes aislados.

## 2026-07-08 — RLS: pacientes pueden leer perfiles de empleados

- **Decisión:** Nueva política `profiles_select_empleado` (migración `20260708000010`): cualquier usuario autenticado puede hacer SELECT de un `profile` si existe un `empleado` con ese `profile_id`.
- **Razón:** El portal del paciente (`/portal-paciente/reservar`) hace join `servicios_empleado → empleados → profiles!inner(nombre)`. La política original (`profiles_select_own`: solo perfil propio o staff) vaciaba el join para pacientes → dropdown "Sin profesionales" aunque hubiera odontólogos con servicios asignados. El nombre del profesional es información pública dentro de la app.
- **Alternativas:** (a) vista pública `profesionales_publicos` con security definer, (b) exponer `nombre` duplicado en tabla `empleados`. Se descarta (a) por complejidad innecesaria y (b) por desnormalizar.
- **Impacto:** Aplicada en remoto vía MCP. Solo expone perfiles de empleados, no de otros pacientes.
- **Nota operativa:** El síntoma también requería datos: `servicios_empleado` y `horarios_empleado` estaban vacíos. El admin debe asignar servicios y horario a cada odontólogo en `/panel-admin/empleados/[id]`.

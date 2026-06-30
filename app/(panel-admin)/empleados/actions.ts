"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient, createServiceRoleClient } from "@/lib/supabase/server";

const empleadoSchema = z.object({
  nombre: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  telefono: z.string().optional().or(z.literal("")),
  rol: z.enum(["admin", "recepcion", "odontologo", "auxiliar"]),
  cargo: z.string().min(2),
  especialidad: z.string().optional().or(z.literal("")),
  tarjeta_profesional: z.string().optional().or(z.literal("")),
  sede_id: z.string().uuid().optional().or(z.literal(""))
});

async function assertAdmin() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false as const, error: "No autenticado." };
  const { data: profile } = await supabase
    .from("profiles")
    .select("rol")
    .eq("id", user.id)
    .single();
  if (profile?.rol !== "admin") return { ok: false as const, error: "Solo admin puede ejecutar esta acción." };
  return { ok: true as const, userId: user.id };
}

export async function crearEmpleadoAction(formData: FormData) {
  const guard = await assertAdmin();
  if (!guard.ok) return { error: guard.error };

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return {
      error:
        "Falta SUPABASE_SERVICE_ROLE_KEY en el servidor. Pégala en .env.local desde Supabase → Settings → API."
    };
  }

  const parsed = empleadoSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: "Datos inválidos: " + parsed.error.issues.map((i) => i.message).join(", ") };
  }
  const d = parsed.data;

  const admin = createServiceRoleClient();

  // 1. Crear usuario en auth.users con metadata. El trigger handle_new_user crea el profile.
  const { data: created, error: createErr } = await admin.auth.admin.createUser({
    email: d.email,
    password: d.password,
    email_confirm: true,
    user_metadata: { nombre: d.nombre, rol: d.rol, telefono: d.telefono || null }
  });

  if (createErr || !created.user) {
    return { error: createErr?.message ?? "No se pudo crear el usuario." };
  }

  const newUserId = created.user.id;

  // 2. Asegurar que el profile tiene el rol correcto (por si el trigger lo dejó como paciente)
  await admin
    .from("profiles")
    .update({ rol: d.rol, nombre: d.nombre, telefono: d.telefono || null })
    .eq("id", newUserId);

  // 3. Crear fila empleados
  const { data: empleado, error: empErr } = await admin
    .from("empleados")
    .insert({
      profile_id: newUserId,
      cargo: d.cargo,
      especialidad: d.especialidad || null,
      tarjeta_profesional: d.tarjeta_profesional || null,
      sede_id: d.sede_id || null
    })
    .select("id")
    .single();

  if (empErr) {
    // Rollback parcial: borrar el auth.user para no dejar huérfano
    await admin.auth.admin.deleteUser(newUserId);
    return { error: empErr.message };
  }

  revalidatePath("/panel-admin/empleados");
  return { empleadoId: empleado.id };
}

const horarioSchema = z.object({
  empleado_id: z.string().uuid(),
  dia_semana: z.coerce.number().int().min(0).max(6),
  hora_inicio: z.string().regex(/^\d{2}:\d{2}$/),
  hora_fin: z.string().regex(/^\d{2}:\d{2}$/)
});

export async function agregarHorarioAction(formData: FormData) {
  const guard = await assertAdmin();
  if (!guard.ok) return { error: guard.error };

  const parsed = horarioSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Datos inválidos." };

  const supabase = createClient();
  const { error } = await supabase.from("horarios_empleado").insert({
    empleado_id: parsed.data.empleado_id,
    dia_semana: parsed.data.dia_semana,
    hora_inicio: parsed.data.hora_inicio + ":00",
    hora_fin: parsed.data.hora_fin + ":00"
  });
  if (error) return { error: error.message };

  revalidatePath(`/panel-admin/empleados/${parsed.data.empleado_id}`);
  return { ok: true };
}

export async function quitarHorarioAction(formData: FormData) {
  const guard = await assertAdmin();
  if (!guard.ok) return { error: guard.error };

  const horarioId = String(formData.get("horario_id") ?? "");
  const empleadoId = String(formData.get("empleado_id") ?? "");
  if (!horarioId) return { error: "Horario inválido." };

  const supabase = createClient();
  const { error } = await supabase.from("horarios_empleado").delete().eq("id", horarioId);
  if (error) return { error: error.message };

  revalidatePath(`/panel-admin/empleados/${empleadoId}`);
  return { ok: true };
}

export async function toggleServicioAction(formData: FormData) {
  const guard = await assertAdmin();
  if (!guard.ok) return { error: guard.error };

  const empleadoId = String(formData.get("empleado_id") ?? "");
  const servicioId = String(formData.get("servicio_id") ?? "");
  const activo = formData.get("activo") === "1";

  const supabase = createClient();
  if (activo) {
    const { error } = await supabase
      .from("servicios_empleado")
      .insert({ empleado_id: empleadoId, servicio_id: servicioId });
    if (error && !error.message.includes("duplicate")) return { error: error.message };
  } else {
    const { error } = await supabase
      .from("servicios_empleado")
      .delete()
      .eq("empleado_id", empleadoId)
      .eq("servicio_id", servicioId);
    if (error) return { error: error.message };
  }
  revalidatePath(`/panel-admin/empleados/${empleadoId}`);
  return { ok: true };
}

export async function actualizarEmpleadoAction(formData: FormData) {
  const guard = await assertAdmin();
  if (!guard.ok) return { error: guard.error };

  const id = String(formData.get("id") ?? "");
  const cargo = String(formData.get("cargo") ?? "");
  const especialidad = String(formData.get("especialidad") ?? "");
  const sede_id = String(formData.get("sede_id") ?? "");
  const estado = String(formData.get("estado") ?? "activo");

  const supabase = createClient();
  const { error } = await supabase
    .from("empleados")
    .update({
      cargo,
      especialidad: especialidad || null,
      sede_id: sede_id || null,
      estado
    })
    .eq("id", id);
  if (error) return { error: error.message };

  revalidatePath(`/panel-admin/empleados/${id}`);
  revalidatePath(`/panel-admin/empleados`);
  return { ok: true };
}

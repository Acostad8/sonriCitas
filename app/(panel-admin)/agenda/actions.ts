"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const citaSchema = z.object({
  paciente_id: z.string().uuid(),
  empleado_id: z.string().uuid(),
  servicio_id: z.string().uuid(),
  sillon_id: z.string().uuid().optional().or(z.literal("")),
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  hora_inicio: z.string().regex(/^\d{2}:\d{2}$/),
  hora_fin: z.string().regex(/^\d{2}:\d{2}$/),
  notas: z.string().optional().or(z.literal(""))
});

async function assertStaff() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false as const, error: "No autenticado." };
  const { data: profile } = await supabase.from("profiles").select("rol").eq("id", user.id).single();
  const staff = ["admin", "recepcion", "odontologo", "auxiliar"];
  if (!profile || !staff.includes(profile.rol)) return { ok: false as const, error: "Sin permisos." };
  return { ok: true as const, supabase, userId: user.id };
}

export async function crearCitaAction(formData: FormData) {
  const guard = await assertStaff();
  if (!guard.ok) return { error: guard.error };

  const parsed = citaSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: "Datos inválidos: " + parsed.error.issues.map((i) => i.message).join(", ") };
  }
  const d = parsed.data;

  const { error } = await guard.supabase.from("citas").insert({
    paciente_id: d.paciente_id,
    empleado_id: d.empleado_id,
    servicio_id: d.servicio_id,
    sillon_id: d.sillon_id || null,
    fecha: d.fecha,
    hora_inicio: d.hora_inicio + ":00",
    hora_fin: d.hora_fin + ":00",
    origen: "recepcion",
    notas: d.notas || null,
    created_by: guard.userId
  });

  if (error) {
    if (error.message.includes("no_overlap_empleado")) {
      return { error: "El empleado ya tiene una cita en ese horario." };
    }
    if (error.message.includes("no_overlap_sillon")) {
      return { error: "El sillón ya está ocupado en ese horario." };
    }
    if (error.message.includes("no_overlap_paciente")) {
      return { error: "El paciente ya tiene otra cita en ese horario." };
    }
    return { error: error.message };
  }

  revalidatePath("/panel-admin/agenda");
  revalidatePath("/portal-paciente/mis-citas");
  return { ok: true };
}

export async function cancelarCitaAction(citaId: string) {
  const guard = await assertStaff();
  if (!guard.ok) return { error: guard.error };

  const { error } = await guard.supabase
    .from("citas")
    .update({ estado: "Cancelada" })
    .eq("id", citaId);

  if (error) return { error: error.message };

  revalidatePath("/panel-admin/agenda");
  revalidatePath("/portal-paciente/mis-citas");
  return { ok: true };
}

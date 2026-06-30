"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function obtenerSlotsAction(input: {
  servicioId: string;
  empleadoId: string;
  fecha: string;
}) {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("slots_disponibles", {
    p_empleado_id: input.empleadoId,
    p_servicio_id: input.servicioId,
    p_fecha: input.fecha
  });
  if (error) return { slots: [], error: error.message };
  return { slots: data ?? [] };
}

export async function reservarAction(input: {
  servicioId: string;
  empleadoId: string;
  fecha: string;
  horaInicio: string; // HH:MM:SS
  horaFin: string; // HH:MM:SS
}) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado." };

  const { data: paciente } = await supabase
    .from("pacientes")
    .select("id")
    .eq("profile_id", user.id)
    .maybeSingle();

  if (!paciente) return { error: "Tu cuenta no tiene perfil de paciente." };

  // Re-validar slot — el RPC también lo hace.
  const { data: slots } = await supabase.rpc("slots_disponibles", {
    p_empleado_id: input.empleadoId,
    p_servicio_id: input.servicioId,
    p_fecha: input.fecha
  });
  const ok = (slots ?? []).some(
    (s: any) => s.hora_inicio === input.horaInicio && s.hora_fin === input.horaFin
  );
  if (!ok) return { error: "El slot ya no está disponible. Refresca la página." };

  const { error } = await supabase.from("citas").insert({
    paciente_id: paciente.id,
    empleado_id: input.empleadoId,
    servicio_id: input.servicioId,
    fecha: input.fecha,
    hora_inicio: input.horaInicio,
    hora_fin: input.horaFin,
    origen: "web",
    created_by: user.id
  });

  if (error) {
    if (error.message.includes("no_overlap_empleado") || error.message.includes("no_overlap_sillon")) {
      return { error: "El horario fue tomado por otro paciente. Elige otro." };
    }
    if (error.message.includes("no_overlap_paciente")) {
      return { error: "Ya tienes otra cita en ese mismo horario." };
    }
    return { error: error.message };
  }

  revalidatePath("/portal-paciente/mis-citas");
  revalidatePath("/panel-admin/agenda");
  return { ok: true };
}

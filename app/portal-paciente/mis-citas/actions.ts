"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

const HORAS_MINIMAS_CANCELACION = 6;

export async function cancelarMiCitaAction(citaId: string) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "No autenticado." };

  // Validar propiedad y antelación
  const { data: cita } = await supabase
    .from("citas")
    .select("id, fecha, hora_inicio, estado, paciente:pacientes!inner(profile_id)")
    .eq("id", citaId)
    .single();

  if (!cita) return { error: "Cita no encontrada." };
  if ((cita.paciente as any).profile_id !== user.id) return { error: "No puedes cancelar esta cita." };
  if (cita.estado === "Cancelada" || cita.estado === "Atendida") {
    return { error: "La cita no se puede cancelar en su estado actual." };
  }

  const inicio = new Date(`${cita.fecha}T${cita.hora_inicio}`);
  const horasRestantes = (inicio.getTime() - Date.now()) / (1000 * 60 * 60);
  if (horasRestantes < HORAS_MINIMAS_CANCELACION) {
    return {
      error: `Las cancelaciones requieren al menos ${HORAS_MINIMAS_CANCELACION} horas de antelación. Contacta a recepción.`
    };
  }

  const { error } = await supabase
    .from("citas")
    .update({ estado: "Cancelada" })
    .eq("id", citaId);

  if (error) return { error: error.message };

  revalidatePath("/portal-paciente/mis-citas");
  return { ok: true };
}

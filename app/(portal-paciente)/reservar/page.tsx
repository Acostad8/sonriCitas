import { createClient } from "@/lib/supabase/server";
import { ReservaWizard } from "./reserva-wizard";

export const dynamic = "force-dynamic";

export default async function ReservarPage() {
  const supabase = createClient();
  const { data: servicios } = await supabase
    .from("servicios")
    .select("id, nombre, descripcion, duracion_min, precio_base")
    .eq("activo", true)
    .order("nombre");

  const { data: empleadosServicio } = await supabase
    .from("servicios_empleado")
    .select("servicio_id, empleado:empleados!inner(id, profile:profiles!inner(nombre))");

  const mapa: Record<string, { id: string; nombre: string }[]> = {};
  for (const row of empleadosServicio ?? []) {
    const empleado: any = (row as any).empleado;
    if (!empleado) continue;
    const sid = (row as any).servicio_id;
    if (!mapa[sid]) mapa[sid] = [];
    mapa[sid].push({ id: empleado.id, nombre: empleado.profile?.nombre });
  }

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">Reservar cita</h1>
        <p className="text-sm text-slate-600">
          Elige el servicio, profesional, fecha y horario disponible.
        </p>
      </header>

      <ReservaWizard servicios={servicios ?? []} empleadosPorServicio={mapa} />
    </div>
  );
}

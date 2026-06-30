import { createClient } from "@/lib/supabase/server";
import { CrearCitaForm } from "./crear-form";
import { CancelarBtn } from "./cancelar-btn";

export const dynamic = "force-dynamic";

export default async function AgendaPage({
  searchParams
}: {
  searchParams: { fecha?: string; empleado?: string };
}) {
  const fecha = searchParams.fecha ?? new Date().toISOString().slice(0, 10);
  const empleadoId = searchParams.empleado ?? "";

  const supabase = createClient();

  const [{ data: empleados }, { data: servicios }, { data: pacientes }, { data: sillones }, { data: citas }] =
    await Promise.all([
      supabase
        .from("empleados")
        .select("id, profile:profiles!inner(nombre)")
        .eq("estado", "activo")
        .order("id"),
      supabase.from("servicios").select("id, nombre, duracion_min").eq("activo", true).order("nombre"),
      supabase
        .from("pacientes")
        .select("id, documento, profile:profiles!inner(nombre)")
        .order("id")
        .limit(500),
      supabase.from("sillones").select("id, nombre").eq("estado", "activo").order("nombre"),
      supabase
        .from("citas")
        .select(
          "id, fecha, hora_inicio, hora_fin, estado, notas, " +
            "paciente:pacientes!inner(profile:profiles!inner(nombre)), " +
            "empleado:empleados!inner(profile:profiles!inner(nombre)), " +
            "servicio:servicios(nombre)"
        )
        .eq("fecha", fecha)
        .order("hora_inicio")
    ]);

  const citasFiltradas = empleadoId
    ? (citas ?? []).filter((c: any) => c.empleado?.id === empleadoId)
    : citas ?? [];

  return (
    <div className="flex flex-col gap-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Agenda</h1>
          <p className="text-sm text-slate-600">Crea y consulta las citas del día.</p>
        </div>

        <form className="flex items-end gap-3" method="get">
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-slate-700">Fecha</span>
            <input
              type="date"
              name="fecha"
              defaultValue={fecha}
              className="rounded-md border border-slate-300 px-3 py-2"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-slate-700">Empleado</span>
            <select name="empleado" defaultValue={empleadoId} className="rounded-md border border-slate-300 px-3 py-2">
              <option value="">Todos</option>
              {(empleados ?? []).map((e: any) => (
                <option key={e.id} value={e.id}>
                  {e.profile?.nombre}
                </option>
              ))}
            </select>
          </label>
          <button className="rounded-md bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-900">
            Ver
          </button>
        </form>
      </header>

      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Nueva cita</h2>
        <p className="mt-1 text-sm text-slate-600">
          El sistema rechaza traslapes a nivel de base de datos (constraint <code>no_overlap_empleado</code>).
        </p>
        <CrearCitaForm
          fechaInicial={fecha}
          empleados={(empleados ?? []) as any}
          servicios={(servicios ?? []) as any}
          pacientes={(pacientes ?? []) as any}
          sillones={(sillones ?? []) as any}
        />
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-slate-900">
          Citas del {fecha} ({citasFiltradas.length})
        </h2>
        {citasFiltradas.length === 0 ? (
          <p className="rounded-md border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
            Sin citas registradas.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-2">Hora</th>
                  <th className="px-4 py-2">Paciente</th>
                  <th className="px-4 py-2">Empleado</th>
                  <th className="px-4 py-2">Servicio</th>
                  <th className="px-4 py-2">Estado</th>
                  <th className="px-4 py-2">Notas</th>
                  <th className="px-4 py-2"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {citasFiltradas.map((c: any) => (
                  <tr key={c.id}>
                    <td className="px-4 py-2 font-medium">
                      {c.hora_inicio.slice(0, 5)} – {c.hora_fin.slice(0, 5)}
                    </td>
                    <td className="px-4 py-2">{c.paciente?.profile?.nombre}</td>
                    <td className="px-4 py-2">{c.empleado?.profile?.nombre}</td>
                    <td className="px-4 py-2">{c.servicio?.nombre}</td>
                    <td className="px-4 py-2">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs">{c.estado}</span>
                    </td>
                    <td className="px-4 py-2 text-slate-600">{c.notas ?? "-"}</td>
                    <td className="px-4 py-2">
                      {c.estado !== "Cancelada" && c.estado !== "NoAsistio" ? (
                        <CancelarBtn citaId={c.id} />
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

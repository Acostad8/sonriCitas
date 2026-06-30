import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { NuevoEmpleadoForm } from "./nuevo-form";

export const dynamic = "force-dynamic";

export default async function EmpleadosPage() {
  const supabase = createClient();

  const [{ data: empleados }, { data: sedes }] = await Promise.all([
    supabase
      .from("empleados")
      .select("id, cargo, especialidad, estado, sede_id, profile:profiles!inner(nombre, rol, telefono), sede:sedes(nombre)")
      .order("estado", { ascending: true }),
    supabase.from("sedes").select("id, nombre").eq("activo", true).order("nombre")
  ]);

  return (
    <div className="flex flex-col gap-8">
      <section className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Empleados</h1>
          <p className="text-sm text-slate-600">
            Gestión de odontólogos, auxiliares, recepción y administración.
          </p>
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Crear empleado</h2>
        <p className="mt-1 text-sm text-slate-600">
          Crea cuenta + perfil + ficha de empleado. Requiere SUPABASE_SERVICE_ROLE_KEY en el servidor.
        </p>
        <NuevoEmpleadoForm sedes={sedes ?? []} />
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-slate-900">
          Plantel actual ({empleados?.length ?? 0})
        </h2>
        {empleados && empleados.length > 0 ? (
          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-2">Nombre</th>
                  <th className="px-4 py-2">Cargo</th>
                  <th className="px-4 py-2">Especialidad</th>
                  <th className="px-4 py-2">Sede</th>
                  <th className="px-4 py-2">Estado</th>
                  <th className="px-4 py-2">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {empleados.map((e: any) => (
                  <tr key={e.id}>
                    <td className="px-4 py-2 font-medium text-slate-900">{e.profile?.nombre}</td>
                    <td className="px-4 py-2">{e.cargo}</td>
                    <td className="px-4 py-2">{e.especialidad ?? "-"}</td>
                    <td className="px-4 py-2">{e.sede?.nombre ?? "-"}</td>
                    <td className="px-4 py-2">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs">
                        {e.estado}
                      </span>
                    </td>
                    <td className="px-4 py-2">
                      <Link
                        href={`/panel-admin/empleados/${e.id}`}
                        className="text-brand hover:underline"
                      >
                        Editar
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="rounded-md border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
            Aún no hay empleados registrados.
          </p>
        )}
      </section>
    </div>
  );
}

import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import {
  actualizarEmpleadoAction,
  agregarHorarioAction,
  quitarHorarioAction,
  toggleServicioAction
} from "../actions";

export const dynamic = "force-dynamic";

const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

export default async function EmpleadoDetallePage({
  params
}: {
  params: { id: string };
}) {
  const supabase = createClient();

  const [{ data: empleado }, { data: sedes }, { data: servicios }, { data: horarios }, { data: asignados }] =
    await Promise.all([
      supabase
        .from("empleados")
        .select("id, cargo, especialidad, sede_id, estado, profile:profiles!inner(nombre, telefono, rol)")
        .eq("id", params.id)
        .single(),
      supabase.from("sedes").select("id, nombre").eq("activo", true).order("nombre"),
      supabase.from("servicios").select("id, nombre, duracion_min").eq("activo", true).order("nombre"),
      supabase
        .from("horarios_empleado")
        .select("id, dia_semana, hora_inicio, hora_fin")
        .eq("empleado_id", params.id)
        .order("dia_semana"),
      supabase
        .from("servicios_empleado")
        .select("servicio_id")
        .eq("empleado_id", params.id)
    ]);

  if (!empleado) notFound();

  const asignadosSet = new Set((asignados ?? []).map((r) => r.servicio_id));

  return (
    <div className="flex flex-col gap-8">
      <header className="flex items-center justify-between">
        <div>
          <Link href="/panel-admin/empleados" className="text-sm text-brand hover:underline">
            ← Volver a empleados
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            {(empleado.profile as any)?.nombre}
          </h1>
          <p className="text-sm text-slate-600">
            {(empleado.profile as any)?.rol} · {empleado.cargo}
          </p>
        </div>
      </header>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-card">
        <h2 className="text-lg font-semibold text-slate-900">Datos básicos</h2>
        <form action={actualizarEmpleadoAction} className="mt-4 grid gap-4 sm:grid-cols-2">
          <input type="hidden" name="id" value={empleado.id} />
          <Input name="cargo" label="Cargo" defaultValue={empleado.cargo} />
          <Input name="especialidad" label="Especialidad" defaultValue={empleado.especialidad ?? ""} />
          <Select name="sede_id" label="Sede" defaultValue={empleado.sede_id ?? ""}>
            <option value="">— Sin sede —</option>
            {sedes?.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nombre}
              </option>
            ))}
          </Select>
          <Select name="estado" label="Estado" defaultValue={empleado.estado}>
            <option value="activo">Activo</option>
            <option value="vacaciones">Vacaciones</option>
            <option value="licencia">Licencia</option>
            <option value="retirado">Retirado</option>
          </Select>
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="rounded-md bg-brand px-4 py-2 font-medium text-white shadow hover:bg-brand-dark"
            >
              Guardar cambios
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-card">
        <h2 className="text-lg font-semibold text-slate-900">Horario semanal</h2>

        <form action={agregarHorarioAction} className="mt-4 flex flex-wrap items-end gap-3">
          <input type="hidden" name="empleado_id" value={empleado.id} />
          <Select name="dia_semana" label="Día">
            {DIAS.map((d, i) => (
              <option key={i} value={i}>
                {d}
              </option>
            ))}
          </Select>
          <Input type="time" name="hora_inicio" label="Inicio" required defaultValue="08:00" />
          <Input type="time" name="hora_fin" label="Fin" required defaultValue="12:00" />
          <button
            type="submit"
            className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
          >
            Añadir bloque
          </button>
        </form>

        <ul className="mt-4 divide-y divide-slate-100 rounded-md border border-slate-200">
          {(horarios ?? []).length === 0 ? (
            <li className="px-4 py-3 text-sm text-slate-500">Sin horario configurado.</li>
          ) : (
            horarios!.map((h) => (
              <li key={h.id} className="flex items-center justify-between px-4 py-2 text-sm">
                <span>
                  <span className="font-medium text-slate-900">{DIAS[h.dia_semana]}</span> ·{" "}
                  {h.hora_inicio.slice(0, 5)} – {h.hora_fin.slice(0, 5)}
                </span>
                <form action={quitarHorarioAction}>
                  <input type="hidden" name="horario_id" value={h.id} />
                  <input type="hidden" name="empleado_id" value={empleado.id} />
                  <button className="text-rose-600 hover:underline">Quitar</button>
                </form>
              </li>
            ))
          )}
        </ul>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-card">
        <h2 className="text-lg font-semibold text-slate-900">Servicios que atiende</h2>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {(servicios ?? []).map((s) => {
            const activo = asignadosSet.has(s.id);
            return (
              <form
                key={s.id}
                action={toggleServicioAction}
                className="flex items-center justify-between rounded-md border border-slate-200 px-3 py-2 text-sm"
              >
                <span>
                  {s.nombre} <span className="text-slate-500">({s.duracion_min}m)</span>
                </span>
                <input type="hidden" name="empleado_id" value={empleado.id} />
                <input type="hidden" name="servicio_id" value={s.id} />
                <input type="hidden" name="activo" value={activo ? "0" : "1"} />
                <button
                  className={`rounded-md px-3 py-1 text-xs ${
                    activo
                      ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {activo ? "Asignado · quitar" : "Asignar"}
                </button>
              </form>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function Input(
  props: React.InputHTMLAttributes<HTMLInputElement> & { label: string }
) {
  const { label, ...rest } = props;
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="font-medium text-slate-700">{label}</span>
      <input
        {...rest}
        className="rounded-md border border-slate-300 px-3 py-2 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
      />
    </label>
  );
}

function Select(props: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string }) {
  const { label, children, ...rest } = props;
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="font-medium text-slate-700">{label}</span>
      <select
        {...rest}
        className="rounded-md border border-slate-300 px-3 py-2 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
      >
        {children}
      </select>
    </label>
  );
}

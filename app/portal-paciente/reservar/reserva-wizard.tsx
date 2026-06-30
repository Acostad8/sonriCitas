"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { obtenerSlotsAction, reservarAction } from "./actions";

type Servicio = { id: string; nombre: string; descripcion: string | null; duracion_min: number; precio_base: number };

export function ReservaWizard({
  servicios,
  empleadosPorServicio
}: {
  servicios: Servicio[];
  empleadosPorServicio: Record<string, { id: string; nombre: string }[]>;
}) {
  const router = useRouter();
  const [servicioId, setServicioId] = useState(servicios[0]?.id ?? "");
  const [empleadoId, setEmpleadoId] = useState("");
  const [fecha, setFecha] = useState(new Date().toISOString().slice(0, 10));
  const [slots, setSlots] = useState<{ hora_inicio: string; hora_fin: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const empleados = empleadosPorServicio[servicioId] ?? [];

  useEffect(() => {
    if (empleados.length > 0 && !empleados.find((e) => e.id === empleadoId)) {
      setEmpleadoId(empleados[0].id);
    } else if (empleados.length === 0) {
      setEmpleadoId("");
    }
  }, [servicioId, empleados, empleadoId]);

  useEffect(() => {
    if (!servicioId || !empleadoId || !fecha) {
      setSlots([]);
      return;
    }
    setLoading(true);
    obtenerSlotsAction({ servicioId, empleadoId, fecha })
      .then((res) => setSlots(res.slots ?? []))
      .finally(() => setLoading(false));
  }, [servicioId, empleadoId, fecha]);

  function reservar(slot: { hora_inicio: string; hora_fin: string }) {
    setMsg(null);
    start(async () => {
      const res = await reservarAction({
        servicioId,
        empleadoId,
        fecha,
        horaInicio: slot.hora_inicio,
        horaFin: slot.hora_fin
      });
      if (res?.error) {
        setMsg({ type: "err", text: res.error });
      } else {
        setMsg({ type: "ok", text: "Cita reservada. Te redirigimos a Mis citas..." });
        setTimeout(() => router.push("/portal-paciente/mis-citas"), 800);
      }
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="grid gap-4 rounded-lg border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-3">
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-slate-700">Servicio</span>
          <select
            value={servicioId}
            onChange={(e) => setServicioId(e.target.value)}
            className="rounded-md border border-slate-300 px-3 py-2"
          >
            {servicios.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nombre} ({s.duracion_min}m) · ${s.precio_base.toLocaleString("es-CO")}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-slate-700">Profesional</span>
          <select
            value={empleadoId}
            onChange={(e) => setEmpleadoId(e.target.value)}
            className="rounded-md border border-slate-300 px-3 py-2"
            disabled={empleados.length === 0}
          >
            {empleados.length === 0 ? (
              <option value="">— Sin profesionales —</option>
            ) : (
              empleados.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nombre}
                </option>
              ))
            )}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-slate-700">Fecha</span>
          <input
            type="date"
            value={fecha}
            min={new Date().toISOString().slice(0, 10)}
            onChange={(e) => setFecha(e.target.value)}
            className="rounded-md border border-slate-300 px-3 py-2"
          />
        </label>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Slots disponibles</h2>
        {msg ? (
          <p
            className={`mt-2 rounded-md px-3 py-2 text-sm ${
              msg.type === "ok" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
            }`}
          >
            {msg.text}
          </p>
        ) : null}
        <div className="mt-4">
          {loading ? (
            <p className="text-sm text-slate-500">Buscando disponibilidad…</p>
          ) : empleados.length === 0 ? (
            <p className="text-sm text-slate-500">
              Ningún profesional atiende este servicio aún. Avisa a recepción.
            </p>
          ) : slots.length === 0 ? (
            <p className="text-sm text-slate-500">
              Sin slots disponibles este día. Prueba otra fecha.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-6">
              {slots.map((s) => (
                <button
                  key={s.hora_inicio}
                  disabled={pending}
                  onClick={() => reservar(s)}
                  className="rounded-md border border-brand px-3 py-2 text-sm font-medium text-brand hover:bg-brand hover:text-white disabled:opacity-50"
                >
                  {s.hora_inicio.slice(0, 5)}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

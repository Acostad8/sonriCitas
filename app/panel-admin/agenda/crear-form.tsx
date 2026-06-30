"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { addMinutesToTime } from "@/lib/utils";
import { crearCitaAction } from "./actions";

type Empleado = { id: string; profile: { nombre: string } };
type Servicio = { id: string; nombre: string; duracion_min: number };
type Paciente = { id: string; documento: string | null; profile: { nombre: string } };
type Sillon = { id: string; nombre: string };

export function CrearCitaForm({
  fechaInicial,
  empleados,
  servicios,
  pacientes,
  sillones
}: {
  fechaInicial: string;
  empleados: Empleado[];
  servicios: Servicio[];
  pacientes: Paciente[];
  sillones: Sillon[];
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [servicioId, setServicioId] = useState(servicios[0]?.id ?? "");
  const [horaInicio, setHoraInicio] = useState("08:00");

  const duracion = useMemo(
    () => servicios.find((s) => s.id === servicioId)?.duracion_min ?? 30,
    [servicios, servicioId]
  );
  const horaFin = useMemo(() => addMinutesToTime(horaInicio + ":00", duracion).slice(0, 5), [horaInicio, duracion]);

  async function onSubmit(formData: FormData) {
    setMsg(null);
    start(async () => {
      const res = await crearCitaAction(formData);
      if (res?.error) {
        setMsg({ type: "err", text: res.error });
      } else {
        setMsg({ type: "ok", text: "Cita creada." });
        router.refresh();
      }
    });
  }

  return (
    <form action={onSubmit} className="mt-4 grid gap-4 sm:grid-cols-3">
      <Select name="paciente_id" label="Paciente" required>
        {pacientes.length === 0 ? <option value="">— Sin pacientes —</option> : null}
        {pacientes.map((p) => (
          <option key={p.id} value={p.id}>
            {p.profile.nombre}
            {p.documento ? ` · ${p.documento}` : ""}
          </option>
        ))}
      </Select>

      <Select name="empleado_id" label="Empleado" required>
        {empleados.map((e) => (
          <option key={e.id} value={e.id}>
            {e.profile.nombre}
          </option>
        ))}
      </Select>

      <Select
        name="servicio_id"
        label="Servicio"
        required
        value={servicioId}
        onChange={(e) => setServicioId(e.target.value)}
      >
        {servicios.map((s) => (
          <option key={s.id} value={s.id}>
            {s.nombre} ({s.duracion_min}m)
          </option>
        ))}
      </Select>

      <Select name="sillon_id" label="Sillón (opcional)">
        <option value="">— Sin sillón —</option>
        {sillones.map((s) => (
          <option key={s.id} value={s.id}>
            {s.nombre}
          </option>
        ))}
      </Select>

      <Input type="date" name="fecha" label="Fecha" required defaultValue={fechaInicial} />

      <Input
        type="time"
        name="hora_inicio"
        label="Hora inicio"
        required
        value={horaInicio}
        onChange={(e) => setHoraInicio(e.target.value)}
      />

      <Input type="time" name="hora_fin" label="Hora fin (calculada)" value={horaFin} readOnly required />

      <Input name="notas" label="Notas" />

      <div className="sm:col-span-3">
        {msg ? (
          <p
            className={`mb-2 rounded-md px-3 py-2 text-sm ${
              msg.type === "ok" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
            }`}
          >
            {msg.text}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-brand px-4 py-2 font-medium text-white shadow hover:bg-brand-dark disabled:opacity-60"
        >
          {pending ? "Creando..." : "Crear cita"}
        </button>
      </div>
    </form>
  );
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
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

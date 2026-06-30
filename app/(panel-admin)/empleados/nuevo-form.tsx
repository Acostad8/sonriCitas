"use client";

import { useTransition, useState } from "react";
import { useRouter } from "next/navigation";
import { crearEmpleadoAction } from "./actions";

export function NuevoEmpleadoForm({
  sedes
}: {
  sedes: { id: string; nombre: string }[];
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function onSubmit(formData: FormData) {
    setMsg(null);
    start(async () => {
      const res = await crearEmpleadoAction(formData);
      if (res?.error) {
        setMsg({ type: "err", text: res.error });
      } else if (res?.empleadoId) {
        setMsg({ type: "ok", text: "Empleado creado." });
        router.refresh();
      }
    });
  }

  return (
    <form action={onSubmit} className="mt-4 grid gap-4 sm:grid-cols-2">
      <Input name="nombre" label="Nombre completo" required />
      <Input name="email" type="email" label="Correo" required />
      <Input name="password" type="password" label="Contraseña inicial" required minLength={8} />
      <Input name="telefono" label="Teléfono" />
      <Select
        name="rol"
        label="Rol"
        options={[
          { v: "odontologo", l: "Odontólogo" },
          { v: "auxiliar", l: "Auxiliar" },
          { v: "recepcion", l: "Recepción" },
          { v: "admin", l: "Admin" }
        ]}
      />
      <Input name="cargo" label="Cargo" required defaultValue="Odontólogo general" />
      <Input name="especialidad" label="Especialidad" />
      <Input name="tarjeta_profesional" label="Tarjeta profesional" />
      <Select
        name="sede_id"
        label="Sede"
        options={[{ v: "", l: "— Sin sede —" }, ...sedes.map((s) => ({ v: s.id, l: s.nombre }))]}
      />

      <div className="sm:col-span-2">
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
          {pending ? "Creando..." : "Crear empleado"}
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

function Select({
  name,
  label,
  options
}: {
  name: string;
  label: string;
  options: { v: string; l: string }[];
}) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="font-medium text-slate-700">{label}</span>
      <select
        name={name}
        className="rounded-md border border-slate-300 px-3 py-2 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
      >
        {options.map((o) => (
          <option key={o.v} value={o.v}>
            {o.l}
          </option>
        ))}
      </select>
    </label>
  );
}

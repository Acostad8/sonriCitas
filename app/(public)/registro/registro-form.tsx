"use client";

import Link from "next/link";
import { useTransition, useState } from "react";
import { useRouter } from "next/navigation";
import { registroAction } from "./actions";

export function RegistroForm({ error }: { error?: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [info, setInfo] = useState<string | null>(null);

  async function onSubmit(formData: FormData) {
    start(async () => {
      const res = await registroAction(formData);
      if (res?.error) {
        const url = new URL(window.location.href);
        url.searchParams.set("error", res.error);
        router.replace(url.pathname + url.search);
      } else if (res?.message) {
        setInfo(res.message);
      } else if (res?.redirectTo) {
        router.replace(res.redirectTo);
      }
    });
  }

  return (
    <form action={onSubmit} className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium text-slate-700">Nombre completo</span>
        <input
          name="nombre"
          required
          className="rounded-md border border-slate-300 px-3 py-2 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium text-slate-700">Correo electrónico</span>
        <input
          type="email"
          name="email"
          required
          autoComplete="email"
          className="rounded-md border border-slate-300 px-3 py-2 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium text-slate-700">Teléfono</span>
        <input
          type="tel"
          name="telefono"
          placeholder="+57 ..."
          className="rounded-md border border-slate-300 px-3 py-2 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium text-slate-700">Contraseña</span>
        <input
          type="password"
          name="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="rounded-md border border-slate-300 px-3 py-2 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
        />
      </label>

      {error ? (
        <p className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {decodeURIComponent(error)}
        </p>
      ) : null}
      {info ? (
        <p className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{info}</p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-brand px-4 py-2 font-medium text-white shadow hover:bg-brand-dark disabled:opacity-60"
      >
        {pending ? "Creando..." : "Crear cuenta"}
      </button>

      <p className="text-center text-sm text-slate-600">
        ¿Ya tienes cuenta?{" "}
        <Link href="/login" className="font-medium text-brand hover:underline">
          Ingresar
        </Link>
      </p>
    </form>
  );
}

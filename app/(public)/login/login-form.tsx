"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { loginAction } from "./actions";

export function LoginForm({
  redirectTo,
  error
}: {
  redirectTo?: string;
  error?: string;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();

  async function onSubmit(formData: FormData) {
    start(async () => {
      const res = await loginAction(formData);
      if (res?.error) {
        const url = new URL(window.location.href);
        url.searchParams.set("error", res.error);
        router.replace(url.pathname + url.search);
      } else if (res?.redirectTo) {
        router.replace(res.redirectTo);
      }
    });
  }

  return (
    <form action={onSubmit} className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
      <input type="hidden" name="redirect" value={redirectTo ?? ""} />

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
        <span className="font-medium text-slate-700">Contraseña</span>
        <input
          type="password"
          name="password"
          required
          minLength={8}
          autoComplete="current-password"
          className="rounded-md border border-slate-300 px-3 py-2 focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
        />
      </label>

      {error ? (
        <p className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {decodeURIComponent(error)}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-brand px-4 py-2 font-medium text-white shadow hover:bg-brand-dark disabled:opacity-60"
      >
        {pending ? "Ingresando..." : "Ingresar"}
      </button>

      <p className="text-center text-sm text-slate-600">
        ¿Sin cuenta?{" "}
        <Link href="/registro" className="font-medium text-brand hover:underline">
          Crear cuenta
        </Link>
      </p>
    </form>
  );
}

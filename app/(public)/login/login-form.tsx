"use client";

import { useTransition, useState, useEffect, useId } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { loginAction } from "./actions";
import { Mail, Lock, Eye, EyeOff, Loader2, AlertCircle, Check } from "lucide-react";

export function LoginForm({
  redirectTo,
  error: initialError
}: {
  redirectTo?: string;
  error?: string;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [remember, setRemember] = useState(false);
  const emailId = useId();
  const passwordId = useId();
  const errorId = useId();

  useEffect(() => {
    if (initialError) {
      setError(decodeURIComponent(initialError));
    }
  }, [initialError]);

  async function onSubmit(formData: FormData) {
    if (pending) return;
    setError(null);
    start(async () => {
      const res = await loginAction(formData);
      if (res?.error) {
        setError(res.error);
      } else if (res?.redirectTo) {
        router.replace(res.redirectTo);
      }
    });
  }

  return (
    <form
      action={onSubmit}
      className="rounded-xl border border-slate-200 bg-white p-8 shadow-lg shadow-slate-200/50"
    >
      <input type="hidden" name="redirect" value={redirectTo ?? ""} />

      <div className="mb-6">
        <h2 className="text-xl font-semibold text-slate-900">Bienvenido de nuevo</h2>
        <p className="mt-1 text-sm text-slate-500">
          Ingresa tus credenciales para acceder al sistema.
        </p>
      </div>

      <div className="space-y-5">
        <div>
          <label
            htmlFor={emailId}
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Correo electrónico
          </label>
          <div className="group relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 group-focus-within:text-brand-600 transition-colors">
              <Mail size={18} aria-hidden />
            </div>
            <input
              id={emailId}
              type="email"
              name="email"
              required
              autoComplete="email"
              placeholder="tu@correo.com"
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-900 placeholder-slate-400 transition-all focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
            />
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor={passwordId}
              className="block text-sm font-medium text-slate-700"
            >
              Contraseña
            </label>
            <Link
              href="#"
              className="text-xs font-medium text-brand-600 hover:text-brand-700 hover:underline transition-colors"
              tabIndex={-1}
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </div>
          <div className="group relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 group-focus-within:text-brand-600 transition-colors">
              <Lock size={18} aria-hidden />
            </div>
            <input
              id={passwordId}
              type={showPassword ? "text" : "password"}
              name="password"
              required
              minLength={8}
              autoComplete="current-password"
              placeholder="••••••••"
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder-slate-400 transition-all focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 transition-colors"
              tabIndex={-1}
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 select-none">
          <button
            type="button"
            role="checkbox"
            aria-checked={remember}
            onClick={() => setRemember(!remember)}
            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition-all ${
              remember
                ? "border-brand-600 bg-brand-600 text-white"
                : "border-slate-300 bg-white hover:border-slate-400"
            }`}
          >
            {remember ? <Check size={14} strokeWidth={3} aria-hidden /> : null}
          </button>
          <input
            type="checkbox"
            name="remember"
            checked={remember}
            onChange={() => setRemember(!remember)}
            className="sr-only"
          />
          <span className="text-sm text-slate-600">Recordar sesión</span>
        </label>
      </div>

      {error ? (
        <div
          role="alert"
          id={errorId}
          className="mt-5 flex items-start gap-2.5 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0 text-rose-500" aria-hidden />
          <span>{error}</span>
        </div>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-brand-600 to-brand-700 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-brand-200/50 transition-all hover:from-brand-700 hover:to-brand-800 hover:shadow-lg hover:shadow-brand-300/40 focus:outline-none focus:ring-2 focus:ring-brand-600/40 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 active:scale-[0.98]"
      >
        {pending ? (
          <>
            <Loader2 size={18} className="animate-spin" aria-hidden />
            Ingresando...
          </>
        ) : (
          "Ingresar"
        )}
      </button>

      <p className="mt-6 text-center text-sm text-slate-500">
        ¿No tienes cuenta?{" "}
        <Link
          href="/registro"
          className="font-semibold text-brand-600 hover:text-brand-700 hover:underline transition-colors"
        >
          Crear cuenta
        </Link>
      </p>
    </form>
  );
}

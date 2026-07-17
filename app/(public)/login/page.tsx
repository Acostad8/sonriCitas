import { LoginForm } from "./login-form";
import { Smile } from "lucide-react";

export default function LoginPage({
  searchParams
}: {
  searchParams: { redirect?: string; error?: string };
}) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-gradient-to-br from-brand-50 via-white to-brand-100 px-4 py-12">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
        <div className="absolute -left-40 -top-40 h-80 w-80 rounded-full bg-brand-200/30 blur-3xl" />
        <div className="absolute -bottom-40 -right-40 h-80 w-80 rounded-full bg-brand-100/40 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 shadow-lg shadow-brand-200/50 ring-1 ring-white/10">
            <Smile size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">SonriCitas</h1>
          <p className="mt-1 text-sm text-slate-500">Sistema de Citas Odontológicas</p>
        </div>

        <LoginForm redirectTo={searchParams.redirect} error={searchParams.error} />

        <p className="mt-8 text-center text-xs text-slate-400">
          &copy; {new Date().getFullYear()} SonriCitas. Todos los derechos reservados.
        </p>
      </div>
    </div>
  );
}

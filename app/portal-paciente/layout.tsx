import Link from "next/link";
import { redirect } from "next/navigation";
import { Smile, CalendarPlus, CalendarDays, LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?redirect=/portal-paciente/mis-citas");

  const { data: profile } = await supabase
    .from("profiles")
    .select("nombre, rol")
    .eq("id", user.id)
    .single();

  if (!profile) redirect("/login");

  return (
    <div className="flex min-h-dvh flex-col bg-slate-50">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 lg:px-6">
          <div className="flex items-center gap-6">
            <Link
              href="/portal-paciente/mis-citas"
              className="flex items-center gap-2 text-lg font-bold text-brand-800"
            >
              <Smile size={22} className="text-brand-600" aria-hidden />
              SonriCitas
            </Link>
            <nav className="flex gap-1 text-sm" aria-label="Portal">
              <Link
                href="/portal-paciente/reservar"
                className="flex items-center gap-1.5 rounded-lg px-3 py-2 font-medium text-slate-600 transition-colors hover:bg-brand-50 hover:text-brand-800"
              >
                <CalendarPlus size={16} aria-hidden />
                Reservar
              </Link>
              <Link
                href="/portal-paciente/mis-citas"
                className="flex items-center gap-1.5 rounded-lg px-3 py-2 font-medium text-slate-600 transition-colors hover:bg-brand-50 hover:text-brand-800"
              >
                <CalendarDays size={16} aria-hidden />
                Mis citas
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-3 text-sm text-slate-600">
            <span className="hidden sm:inline">Hola, <span className="font-medium text-slate-900">{profile.nombre}</span></span>
            <form action="/auth/logout" method="post">
              <button
                type="submit"
                className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 font-medium transition-colors hover:bg-slate-100"
              >
                <LogOut size={15} aria-hidden />
                Salir
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 lg:px-6 lg:py-8">{children}</main>
    </div>
  );
}

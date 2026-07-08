"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import {
  CalendarDays,
  Users,
  HeartPulse,
  Stethoscope,
  Building2,
  LogOut,
  Menu,
  X,
  Smile
} from "lucide-react";

const modules = [
  { href: "/panel-admin/agenda", label: "Agenda", icon: CalendarDays },
  { href: "/panel-admin/pacientes", label: "Pacientes", icon: HeartPulse },
  { href: "/panel-admin/empleados", label: "Empleados", icon: Users },
  { href: "/panel-admin/servicios", label: "Servicios", icon: Stethoscope },
  { href: "/panel-admin/sedes", label: "Sedes", icon: Building2 }
];

export function AdminSidebar({
  nombre,
  rol
}: {
  nombre: string;
  rol: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const nav = (
    <nav className="flex flex-1 flex-col gap-1 px-3" aria-label="Módulos">
      {modules.map((m) => {
        const active = pathname.startsWith(m.href);
        const Icon = m.icon;
        return (
          <Link
            key={m.href}
            href={m.href}
            onClick={() => setOpen(false)}
            aria-current={active ? "page" : undefined}
            className={clsx(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-brand-700 text-white"
                : "text-slate-300 hover:bg-slate-800 hover:text-white"
            )}
          >
            <Icon size={18} aria-hidden />
            {m.label}
          </Link>
        );
      })}
    </nav>
  );

  const footer = (
    <div className="border-t border-slate-800 px-3 py-4">
      <div className="mb-3 px-3">
        <p className="truncate text-sm font-medium text-white">{nombre}</p>
        <p className="text-xs capitalize text-slate-400">{rol}</p>
      </div>
      <form action="/auth/logout" method="post">
        <button
          type="submit"
          className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
        >
          <LogOut size={18} aria-hidden />
          Cerrar sesión
        </button>
      </form>
    </div>
  );

  return (
    <>
      {/* Barra móvil */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
        <Link href="/panel-admin/agenda" className="flex items-center gap-2 font-bold text-brand-800">
          <Smile size={22} aria-hidden />
          SonriCitas
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Abrir menú"
          className="cursor-pointer rounded-lg p-2 text-slate-600 hover:bg-slate-100"
        >
          <Menu size={22} aria-hidden />
        </button>
      </div>

      {/* Drawer móvil */}
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <div className="absolute inset-y-0 left-0 flex w-72 flex-col bg-slate-900">
            <div className="flex items-center justify-between px-6 py-5">
              <span className="flex items-center gap-2 text-lg font-bold text-white">
                <Smile size={22} className="text-brand-400" aria-hidden />
                SonriCitas
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Cerrar menú"
                className="cursor-pointer rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X size={20} aria-hidden />
              </button>
            </div>
            {nav}
            {footer}
          </div>
        </div>
      ) : null}

      {/* Sidebar escritorio */}
      <aside className="hidden w-64 shrink-0 flex-col bg-slate-900 lg:flex">
        <div className="px-6 py-6">
          <Link href="/panel-admin/agenda" className="flex items-center gap-2 text-lg font-bold text-white">
            <Smile size={24} className="text-brand-400" aria-hidden />
            SonriCitas
          </Link>
          <p className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-500">
            Panel administrativo
          </p>
        </div>
        {nav}
        {footer}
      </aside>
    </>
  );
}

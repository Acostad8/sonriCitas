import Link from "next/link";
import { Smile, CalendarCheck, ShieldCheck, Clock } from "lucide-react";

const features = [
  {
    icon: CalendarCheck,
    title: "Reserva en línea",
    text: "Elige servicio, profesional y horario disponible en tiempo real."
  },
  {
    icon: Clock,
    title: "Sin traslapes",
    text: "El sistema garantiza que tu horario quede reservado solo para ti."
  },
  {
    icon: ShieldCheck,
    title: "Datos protegidos",
    text: "Tu información clínica está protegida con acceso controlado por roles."
  }
];

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col items-center justify-center gap-12 px-6 py-12">
      <header className="text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
          <Smile size={36} aria-hidden />
        </div>
        <h1 className="text-5xl font-bold tracking-tight text-brand-900">SonriCitas</h1>
        <p className="mt-3 text-lg text-slate-600">
          Reserva tu cita odontológica en minutos.
        </p>
      </header>

      <div className="flex flex-wrap justify-center gap-4">
        <Link
          href="/login"
          className="rounded-lg bg-brand-700 px-6 py-3 font-medium text-white shadow-sm transition-colors hover:bg-brand-800"
        >
          Ingresar
        </Link>
        <Link
          href="/registro"
          className="rounded-lg border border-brand-700 px-6 py-3 font-medium text-brand-800 transition-colors hover:bg-brand-50"
        >
          Crear cuenta
        </Link>
      </div>

      <div className="grid gap-6 sm:grid-cols-3">
        {features.map((f) => {
          const Icon = f.icon;
          return (
            <div
              key={f.title}
              className="rounded-xl border border-slate-200 bg-white p-6 text-center shadow-card"
            >
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                <Icon size={20} aria-hidden />
              </div>
              <h2 className="font-semibold text-slate-900">{f.title}</h2>
              <p className="mt-1 text-sm text-slate-600">{f.text}</p>
            </div>
          );
        })}
      </div>
    </main>
  );
}

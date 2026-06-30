import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center gap-8 px-6 py-12">
      <header className="text-center">
        <h1 className="text-5xl font-bold tracking-tight text-brand-dark">
          SonriCitas
        </h1>
        <p className="mt-3 text-lg text-slate-600">
          Reserva tu cita odontológica en minutos.
        </p>
      </header>

      <div className="flex flex-wrap gap-4">
        <Link
          href="/login"
          className="rounded-md bg-brand px-6 py-3 font-medium text-white shadow hover:bg-brand-dark"
        >
          Ingresar
        </Link>
        <Link
          href="/registro"
          className="rounded-md border border-brand px-6 py-3 font-medium text-brand hover:bg-brand hover:text-white"
        >
          Crear cuenta
        </Link>
      </div>
    </main>
  );
}

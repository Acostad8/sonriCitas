import Link from "next/link";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/" className="text-xl font-bold text-brand-dark">
            SonriCitas
          </Link>
          <nav className="flex gap-4 text-sm">
            <Link href="/login" className="text-slate-700 hover:text-brand">
              Ingresar
            </Link>
            <Link href="/registro" className="text-slate-700 hover:text-brand">
              Crear cuenta
            </Link>
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}

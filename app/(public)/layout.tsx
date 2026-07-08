import Link from "next/link";
import { Smile } from "lucide-react";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold text-brand-800">
            <Smile size={24} className="text-brand-600" aria-hidden />
            SonriCitas
          </Link>
          <nav className="flex gap-2 text-sm">
            <Link
              href="/login"
              className="rounded-lg px-3 py-2 font-medium text-slate-600 transition-colors hover:bg-brand-50 hover:text-brand-800"
            >
              Ingresar
            </Link>
            <Link
              href="/registro"
              className="rounded-lg bg-brand-700 px-3 py-2 font-medium text-white transition-colors hover:bg-brand-800"
            >
              Crear cuenta
            </Link>
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}

import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function PanelAdminLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?redirect=/panel-admin/agenda");

  const { data: profile } = await supabase
    .from("profiles")
    .select("nombre, rol")
    .eq("id", user.id)
    .single();

  if (!profile || profile.rol === "paciente") {
    redirect("/portal-paciente/mis-citas");
  }

  const links = [
    { href: "/panel-admin/agenda", label: "Agenda" },
    { href: "/panel-admin/empleados", label: "Empleados" }
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-6">
            <Link href="/panel-admin/agenda" className="text-lg font-bold text-brand-dark">
              SonriCitas · Admin
            </Link>
            <nav className="flex gap-3 text-sm">
              {links.map((l) => (
                <Link key={l.href} href={l.href} className="text-slate-700 hover:text-brand">
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-3 text-sm text-slate-600">
            <span>
              {profile.nombre} · <span className="font-medium">{profile.rol}</span>
            </span>
            <form action="/auth/logout" method="post">
              <button type="submit" className="rounded-md border border-slate-300 px-3 py-1 hover:bg-slate-100">
                Salir
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-6">{children}</main>
    </div>
  );
}

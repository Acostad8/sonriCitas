import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { CancelarMiCitaBtn } from "./cancelar-btn";

export const dynamic = "force-dynamic";

export default async function MisCitasPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: paciente } = await supabase
    .from("pacientes")
    .select("id")
    .eq("profile_id", user.id)
    .maybeSingle();

  if (!paciente) {
    return (
      <div className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        Tu cuenta no tiene perfil de paciente. Contacta a recepción.
      </div>
    );
  }

  const hoy = new Date().toISOString().slice(0, 10);
  const { data: citas } = await supabase
    .from("citas")
    .select(
      "id, fecha, hora_inicio, hora_fin, estado, notas, " +
        "empleado:empleados!inner(profile:profiles!inner(nombre)), " +
        "servicio:servicios(nombre)"
    )
    .eq("paciente_id", paciente.id)
    .order("fecha", { ascending: true })
    .order("hora_inicio", { ascending: true });

  const proximas = ((citas ?? []) as any[]).filter((c) => c.fecha >= hoy);
  const pasadas = ((citas ?? []) as any[]).filter((c) => c.fecha < hoy);

  return (
    <div className="flex flex-col gap-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Mis citas</h1>
          <p className="text-sm text-slate-600">Revisa, confirma o cancela tus reservas.</p>
        </div>
        <Link
          href="/portal-paciente/reservar"
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
        >
          Reservar nueva
        </Link>
      </header>

      <Bloque titulo={`Próximas (${proximas.length})`} citas={proximas} cancelable />
      <Bloque titulo={`Historial (${pasadas.length})`} citas={pasadas} />
    </div>
  );
}

function Bloque({
  titulo,
  citas,
  cancelable = false
}: {
  titulo: string;
  citas: any[];
  cancelable?: boolean;
}) {
  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold text-slate-900">{titulo}</h2>
      {citas.length === 0 ? (
        <p className="rounded-md border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
          Sin citas.
        </p>
      ) : (
        <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white shadow-sm">
          {citas.map((c) => (
            <li key={c.id} className="flex items-center justify-between px-4 py-3 text-sm">
              <div>
                <p className="font-medium text-slate-900">
                  {c.fecha} · {c.hora_inicio.slice(0, 5)} – {c.hora_fin.slice(0, 5)}
                </p>
                <p className="text-slate-600">
                  {c.servicio?.nombre} con {c.empleado?.profile?.nombre}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs">{c.estado}</span>
                {cancelable && c.estado !== "Cancelada" && c.estado !== "Atendida" ? (
                  <CancelarMiCitaBtn citaId={c.id} />
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

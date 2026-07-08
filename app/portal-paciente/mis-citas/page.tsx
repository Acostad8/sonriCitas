import Link from "next/link";
import { CalendarPlus, CalendarX, Stethoscope } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { CancelarMiCitaBtn } from "./cancelar-btn";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { EstadoCitaBadge } from "@/components/ui/badge";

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
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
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
  const pasadas = ((citas ?? []) as any[]).filter((c) => c.fecha < hoy).reverse();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Mis citas"
        description="Revisa, confirma o cancela tus reservas."
        actions={
          <Link
            href="/portal-paciente/reservar"
            className="flex items-center gap-2 rounded-lg bg-brand-700 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-brand-800"
          >
            <CalendarPlus size={16} aria-hidden />
            Reservar nueva
          </Link>
        }
      />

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
        <EmptyState
          icon={<CalendarX size={24} aria-hidden />}
          title="Sin citas"
          description={cancelable ? "Reserva tu próxima cita cuando quieras." : undefined}
        />
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-card">
          {citas.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-sm">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-lg bg-brand-50 p-2 text-brand-700">
                  <Stethoscope size={16} aria-hidden />
                </div>
                <div>
                  <p className="font-medium tabular-nums text-slate-900">
                    {c.fecha} · {c.hora_inicio.slice(0, 5)} – {c.hora_fin.slice(0, 5)}
                  </p>
                  <p className="text-slate-600">
                    {c.servicio?.nombre} con {c.empleado?.profile?.nombre}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <EstadoCitaBadge estado={c.estado} />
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

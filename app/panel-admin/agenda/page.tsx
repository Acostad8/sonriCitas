import { CalendarPlus, CalendarX } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { CrearCitaForm } from "./crear-form";
import { CancelarBtn } from "./cancelar-btn";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader, CardBody } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Table, THead, TH, TBody, TD } from "@/components/ui/table";
import { EstadoCitaBadge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function AgendaPage({
  searchParams
}: {
  searchParams: { fecha?: string; empleado?: string };
}) {
  const fecha = searchParams.fecha ?? new Date().toISOString().slice(0, 10);
  const empleadoId = searchParams.empleado ?? "";

  const supabase = createClient();

  const [{ data: empleados }, { data: servicios }, { data: pacientes }, { data: sillones }, { data: citas }] =
    await Promise.all([
      supabase
        .from("empleados")
        .select("id, profile:profiles!inner(nombre)")
        .eq("estado", "activo")
        .order("id"),
      supabase.from("servicios").select("id, nombre, duracion_min").eq("activo", true).order("nombre"),
      supabase
        .from("pacientes")
        .select("id, documento, profile:profiles!inner(nombre)")
        .order("id")
        .limit(500),
      supabase.from("sillones").select("id, nombre").eq("estado", "activo").order("nombre"),
      supabase
        .from("citas")
        .select(
          "id, fecha, hora_inicio, hora_fin, estado, notas, " +
            "paciente:pacientes!inner(profile:profiles!inner(nombre)), " +
            "empleado:empleados!inner(profile:profiles!inner(nombre)), " +
            "servicio:servicios(nombre)"
        )
        .eq("fecha", fecha)
        .order("hora_inicio")
    ]);

  const citasFiltradas = empleadoId
    ? (citas ?? []).filter((c: any) => c.empleado?.id === empleadoId)
    : citas ?? [];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Agenda"
        description="Crea y consulta las citas del día."
        actions={
          <form className="flex items-end gap-3" method="get">
            <label className="flex flex-col gap-1 text-sm">
              <span className="font-medium text-slate-700">Fecha</span>
              <input
                type="date"
                name="fecha"
                defaultValue={fecha}
                className="rounded-lg border border-slate-300 px-3 py-2"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              <span className="font-medium text-slate-700">Profesional</span>
              <select
                name="empleado"
                defaultValue={empleadoId}
                className="rounded-lg border border-slate-300 px-3 py-2"
              >
                <option value="">Todos</option>
                {(empleados ?? []).map((e: any) => (
                  <option key={e.id} value={e.id}>
                    {e.profile?.nombre}
                  </option>
                ))}
              </select>
            </label>
            <button className="cursor-pointer rounded-lg bg-brand-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-800">
              Ver
            </button>
          </form>
        }
      />

      <Card>
        <CardHeader
          icon={<CalendarPlus size={18} aria-hidden />}
          title="Nueva cita"
          description="El sistema rechaza traslapes a nivel de base de datos."
        />
        <CardBody>
          <CrearCitaForm
            fechaInicial={fecha}
            empleados={(empleados ?? []) as any}
            servicios={(servicios ?? []) as any}
            pacientes={(pacientes ?? []) as any}
            sillones={(sillones ?? []) as any}
          />
        </CardBody>
      </Card>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-slate-900">
          Citas del {fecha}{" "}
          <span className="text-sm font-normal text-slate-500">
            ({citasFiltradas.length})
          </span>
        </h2>
        {citasFiltradas.length === 0 ? (
          <EmptyState
            icon={<CalendarX size={24} aria-hidden />}
            title="Sin citas registradas"
            description="No hay citas para la fecha y filtros seleccionados."
          />
        ) : (
          <Table>
            <THead>
              <tr>
                <TH>Hora</TH>
                <TH>Paciente</TH>
                <TH>Profesional</TH>
                <TH>Servicio</TH>
                <TH>Estado</TH>
                <TH>Notas</TH>
                <TH />
              </tr>
            </THead>
            <TBody>
              {citasFiltradas.map((c: any) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <TD className="font-medium tabular-nums text-slate-900">
                    {c.hora_inicio.slice(0, 5)} – {c.hora_fin.slice(0, 5)}
                  </TD>
                  <TD>{c.paciente?.profile?.nombre}</TD>
                  <TD>{c.empleado?.profile?.nombre}</TD>
                  <TD>{c.servicio?.nombre}</TD>
                  <TD>
                    <EstadoCitaBadge estado={c.estado} />
                  </TD>
                  <TD className="max-w-[16rem] truncate">{c.notas ?? "—"}</TD>
                  <TD>
                    {c.estado !== "Cancelada" && c.estado !== "NoAsistio" ? (
                      <CancelarBtn citaId={c.id} />
                    ) : null}
                  </TD>
                </tr>
              ))}
            </TBody>
          </Table>
        )}
      </section>
    </div>
  );
}

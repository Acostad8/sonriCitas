import { Stethoscope, Clock } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Table, THead, TH, TBody, TD } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

const cop = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0
});

export default async function ServiciosPage() {
  const supabase = createClient();
  const { data: servicios } = await supabase
    .from("servicios")
    .select("id, nombre, descripcion, duracion_min, precio_base, especialidad_requerida, activo")
    .order("nombre");

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Servicios"
        description="Catálogo de tratamientos y procedimientos ofrecidos."
      />

      {!servicios?.length ? (
        <EmptyState
          icon={<Stethoscope size={24} aria-hidden />}
          title="Sin servicios registrados"
          description="Carga el catálogo desde seed.sql o el dashboard de Supabase."
        />
      ) : (
        <Table>
          <THead>
            <tr>
              <TH>Servicio</TH>
              <TH>Duración</TH>
              <TH>Precio base</TH>
              <TH>Especialidad</TH>
              <TH>Estado</TH>
            </tr>
          </THead>
          <TBody>
            {servicios.map((s: any) => (
              <tr key={s.id} className="hover:bg-slate-50">
                <TD>
                  <p className="font-medium text-slate-900">{s.nombre}</p>
                  {s.descripcion ? (
                    <p className="mt-0.5 text-xs text-slate-500">{s.descripcion}</p>
                  ) : null}
                </TD>
                <TD>
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Clock size={14} className="text-slate-400" aria-hidden />
                    {s.duracion_min} min
                  </span>
                </TD>
                <TD className="tabular-nums">{cop.format(s.precio_base)}</TD>
                <TD>{s.especialidad_requerida ?? "General"}</TD>
                <TD>
                  <Badge variant={s.activo ? "success" : "neutral"}>
                    {s.activo ? "Activo" : "Inactivo"}
                  </Badge>
                </TD>
              </tr>
            ))}
          </TBody>
        </Table>
      )}
    </div>
  );
}

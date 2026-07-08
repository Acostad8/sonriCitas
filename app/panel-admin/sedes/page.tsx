import { Building2, MapPin, Phone, Armchair } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Card, CardBody } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

const estadoSillon: Record<string, "success" | "warning" | "neutral"> = {
  activo: "success",
  mantenimiento: "warning",
  retirado: "neutral"
};

export default async function SedesPage() {
  const supabase = createClient();
  const { data: sedes } = await supabase
    .from("sedes")
    .select("id, nombre, direccion, telefono, activo, sillones(id, nombre, estado)")
    .order("nombre");

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Sedes"
        description="Ubicaciones de la clínica y sus sillones odontológicos."
      />

      {!sedes?.length ? (
        <EmptyState
          icon={<Building2 size={24} aria-hidden />}
          title="Sin sedes registradas"
          description="Crea sedes desde el dashboard de Supabase o seed.sql."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {sedes.map((sede: any) => (
            <Card key={sede.id}>
              <CardBody>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-brand-50 p-2.5 text-brand-700">
                      <Building2 size={20} aria-hidden />
                    </div>
                    <h2 className="text-base font-semibold text-slate-900">{sede.nombre}</h2>
                  </div>
                  <Badge variant={sede.activo ? "success" : "neutral"}>
                    {sede.activo ? "Activa" : "Inactiva"}
                  </Badge>
                </div>

                <dl className="mt-4 space-y-2 text-sm text-slate-600">
                  <div className="flex items-center gap-2">
                    <MapPin size={15} className="shrink-0 text-slate-400" aria-hidden />
                    <dd>{sede.direccion ?? "Sin dirección"}</dd>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone size={15} className="shrink-0 text-slate-400" aria-hidden />
                    <dd>{sede.telefono ?? "Sin teléfono"}</dd>
                  </div>
                </dl>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <Armchair size={14} aria-hidden />
                    Sillones ({sede.sillones?.length ?? 0})
                  </p>
                  {sede.sillones?.length ? (
                    <div className="flex flex-wrap gap-2">
                      {sede.sillones.map((s: any) => (
                        <Badge key={s.id} variant={estadoSillon[s.estado] ?? "neutral"}>
                          {s.nombre}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-400">Sin sillones registrados.</p>
                  )}
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

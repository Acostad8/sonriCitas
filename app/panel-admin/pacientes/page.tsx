import { Search, HeartPulse } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Table, THead, TH, TBody, TD } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function PacientesPage({
  searchParams
}: {
  searchParams: { q?: string };
}) {
  const q = searchParams.q?.trim() ?? "";
  const supabase = createClient();

  const { data: pacientes } = await supabase
    .from("pacientes")
    .select("id, documento, fecha_nacimiento, eps, alergias, profile:profiles!inner(nombre, telefono)")
    .order("created_at", { ascending: false })
    .limit(500);

  const filtrados = q
    ? (pacientes ?? []).filter(
        (p: any) =>
          p.documento?.toLowerCase().includes(q.toLowerCase()) ||
          p.profile?.nombre?.toLowerCase().includes(q.toLowerCase())
      )
    : pacientes ?? [];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Pacientes"
        description="Directorio de pacientes registrados en la clínica."
        actions={
          <form method="get" className="relative">
            <Search
              size={16}
              aria-hidden
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Buscar por nombre o documento"
              aria-label="Buscar paciente"
              className="w-72 rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm"
            />
          </form>
        }
      />

      {filtrados.length === 0 ? (
        <EmptyState
          icon={<HeartPulse size={24} aria-hidden />}
          title={q ? "Sin resultados" : "Aún no hay pacientes"}
          description={
            q
              ? `Ningún paciente coincide con “${q}”.`
              : "Los pacientes aparecen aquí al registrarse en el portal."
          }
        />
      ) : (
        <Table>
          <THead>
            <tr>
              <TH>Nombre</TH>
              <TH>Documento</TH>
              <TH>Teléfono</TH>
              <TH>Nacimiento</TH>
              <TH>EPS</TH>
              <TH>Alergias</TH>
            </tr>
          </THead>
          <TBody>
            {filtrados.map((p: any) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <TD className="font-medium text-slate-900">{p.profile?.nombre}</TD>
                <TD>{p.documento ?? "—"}</TD>
                <TD>{p.profile?.telefono ?? "—"}</TD>
                <TD>{p.fecha_nacimiento ?? "—"}</TD>
                <TD>{p.eps ?? "—"}</TD>
                <TD>
                  {p.alergias?.length ? (
                    <div className="flex flex-wrap gap-1">
                      {p.alergias.map((a: string) => (
                        <Badge key={a} variant="warning">{a}</Badge>
                      ))}
                    </div>
                  ) : (
                    "—"
                  )}
                </TD>
              </tr>
            ))}
          </TBody>
        </Table>
      )}
    </div>
  );
}

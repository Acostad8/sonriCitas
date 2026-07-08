import Link from "next/link";
import { UserPlus, Users, Pencil } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { NuevoEmpleadoForm } from "./nuevo-form";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader, CardBody } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Table, THead, TH, TBody, TD } from "@/components/ui/table";
import { Badge, type BadgeVariant } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

const estadoVariant: Record<string, BadgeVariant> = {
  activo: "success",
  vacaciones: "info",
  licencia: "warning",
  retirado: "neutral"
};

export default async function EmpleadosPage() {
  const supabase = createClient();

  const [{ data: empleados }, { data: sedes }] = await Promise.all([
    supabase
      .from("empleados")
      .select("id, cargo, especialidad, estado, sede_id, profile:profiles!inner(nombre, rol, telefono), sede:sedes(nombre)")
      .order("estado", { ascending: true }),
    supabase.from("sedes").select("id, nombre").eq("activo", true).order("nombre")
  ]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Empleados"
        description="Gestión de odontólogos, auxiliares, recepción y administración."
      />

      <Card>
        <CardHeader
          icon={<UserPlus size={18} aria-hidden />}
          title="Crear empleado"
          description="Crea cuenta, perfil y ficha de empleado en un solo paso."
        />
        <CardBody>
          <NuevoEmpleadoForm sedes={sedes ?? []} />
        </CardBody>
      </Card>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-slate-900">
          Plantel actual{" "}
          <span className="text-sm font-normal text-slate-500">
            ({empleados?.length ?? 0})
          </span>
        </h2>
        {empleados && empleados.length > 0 ? (
          <Table>
            <THead>
              <tr>
                <TH>Nombre</TH>
                <TH>Cargo</TH>
                <TH>Especialidad</TH>
                <TH>Sede</TH>
                <TH>Estado</TH>
                <TH>Acciones</TH>
              </tr>
            </THead>
            <TBody>
              {empleados.map((e: any) => (
                <tr key={e.id} className="hover:bg-slate-50">
                  <TD className="font-medium text-slate-900">{e.profile?.nombre}</TD>
                  <TD className="capitalize">{e.cargo}</TD>
                  <TD>{e.especialidad ?? "—"}</TD>
                  <TD>{e.sede?.nombre ?? "—"}</TD>
                  <TD>
                    <Badge variant={estadoVariant[e.estado] ?? "neutral"}>{e.estado}</Badge>
                  </TD>
                  <TD>
                    <Link
                      href={`/panel-admin/empleados/${e.id}`}
                      className="inline-flex items-center gap-1.5 font-medium text-brand-700 hover:text-brand-800 hover:underline"
                    >
                      <Pencil size={14} aria-hidden />
                      Editar
                    </Link>
                  </TD>
                </tr>
              ))}
            </TBody>
          </Table>
        ) : (
          <EmptyState
            icon={<Users size={24} aria-hidden />}
            title="Aún no hay empleados registrados"
            description="Usa el formulario de arriba para crear el primer empleado."
          />
        )}
      </section>
    </div>
  );
}

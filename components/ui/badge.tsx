import { clsx } from "clsx";

const variants = {
  neutral: "bg-slate-100 text-slate-700 ring-slate-200",
  success: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  warning: "bg-amber-50 text-amber-700 ring-amber-200",
  danger: "bg-rose-50 text-rose-700 ring-rose-200",
  info: "bg-sky-50 text-sky-700 ring-sky-200",
  brand: "bg-brand-50 text-brand-800 ring-brand-200"
} as const;

export type BadgeVariant = keyof typeof variants;

export function Badge({
  children,
  variant = "neutral",
  className
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

const estadoCitaVariant: Record<string, BadgeVariant> = {
  Programada: "info",
  Confirmada: "brand",
  Atendida: "success",
  Cancelada: "danger",
  NoAsistio: "warning",
  "No asistió": "warning"
};

export function EstadoCitaBadge({ estado }: { estado: string }) {
  return <Badge variant={estadoCitaVariant[estado] ?? "neutral"}>{estado}</Badge>;
}

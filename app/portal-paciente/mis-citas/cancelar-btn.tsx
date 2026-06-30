"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { cancelarMiCitaAction } from "./actions";

export function CancelarMiCitaBtn({ citaId }: { citaId: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        start(async () => {
          await cancelarMiCitaAction(citaId);
          router.refresh();
        })
      }
      className="text-xs text-rose-600 hover:underline disabled:opacity-50"
    >
      {pending ? "Cancelando..." : "Cancelar"}
    </button>
  );
}

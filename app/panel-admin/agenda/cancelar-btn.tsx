"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { cancelarCitaAction } from "./actions";

export function CancelarBtn({ citaId }: { citaId: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        start(async () => {
          await cancelarCitaAction(citaId);
          router.refresh();
        })
      }
      className="text-xs text-rose-600 hover:underline disabled:opacity-50"
    >
      {pending ? "Cancelando..." : "Cancelar"}
    </button>
  );
}

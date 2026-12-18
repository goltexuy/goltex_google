"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[GOLTEX.uy Error Boundary]", error);
  }, [error]);

  return (
    <div className="mx-auto max-w-[680px] px-4 py-16 text-center">
      <div className="rounded-2xl border border-black/[0.08] bg-white p-8 shadow-float">
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-amber-50 text-amber-700">
          <AlertTriangle className="size-7" />
        </div>
        <h2 className="mt-4 font-display text-2xl font-bold text-[#0B0D11]">
          Ocurrió un inconveniente al cargar esta vista
        </h2>
        <p className="mt-2 text-sm text-neutral-600">
          Podés reintentar ahora o volver al catálogo principal de GOLTEX.uy.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button type="button" variant="ink" onClick={reset}>
            <RotateCcw className="size-4 text-[#24B3F0]" />
            Reintentar
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Ir al inicio</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

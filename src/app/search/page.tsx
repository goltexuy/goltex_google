"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { CatalogExplorer } from "@/components/store/CatalogExplorer";

function SearchInner() {
  const params = useSearchParams();
  const q = params.get("q") || "";

  return (
    <CatalogExplorer
      title={q ? `Resultados para "${q}"` : "Buscar camisetas"}
      subtitle="Buscá por equipo, selección, dorsal, marca, talle o colección en pesos uruguayos."
      initialQuery={q}
    />
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1200px] p-6 text-sm text-neutral-600">
          Buscando publicaciones...
        </div>
      }
    >
      <SearchInner />
    </Suspense>
  );
}

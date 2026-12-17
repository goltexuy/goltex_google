"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { CatalogExplorer } from "@/components/store/CatalogExplorer";

function ProductsInner() {
  const params = useSearchParams();
  const offersOnly = params.get("offers") === "1";
  const fullOnly = params.get("full") === "1";

  return (
    <CatalogExplorer
      title={offersOnly ? "Promociones GOLTEX.uy" : "Catálogo completo de camisetas"}
      subtitle="Fútbol Uruguayo, Selecciones, Clubes Europeos y Edición Retro. Fotos reales antes de transferir y envíos a los 19 departamentos."
      initialOffersOnly={offersOnly}
      initialFullOnly={fullOnly}
    />
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1200px] p-6 text-sm text-neutral-600">
          Cargando catálogo deportivo...
        </div>
      }
    >
      <ProductsInner />
    </Suspense>
  );
}

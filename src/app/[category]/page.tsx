"use client";

import React from "react";
import { useParams, notFound } from "next/navigation";
import { CatalogExplorer } from "@/components/store/CatalogExplorer";
import { CATEGORY_LABELS, type ProductCategory } from "@/types/store";

const VALID_CATEGORIES = new Set<string>([
  "futbol-uruguayo",
  "selecciones",
  "clubes-europeos",
  "retro",
]);

export default function CategoryPage() {
  const params = useParams<{ category: string }>();
  const category = params.category;

  if (!VALID_CATEGORIES.has(category)) {
    notFound();
  }

  const typedCat = category as ProductCategory;
  return (
    <CatalogExplorer
      title={CATEGORY_LABELS[typedCat]}
      subtitle={`Camisetas de ${CATEGORY_LABELS[typedCat]} en $U. Te enviamos fotos y video reales antes de transferir y despachamos a los 19 departamentos.`}
      fixedCategory={typedCat}
    />
  );
}

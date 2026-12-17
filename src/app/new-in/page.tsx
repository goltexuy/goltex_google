"use client";

import React from "react";
import { CatalogExplorer } from "@/components/store/CatalogExplorer";

export default function NewInPage() {
  return (
    <CatalogExplorer
      title="Entrega inmediata · Stock en Montevideo"
      subtitle="Camisetas con disponibilidad confirmada para retiro o cadetería rápida en Montevideo y envíos al Interior."
      initialFullOnly
    />
  );
}

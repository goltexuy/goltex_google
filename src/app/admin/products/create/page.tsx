"use client";

import React from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { useStore } from "@/context/StoreProvider";
import { AdminProductForm } from "@/components/admin/AdminProductForm";

export default function AdminCreateProductPage() {
  const { isAdmin, ensureSignedIn } = useStore();

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-[680px] px-4 py-12 text-center">
        <div className="rounded-xl border border-neutral-200 bg-white p-8">
          <p className="text-base font-bold text-neutral-900">
            Ingresá con la cuenta administradora autorizada para crear productos.
          </p>
          <button
            type="button"
            onClick={() => void ensureSignedIn()}
            className="mt-4 rounded-lg bg-[#008CD6] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Ingresar con Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[900px] space-y-4 px-4 py-7 sm:px-5">
      <Link
        href="/admin"
        className="inline-flex items-center gap-1 text-xs font-bold text-[#0077C2] hover:underline"
      >
        <ChevronLeft className="size-4" />
        Volver al panel
      </Link>
      <h1 className="font-display text-2xl font-bold text-[#0B0D11]">
        Nueva camiseta GOLTEX.uy
      </h1>
      <AdminProductForm />
    </div>
  );
}

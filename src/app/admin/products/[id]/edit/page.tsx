"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { useStore } from "@/context/StoreProvider";
import { getAuthHeaders } from "@/lib/firebase/store-api";
import { AdminProductForm } from "@/components/admin/AdminProductForm";
import type { Product } from "@/types/store";

export default function AdminEditProductPage() {
  const params = useParams<{ id: string }>();
  const { isAdmin, ensureSignedIn } = useStore();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    (async () => {
      try {
        const headers = await getAuthHeaders();
        const res = await fetch(
          `/api/admin/products/${encodeURIComponent(params.id)}`,
          { headers }
        );
        const data = (await res.json().catch(() => ({}))) as {
          product?: Product;
        };
        if (res.ok && data.product) setProduct(data.product);
      } finally {
        setLoading(false);
      }
    })();
  }, [isAdmin, params.id]);

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-[680px] px-4 py-12 text-center">
        <div className="rounded-2xl border border-black/[0.07] bg-white p-8 shadow-float">
          <p className="font-display text-base font-bold text-[#0B0D11]">
            Acceso exclusivo para administrador.
          </p>
          <button
            type="button"
            onClick={() => void ensureSignedIn()}
            className="press mt-4 rounded-xl bg-[#0B0D11] px-5 py-2.5 text-sm font-bold text-white"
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
        Editar producto
      </h1>
      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-white" />
      ) : product ? (
        <AdminProductForm initial={product} />
      ) : (
        <div className="rounded-2xl border border-black/[0.07] bg-white p-6 text-sm text-neutral-600 shadow-float">
          Producto no encontrado.
        </div>
      )}
    </div>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { useStore } from "@/context/StoreProvider";
import { ProductCard } from "@/components/store/ProductCard";

export default function WishlistPage() {
  const { user, products, wishlistIds, ensureSignedIn } = useStore();
  const favProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-7 sm:px-5">
      <div className="mb-6">
        <span className="text-[11px] font-bold uppercase tracking-widest text-[#0077C2]">
          Tu selección personal
        </span>
        <h1 className="mt-0.5 font-display text-2xl font-bold tracking-tight text-[#0B0D11] sm:text-3xl">
          Mis favoritos
        </h1>
        <p className="text-sm text-neutral-600">
          Camisetas de GOLTEX.uy guardadas en tu cuenta.
        </p>
      </div>

      {!user ? (
        <div className="rounded-2xl border border-black/[0.07] bg-white p-10 text-center shadow-float">
          <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#F3F5F8] text-[#0077C2]">
            <Heart className="size-7" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-[#0B0D11]">
            Ingresá con Google para ver tus favoritos
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            Tus modelos guardados quedan sincronizados en cualquier dispositivo.
          </p>
          <button
            type="button"
            onClick={() => void ensureSignedIn()}
            className="press mt-5 rounded-xl bg-[#0B0D11] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-neutral-800"
          >
            Ingresar con Google
          </button>
        </div>
      ) : favProducts.length === 0 ? (
        <div className="rounded-2xl border border-black/[0.07] bg-white p-10 text-center shadow-float">
          <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#F3F5F8] text-neutral-400">
            <Heart className="size-7" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-[#0B0D11]">
            Todavía no agregaste favoritos
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            Tocá el corazón en cualquier camiseta del catálogo para guardarla acá.
          </p>
          <Link
            href="/products"
            className="press mt-5 inline-block rounded-xl bg-[#0B0D11] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-neutral-800"
          >
            Explorar camisetas
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
          {favProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

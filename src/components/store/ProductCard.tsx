"use client";

import React from "react";
import Link from "next/link";
import { m } from "motion/react";
import { Heart, MessageCircle, Truck } from "lucide-react";
import { useStore } from "@/context/StoreProvider";
import { JerseyVisual } from "@/components/store/JerseyVisual";
import { formatInstallment, formatUYU } from "@/lib/uruguay/shipping";
import { SPRING_SNAPPY } from "@/lib/motion";
import type { Product } from "@/types/store";

export function ProductCard({ product }: { product: Product }) {
  const { wishlistIds, toggleWishlist } = useStore();
  const isFav = wishlistIds.includes(product.id);
  const availableSizes = product.variants
    .filter((v) => v.stock > 0)
    .map((v) => v.size);
  const totalStock = product.variants.reduce((acc, v) => acc + v.stock, 0);
  const isPriceOnRequest = product.price <= 0;
  const isOutOfStock = totalStock === 0;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-black/[0.06] bg-white transition duration-300 hover:-translate-y-1 hover:border-[#24B3F0]/55 hover:shadow-lift">
      <m.button
        type="button"
        whileTap={{ scale: 0.82 }}
        transition={SPRING_SNAPPY}
        onClick={(e) => {
          e.preventDefault();
          void toggleWishlist(product.id);
        }}
        aria-label={isFav ? "Quitar de favoritos" : "Agregar a favoritos"}
        className={`absolute right-3 top-3 z-10 grid size-8 place-items-center rounded-full border shadow-sm transition ${
          isFav
            ? "border-[#0077C2]/20 bg-[#0B0D11] text-[#24B3F0]"
            : "border-black/[0.06] bg-white/90 text-neutral-600 hover:text-[#0077C2]"
        }`}
      >
        <Heart className={`size-4 ${isFav ? "fill-[#24B3F0]" : ""}`} />
      </m.button>

      <Link
        href={`/${product.category}/${product.slug}`}
        className="flex flex-1 flex-col"
      >
        {/* Studio Image / Visual Frame */}
        <div className="relative aspect-square w-full overflow-hidden bg-[#F3F5F8]">
          <JerseyVisual product={product} imgClassName="p-3" />

          <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
            {product.version === "Jugador (Authentic)" ? (
              <span className="rounded-full bg-[#0B0D11] px-2.5 py-0.5 font-display text-[10px] font-bold tracking-wide text-white shadow-sm">
                Versión Jugador
              </span>
            ) : product.category === "retro" ? (
              <span className="rounded-full bg-[#0B0D11] px-2.5 py-0.5 font-display text-[10px] font-bold tracking-wide text-white shadow-sm">
                Edición Retro
              </span>
            ) : null}

            {product.isFullShipping && !isOutOfStock && (
              <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0077C2] shadow-sm backdrop-blur-xs">
                Entrega inmediata
              </span>
            )}

            {product.discountPercent > 0 && (
              <span className="rounded-full bg-[#24B3F0] px-2.5 py-0.5 font-display text-[11px] font-bold text-[#0B0D11] shadow-sm">
                -{product.discountPercent}%
              </span>
            )}
          </div>

          {/* Quick available size strip on hover */}
          {availableSizes.length > 0 && (
            <div className="pointer-events-none absolute inset-x-3 bottom-2.5 hidden translate-y-2 flex-wrap justify-center gap-1 rounded-xl bg-white/95 p-1.5 opacity-0 shadow-sm backdrop-blur-sm transition duration-200 group-hover:translate-y-0 group-hover:opacity-100 sm:flex">
              {availableSizes.map((sz) => (
                <span
                  key={sz}
                  className="rounded-md bg-[#F3F5F8] px-2 py-0.5 text-[10px] font-bold text-[#0B0D11]"
                >
                  {sz}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-[11px] font-bold uppercase tracking-wider text-neutral-500">
              {product.brand} · {product.season || product.subcategory}
            </p>
          </div>

          <h3 className="mt-1.5 line-clamp-2 min-h-[40px] text-sm font-semibold leading-snug text-[#0B0D11] transition group-hover:text-[#0077C2]">
            {product.title}
          </h3>

          <div className="mt-3">
            {isPriceOnRequest ? (
              <>
                <span className="font-display text-lg font-bold text-[#0B0D11]">
                  Consultar precio
                </span>
                <p className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-[#0077C2]">
                  <MessageCircle className="size-3" />
                  Consultanos por @goltex.uy
                </p>
              </>
            ) : (
              <>
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="block text-xs text-neutral-400 line-through tabular">
                    {formatUYU(product.originalPrice)}
                  </span>
                )}
                <span className="font-display text-xl font-bold tracking-tight text-[#0B0D11] tabular">
                  {formatUYU(product.price)}
                </span>
                <p className="mt-0.5 text-[11px] font-semibold text-[#0077C2]">
                  Hasta {formatInstallment(product.price, product.installments)}
                </p>
              </>
            )}
          </div>

          <div className="mt-auto pt-3">
            {isOutOfStock ? (
              <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                Sin stock · Consultar reposición
              </span>
            ) : product.freeShipping ? (
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#0E9F6E]">
                <Truck className="size-3.5" />
                <span>Envío sin costo</span>
              </div>
            ) : (
              <p className="text-[11px] font-medium text-neutral-500">
                Fotos y video reales antes de transferir
              </p>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}

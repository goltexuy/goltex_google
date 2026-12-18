"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Truck } from "lucide-react";
import { useStore } from "@/context/StoreProvider";

export function PromoWideBanner() {
  const router = useRouter();
  const { appliedCoupon, applyCoupon, cartCount } = useStore();
  const isActive = appliedCoupon === "GOLTEX10";

  const handleCouponAction = () => {
    if (!isActive) {
      applyCoupon("GOLTEX10");
    }
    if (cartCount > 0) {
      router.push("/cart");
    } else {
      router.push("/new-in");
    }
  };

  return (
    <section
      aria-label="Promoción destacada cupón GOLTEX10 y Despacho Express"
      className="relative overflow-hidden rounded-2xl border border-black/[0.08] bg-[#0B0D11] shadow-float"
    >
      <div className="grid min-h-[200px] grid-cols-1 items-stretch lg:grid-cols-12">
        <div className="relative z-10 flex flex-col justify-center bg-gradient-to-r from-[#0B0D11] via-[#101D2B] to-[#101D2B]/95 px-6 py-6 md:px-8 md:py-7 lg:col-span-7">
          <div className="mb-2.5 flex items-center gap-2.5">
            <img
              src="/logos/circular_celeste_blanco.webp"
              alt="GOLTEX.uy"
              className="size-7 shrink-0 rounded-full object-cover"
            />
            <p className="flex flex-wrap items-center gap-1.5 text-xs font-semibold tracking-wide text-[#24B3F0]">
              <span>GOLTEX.uy · Campaña Oficial</span>
              <span aria-hidden="true" className="text-white/40">
                ·
              </span>
              <span className="inline-flex items-center gap-1 font-extrabold text-[#0E9F6E]">
                <Truck className="size-3.5" />
                DESPACHO EXPRESS
              </span>
            </p>
          </div>

          <h2 className="font-display text-2xl font-bold leading-[1.06] tracking-tight text-white md:text-3xl">
            10% OFF CON CUPÓN GOLTEX10 + ENVÍO A LOS 19 DEPARTAMENTOS
          </h2>

          <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-neutral-300">
            Recibí tus camisetas en Montevideo o en 24 a 72 hs en todo Uruguay y pagá hasta en 12 cuotas sin recargo o transferencia.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleCouponAction}
              className="press inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-[#24B3F0] px-5 py-2.5 text-sm font-bold text-[#0B0D11] shadow-sm transition hover:bg-[#49C2F4]"
            >
              {isActive ? (
                <>
                  <Check className="size-4" />
                  {cartCount > 0
                    ? "Cupón activo · Ir al carrito"
                    : "Cupón GOLTEX10 aplicado"}
                </>
              ) : (
                <>
                  <span>Activar cupón GOLTEX10</span>
                  <ArrowRight className="size-4" />
                </>
              )}
            </button>

            <Link
              href="/new-in"
              className="whitespace-nowrap text-sm font-semibold text-white/90 hover:text-[#24B3F0] hover:underline"
            >
              Ver entregas inmediatas
            </Link>
          </div>
        </div>

        <div className="relative min-h-[180px] bg-[#101D2B] lg:col-span-5 lg:min-h-full">
          <img
            src="/images/banner-promo-despacho.jpg"
            alt="Camisetas GOLTEX.uy listas para despacho nacional"
            className="h-full w-full object-cover object-center"
          />
          <div
            className="pointer-events-none absolute inset-y-0 left-0 hidden w-24 bg-gradient-to-r from-[#101D2B] to-transparent lg:block"
            aria-hidden="true"
          />
        </div>
      </div>
    </section>
  );
}

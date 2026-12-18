"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, m } from "motion/react";
import {
  Check,
  CreditCard,
  Heart,
  MapPin,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreProvider";
import {
  formatUYU,
  getDeliveryPromise,
  PAYMENT_METHODS_INFO,
  URUGUAY_DEPARTMENTS,
} from "@/lib/uruguay/shipping";
import { JerseyVisual } from "@/components/store/JerseyVisual";
import { EASE_DRAWER, EASE_OUT } from "@/lib/motion";

export function StoreModals() {
  const {
    department,
    setDepartment,
    isLocationModalOpen,
    setIsLocationModalOpen,
    isPaymentModalOpen,
    setIsPaymentModalOpen,
    isFavoritesOpen,
    setIsFavoritesOpen,
    wishlistIds,
    toggleWishlist,
    products,
  } = useStore();

  const favoriteProducts = products.filter((p) => wishlistIds.includes(p.id));
  const anyModalOpen =
    isLocationModalOpen || isPaymentModalOpen || isFavoritesOpen;

  useEffect(() => {
    if (!anyModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsLocationModalOpen(false);
        setIsPaymentModalOpen(false);
        setIsFavoritesOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    anyModalOpen,
    setIsLocationModalOpen,
    setIsPaymentModalOpen,
    setIsFavoritesOpen,
  ]);

  const deliveryInfo = getDeliveryPromise(department, true);

  return (
    <>
      {/* 1. Department / Shipping Location Modal */}
      <AnimatePresence>
        {isLocationModalOpen && (
          <div
            onClick={() => setIsLocationModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D11]/55 p-4 backdrop-blur-[2px]"
            role="dialog"
            aria-modal="true"
            aria-label="Elegí tu departamento de entrega"
          >
            <m.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[500px] overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-black/[0.07] px-5 py-4">
                <div className="flex items-center gap-2">
                  <MapPin className="size-5 text-[#0077C2]" />
                  <h2 className="font-display text-base font-bold text-[#0B0D11]">
                    Elegí dónde recibir tus camisetas
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsLocationModalOpen(false)}
                  aria-label="Cerrar selector de departamento"
                  className="grid size-8 place-items-center rounded-full text-neutral-500 transition hover:bg-neutral-100 hover:text-[#0B0D11]"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="p-5">
                <p className="mb-3 text-xs text-neutral-600">
                  Seleccioná tu departamento en Uruguay para calcular los plazos de entrega por DAC, Mirtrans o Correo Uruguayo:
                </p>
                <div className="grid max-h-[290px] grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
                  {URUGUAY_DEPARTMENTS.map((dep) => {
                    const isSelected = dep === department;
                    return (
                      <button
                        key={dep}
                        type="button"
                        onClick={() => {
                          setDepartment(dep);
                          setIsLocationModalOpen(false);
                        }}
                        className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                          isSelected
                            ? "border-[#0077C2] bg-[#E0F4FD] text-[#0077C2]"
                            : "border-neutral-200 bg-white text-[#0B0D11] hover:border-[#24B3F0]"
                        }`}
                      >
                        <span className="truncate">{dep}</span>
                        {isSelected && <Check className="size-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                  <strong>{department}:</strong> {deliveryInfo.headline} —{" "}
                  {deliveryInfo.subtext}
                </div>
              </div>
            </m.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2. Payment Methods & Garantía GOLTEX.uy Modal */}
      <AnimatePresence>
        {isPaymentModalOpen && (
          <div
            onClick={() => setIsPaymentModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D11]/55 p-4 backdrop-blur-[2px]"
            role="dialog"
            aria-modal="true"
            aria-label="Medios de pago y Garantía GOLTEX.uy"
          >
            <m.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[540px] overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-black/[0.07] px-5 py-4">
                <div className="flex items-center gap-2">
                  <CreditCard className="size-5 text-[#0077C2]" />
                  <h2 className="font-display text-base font-bold text-[#0B0D11]">
                    Medios de pago y Garantía GOLTEX.uy
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPaymentModalOpen(false)}
                  aria-label="Cerrar medios de pago"
                  className="grid size-8 place-items-center rounded-full text-neutral-500 transition hover:bg-neutral-100 hover:text-[#0B0D11]"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="space-y-3 p-5">
                {PAYMENT_METHODS_INFO.map((pm) => (
                  <div
                    key={pm.title}
                    className="rounded-xl border border-black/[0.06] bg-[#FAFAFB] p-3.5"
                  >
                    <p className="text-sm font-bold text-[#0B0D11]">{pm.title}</p>
                    <p className="mt-0.5 text-xs font-semibold text-[#0E9F6E]">
                      {pm.subtitle}
                    </p>
                    <p className="mt-1 text-xs text-neutral-600">{pm.detail}</p>
                  </div>
                ))}

                <div className="flex items-center gap-2.5 pt-2 text-xs text-neutral-600">
                  <ShieldCheck className="size-4 shrink-0 text-[#0E9F6E]" />
                  <span>
                    Todos los precios están expresados en pesos uruguayos ($U) con revisión real previa a la transferencia.
                  </span>
                </div>
              </div>
            </m.div>
          </div>
        )}
      </AnimatePresence>

      {/* 3. Quick Favorites Slide-over Panel */}
      <AnimatePresence>
        {isFavoritesOpen && (
          <div
            onClick={() => setIsFavoritesOpen(false)}
            className="fixed inset-0 z-50 flex justify-end bg-[#0B0D11]/55 backdrop-blur-[2px]"
            role="dialog"
            aria-modal="true"
            aria-label="Tus camisetas favoritas"
          >
            <m.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.3, ease: EASE_DRAWER }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-full max-w-[420px] flex-col bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-black/[0.07] px-5 py-4">
                <div className="flex items-center gap-2">
                  <Heart className="size-5 fill-[#24B3F0] text-[#0077C2]" />
                  <h2 className="font-display text-base font-bold text-[#0B0D11]">
                    Favoritos ({favoriteProducts.length})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsFavoritesOpen(false)}
                  aria-label="Cerrar favoritos"
                  className="grid size-8 place-items-center rounded-full border border-neutral-200 text-neutral-500 hover:bg-neutral-100"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto p-5">
                {favoriteProducts.length === 0 ? (
                  <div className="py-14 text-center text-sm text-neutral-500">
                    Todavía no guardaste camisetas en favoritos. Tocá el corazón en cualquier camiseta para verla acá.
                  </div>
                ) : (
                  favoriteProducts.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 rounded-xl border border-black/[0.06] bg-white p-3"
                    >
                      <Link
                        href={`/${item.category}/${item.slug}`}
                        onClick={() => setIsFavoritesOpen(false)}
                        className="size-16 shrink-0 overflow-hidden rounded-lg"
                      >
                        <JerseyVisual product={item} imgClassName="p-1" />
                      </Link>
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/${item.category}/${item.slug}`}
                          onClick={() => setIsFavoritesOpen(false)}
                          className="line-clamp-2 text-xs font-bold text-[#0B0D11] hover:text-[#0077C2]"
                        >
                          {item.title}
                        </Link>
                        <p className="mt-1 font-display text-sm font-bold text-[#0B0D11] tabular">
                          {item.price > 0
                            ? formatUYU(item.price)
                            : "Consultar precio"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void toggleWishlist(item.id)}
                        aria-label={`Quitar ${item.title} de favoritos`}
                        className="rounded-lg p-1.5 text-neutral-400 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              <div className="border-t border-black/[0.07] p-4">
                <Link
                  href="/wishlist"
                  onClick={() => setIsFavoritesOpen(false)}
                  className="block w-full rounded-xl bg-[#0B0D11] py-2.5 text-center text-xs font-bold text-white transition hover:bg-neutral-800"
                >
                  Ver página completa de favoritos
                </Link>
              </div>
            </m.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

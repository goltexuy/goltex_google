"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, m } from "motion/react";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreProvider";
import {
  formatPersonalizationLabel,
  formatUYU,
  FREE_SHIPPING_THRESHOLD,
  getCartLineKey,
} from "@/lib/uruguay/shipping";
import { JerseyVisual } from "@/components/store/JerseyVisual";
import { EASE_DRAWER, EASE_OUT } from "@/lib/motion";

export function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    isCartOpen,
    closeCart,
    updateCartQty,
    removeFromCart,
  } = useStore();

  useEffect(() => {
    if (!isCartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isCartOpen, closeCart]);

  const missingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);
  const freeProgress = Math.min(
    100,
    Math.round((cartSubtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Tu carrito GOLTEX.uy"
        >
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: EASE_OUT }}
            onClick={closeCart}
            className="fixed inset-0 bg-[#0B0D11]/55 backdrop-blur-[2px]"
          />

          <m.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.32, ease: EASE_DRAWER }}
            className="relative z-10 flex h-full w-full max-w-[430px] flex-col bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-black/[0.07] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="grid size-9 place-items-center rounded-xl bg-[#0B0D11] text-[#24B3F0]">
                  <ShoppingBag className="size-4" />
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-[#0B0D11]">
                    Tu carrito
                  </h2>
                  <p className="text-xs text-neutral-500">
                    {cartCount} {cartCount === 1 ? "camiseta" : "camisetas"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Cerrar carrito"
                className="press grid size-9 place-items-center rounded-full border border-neutral-200 text-neutral-600 transition hover:bg-neutral-100 hover:text-[#0B0D11]"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Free shipping indicator */}
            {cart.length > 0 && (
              <div className="border-b border-black/[0.06] bg-[#FAFAFB] px-5 py-3">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="flex items-center gap-1.5 text-[#0B0D11]">
                    <Truck className="size-3.5 text-[#0077C2]" />
                    {missingForFree === 0
                      ? "¡Tenés envío sin costo desbloqueado!"
                      : `Te faltan ${formatUYU(missingForFree)} para envío sin costo`}
                  </span>
                  <span className="text-[#0E9F6E] tabular">{freeProgress}%</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-neutral-200">
                  <m.div
                    initial={false}
                    animate={{ width: `${freeProgress}%` }}
                    transition={{ duration: 0.35, ease: EASE_OUT }}
                    className={`h-full rounded-full ${
                      missingForFree === 0 ? "bg-[#0E9F6E]" : "bg-[#24B3F0]"
                    }`}
                  />
                </div>
              </div>
            )}

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="grid size-14 place-items-center rounded-2xl bg-[#F3F5F8] text-[#0077C2]">
                    <ShoppingBag className="size-7" />
                  </div>
                  <p className="mt-4 font-display text-base font-bold text-[#0B0D11]">
                    Tu carrito está vacío
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-neutral-500">
                    Sumá camisetas de Fútbol Uruguayo, Selecciones, Europa o Retro con envíos a los 19 departamentos.
                  </p>
                  <Link
                    href="/products"
                    onClick={closeCart}
                    className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-[#0B0D11] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-neutral-800"
                  >
                    Explorar camisetas
                    <ArrowRight className="size-3.5 text-[#24B3F0]" />
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {cart.map((item) => {
                    const customLabel = formatPersonalizationLabel(
                      item.customName,
                      item.customNumber
                    );
                    return (
                      <div
                        key={getCartLineKey(
                          item.productId,
                          item.size,
                          item.customName,
                          item.customNumber
                        )}
                        className="flex gap-3 rounded-xl border border-black/[0.06] bg-white p-3"
                      >
                        <Link
                          href={`/${item.category}/${item.slug}`}
                          onClick={closeCart}
                          className="size-20 shrink-0 overflow-hidden rounded-lg"
                        >
                          <JerseyVisual
                            product={{
                              id: item.productId,
                              title: item.title,
                              images: item.image ? [item.image] : [],
                            }}
                            imgClassName="p-1.5"
                          />
                        </Link>
                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/${item.category}/${item.slug}`}
                            onClick={closeCart}
                            className="line-clamp-2 text-xs font-semibold leading-snug text-[#0B0D11] hover:text-[#0077C2]"
                          >
                            {item.title}
                          </Link>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-neutral-500">
                            <span>
                              Talle: <strong className="text-[#0B0D11]">{item.size}</strong>
                            </span>
                            {customLabel && (
                              <span className="rounded bg-[#E0F4FD] px-1.5 py-0.5 text-[10px] font-bold text-[#0077C2]">
                                Dorso: {customLabel}
                              </span>
                            )}
                          </div>
                          <div className="mt-2.5 flex items-center justify-between gap-2">
                            <div className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-1.5 py-0.5">
                              <button
                                type="button"
                                onClick={() =>
                                  void updateCartQty(
                                    item.productId,
                                    item.size,
                                    item.quantity - 1,
                                    item.customName,
                                    item.customNumber
                                  )
                                }
                                aria-label="Restar unidad"
                                className="grid size-6 place-items-center rounded text-neutral-700 hover:bg-neutral-100"
                              >
                                <Minus className="size-3" />
                              </button>
                              <span className="w-5 text-center text-xs font-bold tabular">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  void updateCartQty(
                                    item.productId,
                                    item.size,
                                    item.quantity + 1,
                                    item.customName,
                                    item.customNumber
                                  )
                                }
                                aria-label="Sumar unidad"
                                className="grid size-6 place-items-center rounded text-neutral-700 hover:bg-neutral-100"
                              >
                                <Plus className="size-3" />
                              </button>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="font-display text-sm font-bold text-[#0B0D11] tabular">
                                {formatUYU(item.unitPrice * item.quantity)}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  void removeFromCart(
                                    item.productId,
                                    item.size,
                                    item.customName,
                                    item.customNumber
                                  )
                                }
                                aria-label="Quitar del carrito"
                                className="grid size-7 place-items-center rounded-lg text-neutral-400 transition hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 className="size-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="border-t border-black/[0.08] bg-[#FAFAFB] px-5 py-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-medium text-neutral-600">
                    Subtotal
                  </span>
                  <span className="font-display text-xl font-bold text-[#0B0D11] tabular">
                    {formatUYU(cartSubtotal)}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-neutral-500">
                  Aplicá cupones (`GOLTEX10` / `CELESTE15`) y elegí tu envío en el siguiente paso.
                </p>
                <div className="mt-3.5 grid gap-2">
                  <Link
                    href="/cart"
                    onClick={closeCart}
                    className="press flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B0D11] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-neutral-800"
                  >
                    Finalizar compra
                    <ArrowRight className="size-4 text-[#24B3F0]" />
                  </Link>
                  <button
                    type="button"
                    onClick={closeCart}
                    className="w-full rounded-xl border border-neutral-300 bg-white py-2.5 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-50"
                  >
                    Seguir explorando
                  </button>
                </div>
              </div>
            )}
          </m.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

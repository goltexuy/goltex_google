"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, m } from "motion/react";
import { ChevronDown, CreditCard, MessageCircle, Truck } from "lucide-react";
import { EASE_OUT } from "@/lib/motion";

const FAQ_ITEMS = [
  {
    q: "¿Son camisetas oficiales?",
    a: "No, y preferimos decírtelo de frente. No son productos oficiales ni licenciados por los clubes. Son camisetas de muy buena calidad, con escudo y número bien terminados, a una fracción del precio de una oficial. Antes de pagar te mandamos fotos y video reales de la tuya, así sabés exactamente qué recibís.",
  },
  {
    q: "¿Qué diferencia hay entre Versión Jugador y Versión Hincha?",
    a: "La Versión Hincha tiene corte clásico y tela respirable pensada para uso diario. La Versión Jugador es más entallada al cuerpo, con tela técnica liviana y detalles termosellados.",
  },
  {
    q: "¿Cómo sé que la calidad es buena?",
    a: "Antes de que transfieras o coordines el pago, te enviamos fotos y video reales de tu camiseta para que verifiques tela, escudo, costuras y talle.",
  },
  {
    q: "¿Por qué son más accesibles que en una tienda oficial?",
    a: "Trabajamos directo con importación y pedidos por encargo, sin intermediarios ni locales comerciales costosos, lo que nos permite mantener precios accesibles.",
  },
  {
    q: "¿La puedo personalizar?",
    a: "Sí, podés consultar por disponibilidad de dorsal y estampado en modelos por encargo a través de @goltex.uy.",
  },
  {
    q: "¿Hacen envíos al Interior?",
    a: "Sí, enviamos a los 19 departamentos de Uruguay por DAC, Mirtrans y Correo Uruguayo con seguimiento.",
  },
  {
    q: "¿Cómo pago?",
    a: "Aceptamos transferencia bancaria, tarjetas hasta 12 cuotas, Mercado Pago y efectivo a coordinar luego de confirmar stock y talle.",
  },
  {
    q: "¿Tienen otros deportes?",
    a: "Nuestro foco principal es fútbol (uruguayo, selecciones, clubes europeos y retro), pero podés consultarnos por encargo para otros modelos.",
  },
];

export function Footer() {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  return (
    <footer className="mt-16 border-t border-white/10 bg-[#0B0D11] text-neutral-300">
      <div className="mx-auto max-w-[1240px] px-4 py-12 sm:px-5">
        {/* GOLTEX.uy 3-Column Trust Section */}
        <div className="grid gap-6 border-b border-white/10 pb-10 md:grid-cols-3">
          <div className="flex items-start gap-3.5">
            <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/[0.06] text-[#24B3F0]">
              <Truck className="size-5" />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold text-white">
                Montevideo e Interior
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-neutral-400">
                Retiro o cadetería en Montevideo y envíos a los 19 departamentos por DAC, Mirtrans y Correo Uruguayo.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/[0.06] text-[#24B3F0]">
              <CreditCard className="size-5" />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold text-white">
                Medios de pago flexibles
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-neutral-400">
                Transferencia bancaria, Mercado Pago, tarjetas en hasta 12 cuotas o efectivo a coordinar.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/[0.06] text-[#24B3F0]">
              <MessageCircle className="size-5" />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold text-white">
                Confirmación directa @goltex.uy
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-neutral-400">
                Confirmamos stock, talle, fotos reales y envío antes de coordinar pago.
              </p>
            </div>
          </div>
        </div>

        {/* Preguntas Frecuentes Accordion */}
        <section
          aria-labelledby="footer-faq-heading"
          className="border-b border-white/10 py-10"
        >
          <div className="mx-auto max-w-[820px]">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#24B3F0]">
              Claridad total
            </span>
            <h2
              id="footer-faq-heading"
              className="mt-0.5 font-display text-xl font-bold text-white"
            >
              Preguntas frecuentes
            </h2>
            <p className="mt-1 text-xs text-neutral-400">
              Respuestas claras sobre calidad, versiones, envíos y medios de pago en Uruguay.
            </p>

            <div className="mt-5 divide-y divide-white/10 border-y border-white/10">
              {FAQ_ITEMS.map((item, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                      className="flex w-full items-center justify-between gap-4 py-3.5 text-left text-sm font-semibold text-white transition hover:text-[#24B3F0]"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`size-4 shrink-0 text-neutral-400 transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-[#24B3F0]" : ""
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <m.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2, ease: EASE_OUT }}
                          className="overflow-hidden"
                        >
                          <p className="max-w-[68ch] pb-4 text-xs leading-relaxed text-neutral-300">
                            {item.a}
                          </p>
                        </m.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Brand + Structured Navigation */}
        <div className="grid gap-8 border-b border-white/10 py-9 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <img
                src="/logos/logo_horizontal_texto_blanco.webp"
                alt="GOLTEX.uy"
                className="h-9 w-auto object-contain"
              />
            </Link>
            <p className="text-xs leading-relaxed text-neutral-400">
              Camisetas de fútbol uruguayo, selecciones, clubes europeos y ediciones retro con envíos a los 19 departamentos.
            </p>
            <a
              href="https://instagram.com/goltex.uy"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-xs font-bold text-[#24B3F0] hover:underline"
            >
              Instagram @goltex.uy
            </a>
          </div>

          <div>
            <p className="font-display text-xs font-bold uppercase tracking-wider text-white">
              Colecciones
            </p>
            <ul className="mt-3 space-y-2 text-xs text-neutral-400">
              <li>
                <Link href="/futbol-uruguayo" className="transition hover:text-[#24B3F0]">
                  Fútbol Uruguayo
                </Link>
              </li>
              <li>
                <Link href="/selecciones" className="transition hover:text-[#24B3F0]">
                  Selecciones
                </Link>
              </li>
              <li>
                <Link href="/clubes-europeos" className="transition hover:text-[#24B3F0]">
                  Clubes Europeos
                </Link>
              </li>
              <li>
                <Link href="/retro" className="transition hover:text-[#24B3F0]">
                  Retro y Colección
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-display text-xs font-bold uppercase tracking-wider text-white">
              Catálogo
            </p>
            <ul className="mt-3 space-y-2 text-xs text-neutral-400">
              <li>
                <Link href="/products" className="transition hover:text-[#24B3F0]">
                  Todas las camisetas
                </Link>
              </li>
              <li>
                <Link href="/new-in" className="transition hover:text-[#24B3F0]">
                  Entrega inmediata
                </Link>
              </li>
              <li>
                <Link href="/search" className="transition hover:text-[#24B3F0]">
                  Buscador avanzado
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-display text-xs font-bold uppercase tracking-wider text-white">
              Tu Cuenta
            </p>
            <ul className="mt-3 space-y-2 text-xs text-neutral-400">
              <li>
                <Link href="/orders" className="transition hover:text-[#24B3F0]">
                  Mis compras y seguimiento
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="transition hover:text-[#24B3F0]">
                  Mis favoritos
                </Link>
              </li>
              <li>
                <Link href="/cart" className="transition hover:text-[#24B3F0]">
                  Mi carrito
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-3 text-xs text-neutral-500 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <img
              src="/logos/circular_celeste_blanco.webp"
              alt="GOLTEX.uy"
              className="size-6 rounded-full object-cover"
            />
            <span>
              © 2026 GOLTEX.uy · Camisetas de Fútbol · Montevideo, Uruguay · Precios en $U
            </span>
          </div>
          <span>Cupones activos: GOLTEX10 · CELESTE15</span>
        </div>
      </div>
    </footer>
  );
}

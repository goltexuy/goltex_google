"use client";

import React from "react";
import { Camera, MessageCircle, Truck } from "lucide-react";

const TRUST_PILLARS = [
  {
    icon: Camera,
    title: "Fotos y video reales",
    detail: "Ves tela, escudo, dorsal y medidas reales antes de transferir.",
  },
  {
    icon: MessageCircle,
    title: "Confirmación directa",
    detail: "Coordinamos stock, talle y promociones por @goltex.uy / WhatsApp.",
  },
  {
    icon: Truck,
    title: "Envíos a todo Uruguay",
    detail: "Cadetería en Montevideo y DAC, Mirtrans o Correo Uruguayo al Interior.",
  },
];

export function BrandTrustPanel({ compact = false }: { compact?: boolean }) {
  return (
    <div className="rounded-2xl border border-black/[0.07] bg-white p-5 shadow-float">
      <div className="flex items-center gap-3.5">
        <div className="relative shrink-0">
          <img
            src="/logos/circular_celeste_blanco.webp"
            alt="Sello oficial GOLTEX.uy"
            className="size-12 rounded-full border border-black/10 object-cover shadow-sm"
          />
        </div>
        <div>
          <span className="inline-flex items-center rounded-full bg-[#24B3F0]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0064A6]">
            GOLTEX.uy · Camisetas de Fútbol
          </span>
          <h3 className="mt-1 font-display text-base font-bold text-[#0B0D11]">
            Transparencia GOLTEX.uy
          </h3>
          <p className="text-xs text-neutral-600">
            Atención directa en Montevideo y envíos a los 19 departamentos.
          </p>
        </div>
      </div>

      <div
        className={`mt-4 grid gap-2.5 ${
          compact ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-3 lg:grid-cols-1"
        }`}
      >
        {TRUST_PILLARS.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <div
              key={pillar.title}
              className="flex items-start gap-3 rounded-xl border border-black/[0.05] bg-[#FAFAFB] px-3.5 py-2.5"
            >
              <div className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-[#0B0D11] text-[#24B3F0]">
                <Icon className="size-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#0B0D11]">
                  {pillar.title}
                </p>
                <p className="text-[11px] leading-snug text-neutral-600">
                  {pillar.detail}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

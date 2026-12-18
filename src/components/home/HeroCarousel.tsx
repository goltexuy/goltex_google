"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import { AnimatePresence, m } from "motion/react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { EASE_OUT } from "@/lib/motion";
import { formatUYU } from "@/lib/uruguay/shipping";
import type { HeroBanner } from "@/types/store";

interface SlideItem {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  bannerImage: string;
  productHref: string;
  productImage: string;
  productLabel: string;
  productPrice: number;
}

const DEFAULT_SLIDES: SlideItem[] = [
  {
    id: "slide-celeste",
    badge: "GOLTEX.uy · CAMISETAS DE FÚTBOL EN URUGUAY",
    title: "CAMISETAS PARA CANCHA, TRIBUNA Y CALLE",
    subtitle:
      "Fútbol uruguayo, selecciones, clubes europeos y joyas retro. Te enviamos fotos y video reales antes de transferir.",
    ctaLabel: "Explorar catálogo",
    ctaHref: "/products",
    secondaryLabel: "Entrega inmediata",
    secondaryHref: "/new-in",
    bannerImage: "/images/hero-jerseys-campaign.jpg",
    productHref: "/selecciones/uruguay-2026",
    productImage: "/catalog/uruguay-2026/01.webp",
    productLabel: "Uruguay 2026 · Versión Jugador",
    productPrice: 2200,
  },
  {
    id: "slide-uruguayo",
    badge: "FÚTBOL URUGUAYO · STOCK EN MONTEVIDEO",
    title: "LA CELESTE, PEÑAROL Y NACIONAL",
    subtitle:
      "Ediciones actuales y aniversario con retiro en Montevideo o envío por DAC, Mirtrans y Correo Uruguayo a los 19 departamentos.",
    ctaLabel: "Ver Fútbol Uruguayo",
    ctaHref: "/futbol-uruguayo",
    secondaryLabel: "Ver Selecciones",
    secondaryHref: "/selecciones",
    bannerImage: "/images/banner-futbol-uruguayo.jpg",
    productHref: "/futbol-uruguayo/penarol-curcc-2026-aniversario-1891",
    productImage: "/catalog/penarol-curcc-2026-aniversario-1891/01.webp",
    productLabel: "Peñarol CURCC 2026 Aniversario",
    productPrice: 2100,
  },
  {
    id: "slide-europa",
    badge: "CLUBES EUROPEOS Y RETRO · DORSALES ICÓNICOS",
    title: "GIGANTES DE EUROPA Y CLÁSICOS RETRO",
    subtitle:
      "Real Madrid, Manchester United, Barcelona, Liverpool y más en Versión Jugador, Hincha y Edición Retro.",
    ctaLabel: "Ver Retro y Colección",
    ctaHref: "/retro",
    secondaryLabel: "Clubes Europeos",
    secondaryHref: "/clubes-europeos",
    bannerImage: "/images/banner-clubes-europeos.jpg",
    productHref: "/retro/manchester-united-1993-1995-cantona-7",
    productImage: "/catalog/manchester-united-1993-1995-cantona-7/01.webp",
    productLabel: "Man United 93/95 · Cantona #7",
    productPrice: 2200,
  },
];

export function HeroCarousel({
  initialBanners = [],
}: {
  initialBanners?: HeroBanner[];
}) {
  const slides = useMemo<SlideItem[]>(() => {
    if (initialBanners.length > 0) {
      return initialBanners.map((b, idx) => {
        const fallback = DEFAULT_SLIDES[idx % DEFAULT_SLIDES.length];
        const categoryHref =
          b.targetUrl?.trim() ||
          (b.filterCategory && b.filterCategory !== "todos"
            ? `/${b.filterCategory}`
            : "/products");
        return {
          id: b.id,
          badge: b.kicker || fallback.badge,
          title: b.headline,
          subtitle: b.subheadline || fallback.subtitle,
          ctaLabel: b.ctaLabel || "Explorar catálogo",
          ctaHref: categoryHref,
          secondaryLabel: fallback.secondaryLabel,
          secondaryHref: fallback.secondaryHref,
          bannerImage: b.imageUrl || fallback.bannerImage,
          productHref: fallback.productHref,
          productImage: fallback.productImage,
          productLabel: fallback.productLabel,
          productPrice: fallback.productPrice,
        };
      });
    }
    return DEFAULT_SLIDES;
  }, [initialBanners]);

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, duration: 28 });
  const [slideIdx, setSlideIdx] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSlideIdx(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  useEffect(() => {
    if (heroPaused || !emblaApi || slides.length <= 1) return;
    const id = window.setInterval(() => {
      emblaApi.scrollNext();
    }, 6500);
    return () => window.clearInterval(id);
  }, [heroPaused, emblaApi, slides.length]);

  const slide = slides[slideIdx] ?? slides[0];

  return (
    <section
      aria-label="Campañas destacadas GOLTEX.uy"
      className="relative overflow-hidden bg-[#0B0D11] text-white"
      onMouseEnter={() => setHeroPaused(true)}
      onMouseLeave={() => setHeroPaused(false)}
      onFocusCapture={() => setHeroPaused(true)}
      onBlurCapture={() => setHeroPaused(false)}
    >
      {/* Background Embla Track */}
      <div
        ref={emblaRef}
        className="pointer-events-none absolute inset-0 overflow-hidden opacity-35"
      >
        <div className="flex h-full">
          {slides.map((s) => (
            <div key={s.id} className="relative h-full min-w-0 flex-[0_0_100%]">
              <img
                src={s.bannerImage}
                alt={s.title}
                className="h-full w-full object-cover object-center select-none"
                draggable={false}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B0D11] via-[#0B0D11]/88 to-[#0B0D11]/45" />
      <div className="goltex-grid-bg pointer-events-none absolute inset-0 opacity-45" />

      <div className="relative mx-auto max-w-[1240px] px-4 pb-8 pt-7 sm:px-5 sm:pb-10 sm:pt-10">
        <div className="mb-6 flex items-center justify-between gap-4">
          <img
            src="/logos/logo_horizontal_texto_blanco.webp"
            alt="GOLTEX.uy"
            className="h-7 w-auto object-contain opacity-95 sm:h-8"
          />
          <span className="hidden items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1 text-[11px] font-semibold text-neutral-200 sm:inline-flex">
            <img
              src="/logos/circular_invertido_negro_blanco.webp"
              alt=""
              className="size-4 rounded-full object-cover"
            />
            Pesos uruguayos ($U) · 19 departamentos
          </span>
        </div>

        <AnimatePresence mode="wait">
          <m.div
            key={slide.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.32, ease: EASE_OUT }}
            className="grid items-center gap-8 md:grid-cols-[1.2fr_0.8fr]"
          >
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-[#24B3F0]/15 px-3 py-1 font-display text-[11px] font-bold tracking-wider text-[#24B3F0]">
                <span className="size-1.5 rounded-full bg-[#24B3F0]" />
                {slide.badge}
              </span>

              <h1 className="mt-4 font-display text-3xl font-bold leading-[1.06] tracking-tight text-white sm:text-5xl">
                {slide.title}
              </h1>

              <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-neutral-200 sm:text-base">
                {slide.subtitle}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href={slide.ctaHref}
                  className="press inline-flex items-center gap-2 rounded-xl bg-[#24B3F0] px-5 py-3 text-sm font-bold text-[#0B0D11] shadow-sm transition hover:bg-[#49C2F4]"
                >
                  {slide.ctaLabel}
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href={slide.secondaryHref}
                  className="press inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/[0.08] px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/[0.15]"
                >
                  {slide.secondaryLabel}
                </Link>
              </div>
            </div>

            <Link
              href={slide.productHref}
              className="group mx-auto hidden w-full max-w-[310px] flex-col overflow-hidden rounded-2xl border border-white/15 bg-white text-[#0B0D11] shadow-hero transition hover:-translate-y-1 md:flex"
            >
              <div className="aspect-[4/3] w-full bg-[#F3F5F8] p-4">
                <img
                  src={slide.productImage}
                  alt={slide.productLabel}
                  className="h-full w-full object-contain transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-black/[0.06] px-4 py-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#0077C2]">
                    Destacada del catálogo
                  </p>
                  <p className="truncate text-sm font-bold text-[#0B0D11]">
                    {slide.productLabel}
                  </p>
                </div>
                <span className="shrink-0 font-display text-sm font-bold text-[#0B0D11] tabular">
                  {formatUYU(slide.productPrice)}
                </span>
              </div>
            </Link>
          </m.div>
        </AnimatePresence>

        {/* Live Progress Dots + Controls */}
        <div className="mt-8 flex items-center justify-between gap-4 border-t border-white/10 pt-4">
          <div className="flex items-center gap-2">
            {slides.map((s, idx) => {
              const isActive = idx === slideIdx;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => emblaApi?.scrollTo(idx)}
                  aria-label={`Ver slide ${idx + 1}: ${s.badge}`}
                  aria-current={isActive ? "true" : undefined}
                  className={`relative h-2 overflow-hidden rounded-full transition-all duration-300 ${
                    isActive
                      ? "w-10 bg-white/25"
                      : "w-3 bg-white/30 hover:bg-white/60"
                  }`}
                >
                  {isActive && (
                    <span
                      key={`${s.id}-${heroPaused ? "paused" : "play"}`}
                      className={`absolute inset-0 rounded-full bg-[#24B3F0] ${
                        heroPaused ? "" : "hero-dot-progress"
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => emblaApi?.scrollPrev()}
              aria-label="Slide anterior"
              className="grid size-8 place-items-center rounded-full border border-white/15 bg-white/[0.08] text-white transition hover:bg-white/15"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => emblaApi?.scrollNext()}
              aria-label="Siguiente slide"
              className="grid size-8 place-items-center rounded-full border border-white/15 bg-white/[0.08] text-white transition hover:bg-white/15"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

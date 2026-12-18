"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { m } from "motion/react";
import {
  ArrowRight,
  Camera,
  Check,
  Copy,
  CreditCard,
  MapPin,
  Search,
  Tag,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/context/StoreProvider";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { PromoWideBanner } from "@/components/home/PromoWideBanner";
import { ProductCard } from "@/components/store/ProductCard";
import { BrandTrustPanel } from "@/components/store/BrandTrustPanel";
import { PickupPointsMap } from "@/components/maps/PickupPointsMap";
import {
  Reveal,
  StaggerItem,
  StaggerList,
} from "@/components/motion/MotionPrimitives";
import { EASE_OUT } from "@/lib/motion";
import { COUPON_LIST } from "@/lib/uruguay/shipping";
import {
  CATEGORY_LABELS,
  type HeroBanner,
  type PickupPoint,
  type ProductCategory,
} from "@/types/store";

const COLLECTIONS: {
  slug: ProductCategory;
  image: string;
  tagline: string;
}[] = [
  {
    slug: "futbol-uruguayo",
    image: "/catalog/penarol-curcc-2026-aniversario-1891/01.webp",
    tagline: "Peñarol, Nacional y ediciones aniversario",
  },
  {
    slug: "selecciones",
    image: "/catalog/uruguay-2026/01.webp",
    tagline: "La Celeste, Argentina, España, Noruega y más",
  },
  {
    slug: "clubes-europeos",
    image: "/catalog/real-madrid-2026-valverde-8/01.webp",
    tagline: "Real Madrid, Manchester United, Liverpool, Inter Miami",
  },
  {
    slug: "retro",
    image: "/catalog/manchester-united-1993-1995-cantona-7/01.webp",
    tagline: "Dorsales históricos de los 80, 90 y 2000",
  },
];

type ShowcaseTab = "todos" | ProductCategory;

const SHOWCASE_TABS: { id: ShowcaseTab; label: string }[] = [
  { id: "todos", label: "Todas" },
  { id: "futbol-uruguayo", label: "Fútbol Uruguayo" },
  { id: "selecciones", label: "Selecciones" },
  { id: "clubes-europeos", label: "Clubes Europeos" },
  { id: "retro", label: "Retro y Colección" },
];

export function HomeClient({
  initialBanners = [],
}: {
  initialBanners?: HeroBanner[];
}) {
  const { products, productsLoading, department, setIsPaymentModalOpen } =
    useStore();
  const [activeTab, setActiveTab] = useState<ShowcaseTab>("todos");
  const [inlineSearch, setInlineSearch] = useState("");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [previewPickup, setPreviewPickup] = useState<PickupPoint | null>(null);

  const showcaseProducts = useMemo(() => {
    const q = inlineSearch.trim().toLowerCase();
    let base =
      activeTab === "todos"
        ? products
        : products.filter((p) => p.category === activeTab);
    if (q) {
      base = base.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          (p.team || "").toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          (p.season || "").toLowerCase().includes(q)
      );
    }
    return base.slice(0, 8);
  }, [products, activeTab, inlineSearch]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of products) {
      counts[p.category] = (counts[p.category] ?? 0) + 1;
    }
    return counts;
  }, [products]);

  const handleCopyCoupon = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      toast.success(`Cupón ${code} copiado. Pegalo al finalizar tu compra.`);
      setTimeout(
        () => setCopiedCode((prev) => (prev === code ? null : prev)),
        2200
      );
    } catch {
      toast.info(`Usá el código ${code} en tu carrito.`);
    }
  };

  return (
    <div className="pb-12">
      <HeroCarousel initialBanners={initialBanners} />

      <div className="mx-auto max-w-[1240px] space-y-12 px-4 pt-8 sm:px-5">
        {/* 4 Value Pillars */}
        <StaggerList className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Camera,
              title: "Fotos y video reales",
              desc: "Ves tela, escudo y talle antes de transferir.",
              href: "/products",
            },
            {
              icon: Tag,
              title: "Cualquier modelo",
              desc: "Stock inmediato o pedido por encargo.",
              href: "/new-in",
            },
            {
              icon: MapPin,
              title: "Los 19 departamentos",
              desc: `DAC, Mirtrans y Correo Uruguayo hacia ${department}.`,
              href: "#puntos-retiro",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <StaggerItem key={item.title}>
                <Link
                  href={item.href}
                  className="group flex h-full items-start gap-3.5 rounded-2xl border border-black/[0.06] bg-white p-4 shadow-float transition hover:-translate-y-0.5 hover:border-[#24B3F0]/50"
                >
                  <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#0B0D11] text-[#24B3F0] transition group-hover:scale-105">
                    <Icon className="size-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#0B0D11] group-hover:text-[#0077C2]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs leading-snug text-neutral-500">
                      {item.desc}
                    </p>
                  </div>
                </Link>
              </StaggerItem>
            );
          })}

          <StaggerItem>
            <button
              type="button"
              onClick={() => setIsPaymentModalOpen(true)}
              className="group flex h-full w-full items-start gap-3.5 rounded-2xl border border-black/[0.06] bg-white p-4 text-left shadow-float transition hover:-translate-y-0.5 hover:border-[#24B3F0]/50"
            >
              <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#0B0D11] text-[#24B3F0] transition group-hover:scale-105">
                <CreditCard className="size-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#0B0D11] group-hover:text-[#0077C2]">
                  Medios de pago locales
                </p>
                <p className="mt-0.5 text-xs leading-snug text-neutral-500">
                  Hasta 12 cuotas sin recargo, Mercado Pago o transferencia.
                </p>
              </div>
            </button>
          </StaggerItem>
        </StaggerList>

        {/* Promo Wide Banner */}
        <Reveal>
          <PromoWideBanner />
        </Reveal>

        {/* Dual Campaign Promo Banners */}
        <Reveal>
          <div className="grid gap-4 md:grid-cols-2">
            {[
              {
                kicker: "Fútbol Uruguayo · Stock en Montevideo",
                headline: "LA CELESTE, PEÑAROL Y NACIONAL",
                desc: "Ediciones de la temporada actual y aniversario con envíos a los 19 departamentos.",
                cta: "Ver Fútbol Uruguayo",
                href: "/futbol-uruguayo",
                image: "/images/banner-futbol-uruguayo.jpg",
              },
              {
                kicker: "Clubes Europeos · Temporada 2026",
                headline: "GIGANTES DE EUROPA 25/26",
                desc: "Real Madrid, Manchester United, Liverpool, Inter Miami y más en Versión Jugador y Fan.",
                cta: "Ver Clubes Europeos",
                href: "/clubes-europeos",
                image: "/images/banner-clubes-europeos.jpg",
              },
            ].map((b) => (
              <Link
                key={b.href}
                href={b.href}
                className="group relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-2xl border border-black/[0.08] bg-[#0B0D11] p-6 text-white shadow-float transition hover:-translate-y-0.5 hover:shadow-lift"
              >
                <img
                  src={b.image}
                  alt={b.headline}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-55 transition duration-500 group-hover:scale-[1.04]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B0D11]/95 via-[#0B0D11]/82 to-[#0B0D11]/20" />
                <div className="relative z-10 max-w-[330px]">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#24B3F0]">
                    {b.kicker}
                  </p>
                  <h3 className="mt-1.5 font-display text-2xl font-bold leading-tight text-white">
                    {b.headline}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-neutral-300">
                    {b.desc}
                  </p>
                </div>
                <div className="relative z-10 mt-4">
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#24B3F0] px-4 py-2 text-xs font-bold text-[#0B0D11] transition group-hover:bg-[#4CC3F5]">
                    {b.cta}
                    <ArrowRight className="size-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </Reveal>

        {/* 4 Jersey Collections Grid */}
        <Reveal>
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#0077C2]">
                Colecciones GOLTEX.uy
              </span>
              <h2 className="mt-0.5 font-display text-2xl font-bold tracking-tight text-[#0B0D11]">
                Explorá por colección
              </h2>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#0077C2] hover:underline"
            >
              Ver las {products.length || 42} camisetas
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {COLLECTIONS.map((cat) => {
              const count = categoryCounts[cat.slug] ?? 0;
              return (
                <Link
                  key={cat.slug}
                  href={`/${cat.slug}`}
                  className="group flex items-center justify-between gap-3 rounded-2xl border border-black/[0.06] bg-white p-4 shadow-float transition duration-200 hover:-translate-y-0.5 hover:border-[#24B3F0]/60 hover:shadow-lift"
                >
                  <div className="min-w-0">
                    <span className="inline-block rounded-full bg-[#F3F5F8] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-neutral-600">
                      {count > 0 ? `${count} modelos` : "Colección"}
                    </span>
                    <h3 className="mt-2 font-display text-base font-bold text-[#0B0D11] transition group-hover:text-[#0077C2]">
                      {CATEGORY_LABELS[cat.slug]}
                    </h3>
                    <p className="mt-0.5 line-clamp-2 text-xs text-neutral-500">
                      {cat.tagline}
                    </p>
                  </div>
                  <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-[#F3F5F8] p-1.5">
                    <img
                      src={cat.image}
                      alt={CATEGORY_LABELS[cat.slug]}
                      className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </Reveal>

        {/* Interactive Catalog Section */}
        <Reveal>
          <section id="catalogo-camisetas" className="scroll-mt-24">
            <div className="mb-4 flex flex-col justify-between gap-3 lg:flex-row lg:items-end">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#0077C2]">
                  Stock actualizado · $U
                </span>
                <h2 className="mt-0.5 font-display text-2xl font-bold tracking-tight text-[#0B0D11]">
                  {activeTab === "todos"
                    ? "Catálogo GOLTEX.uy"
                    : CATEGORY_LABELS[activeTab]}
                </h2>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-neutral-500" />
                  <input
                    type="search"
                    value={inlineSearch}
                    onChange={(e) => setInlineSearch(e.target.value)}
                    placeholder="Filtrar por equipo o dorsal..."
                    className="h-9 w-full rounded-xl border border-black/[0.08] bg-white pl-8 pr-3 text-xs text-[#0B0D11] outline-none focus:border-[#0077C2] sm:w-52"
                  />
                </div>

                <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-xl border border-black/[0.06] bg-white p-1">
                  {SHOWCASE_TABS.map((t) => {
                    const selected = activeTab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setActiveTab(t.id)}
                        className={`relative shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                          selected
                            ? "text-white"
                            : "text-neutral-600 hover:text-[#0B0D11]"
                        }`}
                      >
                        {selected && (
                          <m.span
                            layoutId="home-showcase-tab"
                            transition={{ duration: 0.22, ease: EASE_OUT }}
                            className="absolute inset-0 rounded-lg bg-[#0B0D11]"
                          />
                        )}
                        <span className="relative z-10">{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {productsLoading ? (
              <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-[360px] animate-pulse rounded-2xl border border-black/[0.05] bg-white p-4"
                  />
                ))}
              </div>
            ) : showcaseProducts.length === 0 ? (
              <div className="rounded-2xl border border-black/[0.07] bg-white p-10 text-center shadow-float">
                <p className="font-display text-base font-bold text-[#0B0D11]">
                  No encontramos camisetas con esa búsqueda
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setInlineSearch("");
                    setActiveTab("todos");
                  }}
                  className="mt-4 rounded-xl bg-[#0B0D11] px-4 py-2 text-xs font-bold text-white"
                >
                  Ver todas las camisetas
                </button>
              </div>
            ) : (
              <m.div
                key={`${activeTab}-${inlineSearch}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, ease: EASE_OUT }}
                className="grid grid-cols-2 gap-3.5 lg:grid-cols-4"
              >
                {showcaseProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </m.div>
            )}

            <div className="mt-6 flex justify-center">
              <Link
                href={activeTab === "todos" ? "/products" : `/${activeTab}`}
                className="press inline-flex items-center gap-2 rounded-xl bg-[#0B0D11] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-neutral-800"
              >
                <span>
                  {activeTab === "todos"
                    ? `Ver catálogo completo (${products.length || 42} camisetas)`
                    : `Ver todas en ${CATEGORY_LABELS[activeTab]}`}
                </span>
                <ArrowRight className="size-4 text-[#24B3F0]" />
              </Link>
            </div>
          </section>
        </Reveal>

        {/* GOLTEX.uy Transparency + Copyable Coupons */}
        <Reveal className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
          <BrandTrustPanel />

          <div className="flex flex-col justify-between rounded-2xl border border-black/[0.07] bg-white p-5 shadow-float">
            <div>
              <div className="flex items-center gap-2">
                <Tag className="size-4 text-[#0077C2]" />
                <span className="text-xs font-bold uppercase tracking-wider text-[#0077C2]">
                  Beneficios en tienda
                </span>
              </div>
              <h3 className="mt-1 font-display text-xl font-bold text-[#0B0D11]">
                Cupones activos hoy en GOLTEX.uy
              </h3>
              <p className="mt-1 text-xs text-neutral-600">
                Tocá un código para copiarlo al instante y aplicarlo al confirmar tu pedido.
              </p>

              <div className="mt-4 space-y-3">
                {COUPON_LIST.map((c) => {
                  const isCopied = copiedCode === c.code;
                  return (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => void handleCopyCoupon(c.code)}
                      className="flex w-full items-center justify-between gap-3 rounded-xl border border-dashed border-[#0077C2]/45 bg-[#F8FBFE] px-4 py-3 text-left transition hover:border-[#0077C2] hover:bg-sky-50/70"
                    >
                      <div>
                        <p className="font-display text-base font-bold tracking-tight text-[#0B0D11]">
                          {c.code}
                        </p>
                        <p className="text-xs text-neutral-600">{c.label}</p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                          isCopied
                            ? "bg-[#0E9F6E] text-white"
                            : "bg-[#0B0D11] text-white"
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="size-3.5" />
                            Copiado
                          </>
                        ) : (
                          <>
                            <Copy className="size-3.5 text-[#24B3F0]" />
                            Copiar
                          </>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <Link
              href="/new-in"
              className="mt-5 inline-flex items-center justify-between rounded-xl bg-[#0B0D11] px-4 py-3 text-xs font-bold text-white transition hover:bg-neutral-800"
            >
              <span>Ver camisetas con entrega inmediata en Montevideo</span>
              <ArrowRight className="size-4 text-[#24B3F0]" />
            </Link>
          </div>
        </Reveal>

        {/* Interactive Pickup Map */}
        <Reveal>
          <section
            id="puntos-retiro"
            className="scroll-mt-24 rounded-2xl border border-black/[0.07] bg-white p-5 shadow-float sm:p-6"
          >
            <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#0077C2]">
                  Cobertura en los 19 departamentos
                </span>
                <h2 className="mt-0.5 font-display text-xl font-bold text-[#0B0D11]">
                  Puntos de retiro y envíos en todo Uruguay
                </h2>
                <p className="text-sm text-neutral-600">
                  Buscá sucursales reales de Abitab o agencias DAC cerca tuyo para retirar tus camisetas sin costo.
                </p>
              </div>
              {previewPickup && (
                <span className="rounded-full bg-[#0B0D11] px-3.5 py-1.5 text-xs font-semibold text-white">
                  Elegido: {previewPickup.name}
                </span>
              )}
            </div>
            <PickupPointsMap
              department={department}
              selectedPoint={previewPickup}
              onSelectPoint={setPreviewPickup}
            />
          </section>
        </Reveal>
      </div>
    </div>
  );
}

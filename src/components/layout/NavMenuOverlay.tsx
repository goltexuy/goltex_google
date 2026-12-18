"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import {
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreProvider";
import { NavCurveUnderline, SplitTextHover } from "@/components/layout/SplitTextHover";
import { EASE_OUT } from "@/lib/motion";

interface NavMenuOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

const MENU_IMAGES_COL_1 = [
  {
    src: "/catalog/uruguay-2026/01.webp",
    alt: "Camiseta Uruguay 2026",
    label: "Selecciones",
    href: "/selecciones",
  },
  {
    src: "/catalog/nacional-2026/01.webp",
    alt: "Camiseta Nacional 2026",
    label: "Fútbol Uruguayo",
    href: "/futbol-uruguayo",
  },
];

const MENU_IMAGES_COL_2 = [
  {
    src: "/catalog/penarol-2026/01.webp",
    alt: "Camiseta Peñarol 2026",
    label: "Ediciones Oficiales",
    href: "/futbol-uruguayo",
  },
  {
    src: "/catalog/real-madrid-2026-valverde-8/01.webp",
    alt: "Camiseta Real Madrid Valverde #8",
    label: "Clubes Europeos",
    href: "/clubes-europeos",
  },
];

const PRIMARY_ITEMS = [
  { href: "/", label: "Inicio" },
  { href: "/products", label: "Catálogo completo" },
  { href: "/futbol-uruguayo", label: "Fútbol Uruguayo" },
  { href: "/selecciones", label: "Selecciones" },
  { href: "/clubes-europeos", label: "Clubes Europeos" },
  { href: "/retro", label: "Retro y Colección" },
  { href: "/new-in", label: "Entrega inmediata" },
];

export function NavMenuOverlay({ isOpen, onClose }: NavMenuOverlayProps) {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const {
    user,
    isAdmin,
    cartCount,
    department,
    openCart,
    setIsLocationModalOpen,
    ensureSignedIn,
  } = useStore();

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50"
          role="dialog"
          aria-modal="true"
          aria-label="Menú principal de GOLTEX.uy"
        >
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.3,
              ease: EASE_OUT,
            }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0B0D11]"
          />

          <m.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { clipPath: "ellipse(95% 0% at 50% 0%)", opacity: 1 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { clipPath: "ellipse(140% 120% at 50% 20%)", opacity: 1 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { clipPath: "ellipse(95% 0% at 50% 0%)", opacity: 0.98 }
            }
            transition={{
              duration: prefersReducedMotion ? 0 : 0.48,
              ease: EASE_OUT,
            }}
            className="relative z-10 h-full w-full overflow-y-auto bg-[#0B0D11] text-white"
          >
            {/* Top Bar */}
            <div className="mx-auto flex max-w-[1240px] items-center justify-between border-b border-white/10 px-4 py-3.5 sm:px-5">
              <Link
                href="/"
                onClick={onClose}
                className="flex items-center gap-2.5 text-left"
              >
                <img
                  src="/logos/circular_celeste_blanco.webp"
                  alt="Logo GOLTEX.uy"
                  className="size-10 rounded-full bg-white object-cover"
                />
                <span className="font-display text-xl font-bold tracking-tight text-white">
                  GOLTEX<span className="text-[#24B3F0]">.uy</span>
                </span>
              </Link>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    openCart();
                  }}
                  className="nav-split-trigger inline-flex items-center gap-2 rounded-xl bg-[#24B3F0] px-3.5 py-2 text-xs font-bold text-[#0B0D11] transition hover:bg-[#49C2F4]"
                >
                  <ShoppingBag className="size-4" />
                  <SplitTextHover text={`Carrito (${cartCount})`} />
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Cerrar menú"
                  className="grid size-10 place-items-center rounded-xl border border-white/20 text-white transition hover:border-[#24B3F0] hover:text-[#24B3F0]"
                >
                  <X className="size-5" />
                </button>
              </div>
            </div>

            {/* Editorial Grid: 2-Column Staggered Gallery + Kinetic Nav Links */}
            <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-10 px-4 py-8 sm:px-5 lg:grid-cols-12 lg:py-12">
              <div className="hidden grid-cols-2 gap-4 lg:col-span-5 lg:grid">
                <m.div
                  initial={prefersReducedMotion ? false : { y: 24, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.52, delay: 0.08, ease: EASE_OUT }}
                  className="space-y-4 pt-6"
                >
                  {MENU_IMAGES_COL_1.map((img) => (
                    <Link
                      key={img.src}
                      href={img.href}
                      onClick={onClose}
                      className="group relative block aspect-[4/5] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]"
                    >
                      <img
                        src={img.src}
                        alt={img.alt}
                        className="h-full w-full object-contain p-3 transition duration-500 ease-out group-hover:scale-105"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-3.5">
                        <p className="font-display text-xs font-bold text-[#24B3F0]">
                          {img.label}
                        </p>
                      </div>
                    </Link>
                  ))}
                </m.div>

                <m.div
                  initial={prefersReducedMotion ? false : { y: -18, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.52, delay: 0.14, ease: EASE_OUT }}
                  className="space-y-4"
                >
                  {MENU_IMAGES_COL_2.map((img) => (
                    <Link
                      key={img.src}
                      href={img.href}
                      onClick={onClose}
                      className="group relative block aspect-[4/5] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]"
                    >
                      <img
                        src={img.src}
                        alt={img.alt}
                        className="h-full w-full object-contain p-3 transition duration-500 ease-out group-hover:scale-105"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-3.5">
                        <p className="font-display text-xs font-bold text-[#24B3F0]">
                          {img.label}
                        </p>
                      </div>
                    </Link>
                  ))}
                </m.div>
              </div>

              <div className="flex flex-col justify-between gap-8 lg:col-span-7">
                <div>
                  <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.18em] text-[#24B3F0]">
                    Navegación · GOLTEX.uy
                  </p>
                  <nav aria-label="Colecciones GOLTEX.uy" className="grid gap-2.5 sm:grid-cols-2 sm:gap-4">
                    {PRIMARY_ITEMS.map((item) => {
                      const isActive =
                        pathname === item.href ||
                        (item.href !== "/" && pathname.startsWith(`${item.href}/`));
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={onClose}
                          data-active={isActive ? "true" : "false"}
                          className="nav-link-item nav-split-trigger group inline-flex flex-col items-start py-1 font-display text-2xl font-bold tracking-tight text-white transition hover:text-[#24B3F0] sm:text-3xl"
                        >
                          <SplitTextHover text={item.label} staggerMs={12} />
                          <NavCurveUnderline
                            className="mt-1 h-2 w-44 text-[#24B3F0]"
                            strokeWidth={5}
                          />
                        </Link>
                      );
                    })}
                  </nav>
                </div>

                {/* Quick Actions Row */}
                <div className="grid gap-3 border-t border-white/10 pt-6 sm:grid-cols-3">
                  <Link
                    href="/orders"
                    onClick={onClose}
                    className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-left transition hover:border-[#24B3F0]/50 hover:bg-white/[0.08]"
                  >
                    <Package className="size-4 text-[#24B3F0]" />
                    <div>
                      <p className="text-xs font-bold text-white">Mis compras</p>
                      <p className="text-[11px] text-neutral-400">
                        Seguimiento de pedidos
                      </p>
                    </div>
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      setIsLocationModalOpen(true);
                    }}
                    className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-left transition hover:border-[#24B3F0]/50 hover:bg-white/[0.08]"
                  >
                    <MapPin className="size-4 text-[#24B3F0]" />
                    <div>
                      <p className="text-xs font-bold text-white">{department}</p>
                      <p className="text-[11px] text-neutral-400">
                        Cambiar departamento
                      </p>
                    </div>
                  </button>

                  {user ? (
                    <Link
                      href={isAdmin ? "/admin" : "/mi-cuenta"}
                      onClick={onClose}
                      className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-left transition hover:border-[#24B3F0]/50 hover:bg-white/[0.08]"
                    >
                      {isAdmin ? (
                        <ShieldCheck className="size-4 text-[#24B3F0]" />
                      ) : (
                        <User className="size-4 text-[#24B3F0]" />
                      )}
                      <div>
                        <p className="text-xs font-bold text-white">
                          {isAdmin ? "Panel Dueño / Admin" : "Mi cuenta"}
                        </p>
                        <p className="truncate text-[11px] text-neutral-400">
                          {user.displayName?.split(" ")[0] || user.email}
                        </p>
                      </div>
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        void ensureSignedIn();
                      }}
                      className="flex items-center gap-3 rounded-xl border border-[#24B3F0]/35 bg-[#24B3F0]/10 px-4 py-3 text-left transition hover:bg-[#24B3F0]/20"
                    >
                      <User className="size-4 text-[#24B3F0]" />
                      <div>
                        <p className="text-xs font-bold text-white">Ingresar</p>
                        <p className="text-[11px] text-neutral-300">
                          Acceso con Google
                        </p>
                      </div>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </m.div>
        </div>
      )}
    </AnimatePresence>
  );
}

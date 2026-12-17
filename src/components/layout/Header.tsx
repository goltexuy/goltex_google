"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Fuse from "fuse.js";
import { AnimatePresence, m } from "motion/react";
import {
  ChevronDown,
  Heart,
  LogOut,
  MapPin,
  Menu,
  Package,
  Search,
  Shield,
  ShoppingBag,
  Tag,
  User as UserIcon,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/context/StoreProvider";
import { CATEGORY_LABELS } from "@/types/store";
import { formatUYU, URUGUAY_DEPARTMENTS } from "@/lib/uruguay/shipping";
import { JerseyVisual } from "@/components/store/JerseyVisual";
import { AnimatedCountBadge } from "@/components/motion/MotionPrimitives";
import { EASE_OUT } from "@/lib/motion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const NAV_LINKS: { href: string; label: string; isHighlight?: boolean }[] = [
  { href: "/products", label: "Catálogo" },
  { href: "/futbol-uruguayo", label: "Fútbol Uruguayo" },
  { href: "/selecciones", label: "Selecciones" },
  { href: "/clubes-europeos", label: "Clubes Europeos" },
  { href: "/retro", label: "Retro y Colección" },
  { href: "/new-in", label: "Entrega inmediata", isHighlight: true },
];

export function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const {
    user,
    isAdmin,
    products,
    cartCount,
    openCart,
    wishlistIds,
    department,
    setDepartment,
    ensureSignedIn,
    logout,
  } = useStore();

  const [query, setQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [deptModalOpen, setDeptModalOpen] = useState(false);

  const fuse = useMemo(
    () =>
      new Fuse(products, {
        keys: ["title", "team", "brand", "season", "subcategory", "category"],
        threshold: 0.35,
      }),
    [products]
  );

  const suggestions = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return [];
    return fuse.search(trimmed).slice(0, 6).map((r) => r.item);
  }, [fuse, query]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchFocused(false);
    setMobileMenuOpen(false);
    const trimmed = query.trim();
    if (!trimmed) {
      router.push("/products");
      return;
    }
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const handleCopyPromo = async () => {
    try {
      await navigator.clipboard.writeText("GOLTEX10");
      toast.success("Cupón GOLTEX10 copiado (10% OFF).");
    } catch {
      toast.info("Usá el cupón GOLTEX10 en el carrito para obtener 10% OFF.");
    }
  };

  return (
    <header className="sticky top-0 z-40">
      {/* Slim Branded Top Bar */}
      <div className="bg-[#0B0D11] text-[12px] text-neutral-300">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-3 px-3 py-1.5 sm:px-5">
          <button
            type="button"
            onClick={() => setDeptModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.08] px-2.5 py-0.5 text-left font-medium text-white transition hover:bg-white/[0.14]"
          >
            <MapPin className="size-3.5 text-[#24B3F0]" />
            <span className="text-neutral-300">Envíos a</span>
            <strong className="text-white">{department}</strong>
            <ChevronDown className="size-3 text-neutral-400" />
          </button>

          <p className="hidden text-center font-medium text-neutral-300 md:block">
            Montevideo e Interior · DAC, Mirtrans y Correo Uruguayo
          </p>

          <button
            type="button"
            onClick={() => void handleCopyPromo()}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#24B3F0]/35 bg-[#24B3F0]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#24B3F0] transition hover:bg-[#24B3F0]/20"
            title="Copiar cupón de descuento"
          >
            <Tag className="size-3" />
            <span>GOLTEX10 · 10% OFF</span>
          </button>
        </div>
      </div>

      {/* Main Sticky Glass Navigation */}
      <div className="border-b border-black/[0.07] bg-white/95 text-[#0B0D11] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-3 px-3 sm:px-5">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
              className="grid size-9 place-items-center rounded-xl border border-black/[0.08] text-[#0B0D11] transition hover:bg-neutral-100 lg:hidden"
            >
              {mobileMenuOpen ? (
                <X className="size-5" />
              ) : (
                <Menu className="size-5" />
              )}
            </button>

            <Link
              href="/"
              className="flex shrink-0 items-center transition hover:opacity-85"
              aria-label="GOLTEX.uy Inicio"
            >
              <img
                src="/logos/logo_horizontal_texto_negro.webp"
                alt="GOLTEX.uy"
                className="h-9 w-auto object-contain sm:h-10"
              />
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav
            aria-label="Colecciones principales"
            className="hidden items-center gap-1 lg:flex"
          >
            {NAV_LINKS.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/products" &&
                  pathname.startsWith(`${item.href}/`));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative whitespace-nowrap rounded-lg px-2.5 py-2 text-[13px] font-semibold transition ${
                    item.isHighlight
                      ? "text-[#0077C2] hover:bg-sky-50"
                      : isActive
                      ? "text-[#0B0D11]"
                      : "text-neutral-600 hover:bg-neutral-100/80 hover:text-[#0B0D11]"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <m.span
                      layoutId="goltex-active-nav"
                      transition={{ duration: 0.24, ease: EASE_OUT }}
                      className="absolute inset-x-2.5 bottom-0.5 h-0.5 rounded-full bg-[#24B3F0]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Search & Actions */}
          <div className="flex flex-1 items-center justify-end gap-1.5 sm:gap-2 lg:flex-initial">
            <div className="relative hidden w-60 md:block xl:w-64">
              <form
                onSubmit={handleSearchSubmit}
                className="flex h-10 w-full items-center overflow-hidden rounded-xl border border-black/[0.09] bg-[#F3F5F8] transition focus-within:border-[#0077C2] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#24B3F0]/25"
              >
                <Search className="ml-3 size-4 shrink-0 text-neutral-500" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                  placeholder="Buscar camiseta por equipo o dorsal..."
                  className="h-full w-full bg-transparent px-2.5 text-[13px] text-[#0B0D11] outline-none placeholder:text-neutral-500"
                  aria-label="Buscar camisetas de fútbol"
                />
              </form>

              <AnimatePresence>
                {searchFocused && suggestions.length > 0 && (
                  <m.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.16, ease: EASE_OUT }}
                    className="absolute right-0 top-12 z-50 w-[360px] overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-lift"
                  >
                    {suggestions.map((item) => (
                      <Link
                        key={item.id}
                        href={`/${item.category}/${item.slug}`}
                        className="flex items-center gap-3 border-b border-neutral-100 px-3.5 py-2.5 text-sm transition last:border-b-0 hover:bg-[#FAFAFB]"
                      >
                        <div className="size-10 shrink-0 overflow-hidden rounded-lg">
                          <JerseyVisual product={item} imgClassName="p-1" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-[#0B0D11]">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-neutral-500">
                            {CATEGORY_LABELS[item.category]} · {item.brand}
                          </p>
                        </div>
                        <span className="shrink-0 font-display text-xs font-bold text-[#0B0D11] tabular">
                          {item.price > 0 ? formatUYU(item.price) : "Consultar"}
                        </span>
                      </Link>
                    ))}
                  </m.div>
                )}
              </AnimatePresence>
            </div>

            <Link
              href="/wishlist"
              className="relative flex h-10 items-center gap-1.5 rounded-xl px-2 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-100 hover:text-[#0B0D11]"
              aria-label="Mis favoritos"
            >
              <Heart className="size-4" />
              <span className="hidden 2xl:inline">Favoritos</span>
              <AnimatedCountBadge
                count={wishlistIds.length}
                className="bg-[#0B0D11] text-white"
              />
            </Link>

            <Link
              href="/orders"
              className="hidden h-10 items-center gap-1.5 rounded-xl px-2 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-100 hover:text-[#0B0D11] sm:flex"
            >
              <Package className="size-4" />
              <span className="hidden 2xl:inline">Compras</span>
            </Link>

            {isAdmin && (
              <Link
                href="/admin"
                className="hidden h-9 items-center gap-1 rounded-xl bg-[#0B0D11] px-2.5 text-xs font-semibold text-white transition hover:bg-neutral-800 sm:flex"
              >
                <Shield className="size-3.5 text-[#24B3F0]" />
                <span>Admin</span>
              </Link>
            )}

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger className="flex h-10 items-center gap-1.5 rounded-xl border border-black/[0.08] bg-white px-2.5 text-xs font-bold text-[#0B0D11] transition hover:bg-neutral-50">
                  <UserIcon className="size-4 text-[#0077C2]" />
                  <span className="hidden max-w-[90px] truncate sm:inline">
                    {user.displayName?.split(" ")[0] || "Cuenta"}
                  </span>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <div className="px-3 py-2 text-xs text-neutral-500">
                    <p className="font-semibold text-[#0B0D11]">
                      {user.displayName || "Usuario"}
                    </p>
                    <p className="truncate">{user.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/orders">Mis compras</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/wishlist">Mis favoritos</Link>
                  </DropdownMenuItem>
                  {isAdmin && (
                    <DropdownMenuItem asChild>
                      <Link href="/admin">Panel administrador</Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => void logout()}
                    className="text-red-600 focus:text-red-700"
                  >
                    <LogOut className="size-4" />
                    Cerrar sesión
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <button
                type="button"
                onClick={() => void ensureSignedIn()}
                className="press flex h-10 items-center gap-1.5 rounded-xl border border-black/[0.1] bg-white px-3 text-xs font-bold text-[#0B0D11] transition hover:bg-neutral-50"
              >
                <UserIcon className="size-3.5 text-[#0077C2]" />
                <span className="hidden sm:inline">Ingresar</span>
              </button>
            )}

            <button
              type="button"
              onClick={openCart}
              aria-label="Abrir carrito"
              className="press relative flex h-10 items-center gap-1.5 rounded-xl bg-[#0B0D11] px-3 text-xs font-bold text-white shadow-sm transition hover:bg-neutral-800"
            >
              <ShoppingBag className="size-4 text-[#24B3F0]" />
              <span className="hidden sm:inline">Carrito</span>
              <AnimatedCountBadge
                count={cartCount}
                className="bg-[#24B3F0] text-[#0B0D11]"
              />
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <m.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: EASE_OUT }}
              className="overflow-hidden border-t border-black/[0.06] bg-white lg:hidden"
            >
              <div className="space-y-3 px-4 py-4">
                <form
                  onSubmit={handleSearchSubmit}
                  className="flex h-10 items-center overflow-hidden rounded-xl border border-neutral-300 bg-[#F3F5F8] px-3"
                >
                  <Search className="size-4 text-neutral-500" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Buscar camiseta por equipo o dorsal..."
                    className="h-full flex-1 bg-transparent px-2.5 text-sm outline-none"
                  />
                </form>

                <div className="grid grid-cols-2 gap-2">
                  {NAV_LINKS.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                        item.isHighlight
                          ? "border-[#24B3F0]/40 bg-sky-50 text-[#0077C2]"
                          : "border-black/[0.06] bg-[#FAFAFB] text-[#0B0D11]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  ))}
                  <Link
                    href="/orders"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-xl border border-black/[0.06] bg-[#FAFAFB] px-3 py-2 text-xs font-bold text-[#0B0D11]"
                  >
                    Mis compras
                  </Link>
                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-xl bg-[#0B0D11] px-3 py-2 text-xs font-bold text-white"
                    >
                      Panel Admin
                    </Link>
                  )}
                </div>
              </div>
            </m.div>
          )}
        </AnimatePresence>
      </div>

      {/* Department Selector Dialog */}
      <Dialog open={deptModalOpen} onOpenChange={setDeptModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-[#0B0D11]">
              Elegí dónde recibir tus camisetas
            </DialogTitle>
            <DialogDescription className="text-sm text-neutral-600">
              Seleccioná tu departamento en Uruguay para calcular los plazos de entrega por DAC, Mirtrans o Correo Uruguayo.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {URUGUAY_DEPARTMENTS.map((dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => {
                  setDepartment(dept);
                  setDeptModalOpen(false);
                }}
                className={`rounded-xl border px-3 py-2 text-left text-sm font-medium transition ${
                  department === dept
                    ? "border-[#0B0D11] bg-[#0B0D11] font-semibold text-white"
                    : "border-neutral-200 bg-white text-neutral-800 hover:border-[#0077C2]"
                }`}
              >
                {dept}
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </header>
  );
}

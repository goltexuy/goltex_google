"use client";

import React, { useEffect, useMemo, useState } from "react";
import Fuse from "fuse.js";
import { AnimatePresence, m } from "motion/react";
import { CheckCircle2, Filter, SlidersHorizontal, Truck, X } from "lucide-react";
import { useStore } from "@/context/StoreProvider";
import { ProductCard } from "@/components/store/ProductCard";
import { EASE_OUT } from "@/lib/motion";
import {
  ALL_JERSEY_SIZES,
  CATEGORY_LABELS,
  type JerseyVersion,
  type ProductCategory,
} from "@/types/store";

type SortMode = "relevance" | "price_asc" | "price_desc" | "discount_desc";

interface CatalogExplorerProps {
  title: string;
  subtitle?: string;
  fixedCategory?: ProductCategory;
  initialQuery?: string;
  initialOffersOnly?: boolean;
  initialFullOnly?: boolean;
}

export function CatalogExplorer({
  title,
  subtitle,
  fixedCategory,
  initialQuery = "",
  initialOffersOnly = false,
  initialFullOnly = false,
}: CatalogExplorerProps) {
  const { products, productsLoading } = useStore();

  const [selectedCategory, setSelectedCategory] = useState<string>(
    fixedCategory || "todos"
  );
  const [selectedVersion, setSelectedVersion] = useState<string>("todas");
  const [selectedBrand, setSelectedBrand] = useState<string>("todas");
  const [selectedSize, setSelectedSize] = useState<string>("todos");
  const [onlyExpress, setOnlyExpress] = useState<boolean>(initialFullOnly);
  const [onlyInStock, setOnlyInStock] = useState<boolean>(false);
  const [onlyOffers, setOnlyOffers] = useState<boolean>(initialOffersOnly);
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [sortBy, setSortBy] = useState<SortMode>("relevance");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setSelectedCategory(fixedCategory || "todos");
  }, [fixedCategory]);

  useEffect(() => {
    setOnlyOffers(initialOffersOnly);
  }, [initialOffersOnly]);

  useEffect(() => {
    setOnlyExpress(initialFullOnly);
  }, [initialFullOnly]);

  const fuse = useMemo(
    () =>
      new Fuse(products, {
        keys: [
          "title",
          "team",
          "description",
          "brand",
          "season",
          "subcategory",
          "category",
        ],
        threshold: 0.36,
      }),
    [products]
  );

  const availableBrands = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (!fixedCategory || p.category === fixedCategory) {
        set.add(p.brand);
      }
    });
    return Array.from(set).sort();
  }, [products, fixedCategory]);

  const filtered = useMemo(() => {
    const base = initialQuery.trim()
      ? fuse.search(initialQuery.trim()).map((r) => r.item)
      : products;

    const minNum = minPrice ? Number(minPrice) : null;
    const maxNum = maxPrice ? Number(maxPrice) : null;

    const list = base.filter((p) => {
      if (fixedCategory && p.category !== fixedCategory) return false;
      if (
        !fixedCategory &&
        selectedCategory !== "todos" &&
        p.category !== selectedCategory
      ) {
        return false;
      }
      if (
        selectedVersion !== "todas" &&
        p.version !== (selectedVersion as JerseyVersion)
      ) {
        return false;
      }
      if (selectedBrand !== "todas" && p.brand !== selectedBrand) return false;
      if (
        selectedSize !== "todos" &&
        !p.variants.some((v) => v.size === selectedSize && v.stock > 0)
      ) {
        return false;
      }
      const totalStock = p.variants.reduce((acc, v) => acc + v.stock, 0);
      if (onlyInStock && totalStock <= 0) return false;
      if (onlyExpress && (!p.isFullShipping || totalStock <= 0)) return false;
      if (onlyOffers && p.discountPercent <= 0) return false;
      if (minNum !== null && Number.isFinite(minNum) && p.price < minNum)
        return false;
      if (maxNum !== null && Number.isFinite(maxNum) && p.price > maxNum)
        return false;
      return true;
    });

    if (sortBy === "price_asc") {
      return [...list].sort((a, b) => {
        const ap = a.price > 0 ? a.price : Number.MAX_SAFE_INTEGER;
        const bp = b.price > 0 ? b.price : Number.MAX_SAFE_INTEGER;
        return ap - bp;
      });
    }
    if (sortBy === "price_desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === "discount_desc") {
      return [...list].sort((a, b) => b.discountPercent - a.discountPercent);
    }
    return list;
  }, [
    products,
    fuse,
    initialQuery,
    fixedCategory,
    selectedCategory,
    selectedVersion,
    selectedBrand,
    selectedSize,
    onlyExpress,
    onlyInStock,
    onlyOffers,
    minPrice,
    maxPrice,
    sortBy,
  ]);

  const resetFilters = () => {
    if (!fixedCategory) setSelectedCategory("todos");
    setSelectedVersion("todas");
    setSelectedBrand("todas");
    setSelectedSize("todos");
    setOnlyExpress(false);
    setOnlyInStock(false);
    setOnlyOffers(false);
    setMinPrice("");
    setMaxPrice("");
  };

  const activeChips = useMemo(() => {
    const chips: { key: string; label: string; clear: () => void }[] = [];
    if (!fixedCategory && selectedCategory !== "todos") {
      chips.push({
        key: "cat",
        label:
          CATEGORY_LABELS[selectedCategory as ProductCategory] ||
          selectedCategory,
        clear: () => setSelectedCategory("todos"),
      });
    }
    if (selectedVersion !== "todas") {
      chips.push({
        key: "version",
        label: selectedVersion,
        clear: () => setSelectedVersion("todas"),
      });
    }
    if (selectedBrand !== "todas") {
      chips.push({
        key: "brand",
        label: `Marca: ${selectedBrand}`,
        clear: () => setSelectedBrand("todas"),
      });
    }
    if (selectedSize !== "todos") {
      chips.push({
        key: "size",
        label: `Talle: ${selectedSize}`,
        clear: () => setSelectedSize("todos"),
      });
    }
    if (onlyExpress) {
      chips.push({
        key: "express",
        label: "Entrega inmediata",
        clear: () => setOnlyExpress(false),
      });
    }
    if (onlyInStock) {
      chips.push({
        key: "stock",
        label: "Disponibles en stock",
        clear: () => setOnlyInStock(false),
      });
    }
    if (onlyOffers) {
      chips.push({
        key: "offers",
        label: "Solo con descuento",
        clear: () => setOnlyOffers(false),
      });
    }
    if (minPrice) {
      chips.push({
        key: "min",
        label: `Desde $U ${minPrice}`,
        clear: () => setMinPrice(""),
      });
    }
    if (maxPrice) {
      chips.push({
        key: "max",
        label: `Hasta $U ${maxPrice}`,
        clear: () => setMaxPrice(""),
      });
    }
    return chips;
  }, [
    fixedCategory,
    selectedCategory,
    selectedVersion,
    selectedBrand,
    selectedSize,
    onlyExpress,
    onlyInStock,
    onlyOffers,
    minPrice,
    maxPrice,
  ]);

  const FiltersPanel = (
    <div className="space-y-5 rounded-2xl border border-black/[0.06] bg-white p-4 shadow-float">
      <div className="flex items-center justify-between border-b border-black/[0.06] pb-3">
        <span className="flex items-center gap-1.5 font-display text-sm font-bold text-[#0B0D11]">
          <Filter className="size-4 text-[#0077C2]" />
          Filtros
        </span>
        <button
          type="button"
          onClick={resetFilters}
          className="text-xs font-semibold text-[#0077C2] hover:underline"
        >
          Limpiar
        </button>
      </div>

      <div className="space-y-2">
        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-black/[0.08] px-3 py-2.5 text-xs font-semibold transition hover:border-[#0077C2]">
          <span className="flex items-center gap-1.5 text-[#0B0D11]">
            <Truck className="size-4 text-[#0077C2]" />
            Solo entrega inmediata
          </span>
          <input
            type="checkbox"
            checked={onlyExpress}
            onChange={(e) => setOnlyExpress(e.target.checked)}
            className="size-4 accent-[#0B0D11]"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between rounded-xl border border-black/[0.08] px-3 py-2.5 text-xs font-semibold transition hover:border-[#0077C2]">
          <span className="flex items-center gap-1.5 text-[#0B0D11]">
            <CheckCircle2 className="size-4 text-[#0E9F6E]" />
            Disponibles en stock
          </span>
          <input
            type="checkbox"
            checked={onlyInStock}
            onChange={(e) => setOnlyInStock(e.target.checked)}
            className="size-4 accent-[#0B0D11]"
          />
        </label>
      </div>

      {!fixedCategory && (
        <div>
          <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
            Colección
          </h3>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => setSelectedCategory("todos")}
              className={`block w-full rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold transition ${
                selectedCategory === "todos"
                  ? "bg-[#0B0D11] text-white"
                  : "text-neutral-700 hover:bg-neutral-100"
              }`}
            >
              Todas las camisetas
            </button>
            {(Object.keys(CATEGORY_LABELS) as ProductCategory[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`block w-full rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold transition ${
                  selectedCategory === cat
                    ? "bg-[#0B0D11] text-white"
                    : "text-neutral-700 hover:bg-neutral-100"
                }`}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
          Versión
        </h3>
        <div className="space-y-1">
          {["todas", "Jugador (Authentic)", "Hincha (Stadium)"].map((ver) => (
            <button
              key={ver}
              type="button"
              onClick={() => setSelectedVersion(ver)}
              className={`block w-full rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold transition ${
                selectedVersion === ver
                  ? "bg-[#0B0D11] text-white"
                  : "text-neutral-700 hover:bg-neutral-100"
              }`}
            >
              {ver === "todas" ? "Todas las versiones" : ver}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
          Marca
        </h3>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => setSelectedBrand("todas")}
            className={`block w-full rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold transition ${
              selectedBrand === "todas"
                ? "bg-[#0B0D11] text-white"
                : "text-neutral-700 hover:bg-neutral-100"
            }`}
          >
            Todas las marcas
          </button>
          {availableBrands.map((brand) => (
            <button
              key={brand}
              type="button"
              onClick={() => setSelectedBrand(brand)}
              className={`block w-full rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold transition ${
                selectedBrand === brand
                  ? "bg-[#0B0D11] text-white"
                  : "text-neutral-700 hover:bg-neutral-100"
              }`}
            >
              {brand}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
          Talle disponible
        </h3>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedSize("todos")}
            className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
              selectedSize === "todos"
                ? "border-[#0B0D11] bg-[#0B0D11] text-white"
                : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400"
            }`}
          >
            Todos
          </button>
          {ALL_JERSEY_SIZES.map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => setSelectedSize(size)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                selectedSize === size
                  ? "border-[#0B0D11] bg-[#0B0D11] text-white"
                  : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400"
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-neutral-500">
          Precio ($U)
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Mínimo"
            className="h-9 rounded-lg border border-neutral-300 px-2.5 text-xs outline-none focus:border-[#0077C2]"
          />
          <input
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Máximo"
            className="h-9 rounded-lg border border-neutral-300 px-2.5 text-xs outline-none focus:border-[#0077C2]"
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-7 sm:px-5">
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#0077C2]">
            GOLTEX.uy · Camisetas de Fútbol
          </span>
          <h1 className="mt-0.5 font-display text-2xl font-bold tracking-tight text-[#0B0D11] sm:text-3xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-1 text-sm text-neutral-600">{subtitle}</p>
          )}
          <p className="mt-1 text-xs font-medium text-neutral-500 tabular">
            {filtered.length}{" "}
            {filtered.length === 1
              ? "camiseta disponible"
              : "camisetas disponibles"}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-black/[0.1] bg-white px-3.5 py-2 text-xs font-bold text-[#0B0D11] lg:hidden"
          >
            <SlidersHorizontal className="size-3.5" />
            Filtros
          </button>

          <label className="flex items-center gap-2 text-xs font-semibold text-neutral-700">
            <span className="hidden sm:inline">Ordenar por</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortMode)}
              className="h-9 rounded-xl border border-black/[0.1] bg-white px-3 text-xs font-bold text-[#0B0D11] outline-none focus:border-[#0077C2]"
            >
              <option value="relevance">Más relevantes</option>
              <option value="price_asc">Menor precio</option>
              <option value="price_desc">Mayor precio</option>
              <option value="discount_desc">Mayor descuento</option>
            </select>
          </label>
        </div>
      </div>

      {/* Active filter chips */}
      {activeChips.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center gap-2">
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.clear}
              className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-white px-3 py-1 text-xs font-semibold text-[#0B0D11] shadow-sm transition hover:border-[#0077C2]"
            >
              <span>{chip.label}</span>
              <X className="size-3 text-neutral-500" />
            </button>
          ))}
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-bold text-[#0077C2] hover:underline"
          >
            Borrar todos
          </button>
        </div>
      )}

      <AnimatePresence>
        {mobileFiltersOpen && (
          <m.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: EASE_OUT }}
            className="mb-5 overflow-hidden lg:hidden"
          >
            <div className="mb-2 flex justify-end">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="inline-flex items-center gap-1 text-xs font-bold text-neutral-600"
              >
                <X className="size-3.5" /> Cerrar filtros
              </button>
            </div>
            {FiltersPanel}
          </m.div>
        )}
      </AnimatePresence>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block">{FiltersPanel}</aside>

        <div>
          {productsLoading ? (
            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-[360px] animate-pulse rounded-2xl border border-black/[0.05] bg-white p-4"
                >
                  <div className="aspect-square w-full rounded-xl bg-[#F3F5F8]" />
                  <div className="mt-3 h-4 w-3/4 rounded bg-neutral-200" />
                  <div className="mt-2 h-6 w-1/2 rounded bg-neutral-200" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-black/[0.07] bg-white p-10 text-center shadow-float">
              <p className="font-display text-lg font-bold text-[#0B0D11]">
                No encontramos camisetas con esos filtros
              </p>
              <p className="mt-1 text-sm text-neutral-600">
                Probá buscando otro equipo o limpiando los filtros activos para ver todo el catálogo GOLTEX.uy.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 rounded-xl bg-[#0B0D11] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-neutral-800"
              >
                Ver todas las camisetas
              </button>
            </div>
          ) : (
            <m.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, ease: EASE_OUT }}
              className="grid grid-cols-2 gap-3.5 sm:grid-cols-3"
            >
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </m.div>
          )}
        </div>
      </div>
    </div>
  );
}

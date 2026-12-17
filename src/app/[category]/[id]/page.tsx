"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AnimatePresence, m } from "motion/react";
import {
  Camera,
  CheckCircle2,
  ChevronRight,
  Heart,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  RefreshCw,
  Ruler,
  ShoppingBag,
  Star,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/context/StoreProvider";
import {
  fetchProductQuestionsClient,
  submitQuestionClient,
} from "@/lib/firebase/store-api";
import {
  formatInstallment,
  formatUYU,
  getShippingQuotes,
  URUGUAY_DEPARTMENTS,
} from "@/lib/uruguay/shipping";
import {
  CATEGORY_LABELS,
  SIZE_GUIDE_ROWS,
  type PickupPoint,
  type Product,
  type ProductQuestion,
} from "@/types/store";
import { BrandTrustPanel } from "@/components/store/BrandTrustPanel";
import { JerseyVisual } from "@/components/store/JerseyVisual";
import { ProductCard } from "@/components/store/ProductCard";
import { PickupPointsMap } from "@/components/maps/PickupPointsMap";
import { Reveal } from "@/components/motion/MotionPrimitives";
import { EASE_OUT, SPRING_SNAPPY } from "@/lib/motion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function ProductDetailPage() {
  const params = useParams<{ category: string; id: string }>();
  const router = useRouter();
  const {
    products,
    productsLoading,
    department,
    setDepartment,
    wishlistIds,
    toggleWishlist,
    addToCart,
    ensureSignedIn,
  } = useStore();

  const [fallbackProduct, setFallbackProduct] = useState<Product | null>(null);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [quantity, setQuantity] = useState(1);
  const [questions, setQuestions] = useState<ProductQuestion[]>([]);
  const [questionText, setQuestionText] = useState("");
  const [submittingQuestion, setSubmittingQuestion] = useState(false);
  const [mapModalOpen, setMapModalOpen] = useState(false);
  const [chosenPickup, setChosenPickup] = useState<PickupPoint | null>(null);

  useEffect(() => {
    setSelectedImageIdx(0);
    setQuantity(1);
    setFallbackProduct(null);
  }, [params.id]);

  const product = useMemo(() => {
    const found = products.find(
      (p) => p.slug === params.id || p.id === params.id
    );
    return found || fallbackProduct;
  }, [products, params.id, fallbackProduct]);

  useEffect(() => {
    if (product || productsLoading) return;
    fetch(`/api/products/${encodeURIComponent(params.id)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.product) setFallbackProduct(data.product);
      })
      .catch(() => undefined);
  }, [product, productsLoading, params.id]);

  useEffect(() => {
    if (!product) return;
    const firstAvailable =
      product.variants.find((v) => v.stock > 0)?.size ??
      product.variants[0]?.size ??
      "";
    setSelectedSize((prev) =>
      product.variants.some((v) => v.size === prev) ? prev : firstAvailable
    );
    fetchProductQuestionsClient(product.id)
      .then(setQuestions)
      .catch(() => undefined);
  }, [product]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const sameCategory = products.filter(
      (p) => p.id !== product.id && p.category === product.category
    );
    const others = products.filter(
      (p) => p.id !== product.id && p.category !== product.category
    );
    return [...sameCategory, ...others].slice(0, 4);
  }, [products, product]);

  if (!product && productsLoading) {
    return (
      <div className="mx-auto max-w-[1240px] px-4 py-8">
        <div className="h-[520px] animate-pulse rounded-2xl bg-white p-6" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-[700px] px-4 py-14 text-center">
        <div className="rounded-2xl border border-black/[0.07] bg-white p-8 shadow-float">
          <h1 className="font-display text-xl font-bold text-[#0B0D11]">
            No encontramos esta camiseta
          </h1>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-xl bg-[#0B0D11] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-neutral-800"
          >
            Volver al catálogo
          </Link>
        </div>
      </div>
    );
  }

  const activeVariant =
    product.variants.find((v) => v.size === selectedSize) || product.variants[0];
  const totalStock = product.variants.reduce((acc, v) => acc + v.stock, 0);
  const maxStock = activeVariant?.stock ?? 0;
  const isPriceOnRequest = product.price <= 0;
  const isOutOfStock = totalStock <= 0;
  const isFav = wishlistIds.includes(product.id);
  const shippingQuotes = getShippingQuotes(
    department,
    Math.max(0, product.price) * quantity
  );
  const hasPhotos = product.images.length > 0;
  const activeImg = product.images[selectedImageIdx] || product.images[0] || "";

  const handleAdd = async (goToCart: boolean) => {
    if (isPriceOnRequest) {
      toast.info("Escribinos por Instagram @goltex.uy para consultar precio.");
      return;
    }
    if (!activeVariant || activeVariant.stock < quantity) {
      toast.error("No hay stock suficiente para el talle seleccionado.");
      return;
    }
    const ok = await addToCart(
      {
        productId: product.id,
        slug: product.slug,
        title: product.title,
        category: product.category,
        image: product.images[0] || "",
        size: activeVariant.size,
        quantity,
        unitPrice: product.price,
      },
      !goToCart
    );
    if (ok && goToCart) {
      router.push("/cart");
    }
  };

  const handleAskQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = questionText.trim();
    if (trimmed.length < 5) {
      toast.error("Escribí una pregunta de al menos 5 caracteres.");
      return;
    }
    const signedUser = await ensureSignedIn();
    if (!signedUser) return;

    setSubmittingQuestion(true);
    try {
      const created = await submitQuestionClient({
        productId: product.id,
        productTitle: product.title,
        question: trimmed,
      });
      setQuestions((prev) => [created, ...prev]);
      setQuestionText("");
      toast.success("Tu consulta fue enviada a GOLTEX.uy.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "No se pudo enviar tu consulta."
      );
    } finally {
      setSubmittingQuestion(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1240px] space-y-10 px-4 py-6 sm:px-5">
      {/* Breadcrumb */}
      <nav
        aria-label="Ruta de navegación"
        className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-neutral-500"
      >
        <Link href="/" className="hover:text-[#0077C2]">
          Inicio
        </Link>
        <ChevronRight className="size-3.5" />
        <Link href={`/${product.category}`} className="hover:text-[#0077C2]">
          {CATEGORY_LABELS[product.category]}
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="truncate font-semibold text-[#0B0D11]">
          {product.title}
        </span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.9fr]">
        {/* Left Column: Gallery, Description, Specs, Size Guide, Q&A */}
        <div className="space-y-8">
          <div className="rounded-2xl border border-black/[0.06] bg-white p-4 shadow-float sm:p-6">
            <div
              className={`grid gap-3 ${
                hasPhotos && product.images.length > 1
                  ? "sm:grid-cols-[76px_1fr]"
                  : "grid-cols-1"
              }`}
            >
              {hasPhotos && product.images.length > 1 && (
                <div className="order-2 flex gap-2 sm:order-1 sm:flex-col">
                  {product.images.map((img, idx) => (
                    <button
                      key={img}
                      type="button"
                      onClick={() => setSelectedImageIdx(idx)}
                      className={`size-16 overflow-hidden rounded-xl border bg-[#F3F5F8] p-1.5 transition ${
                        selectedImageIdx === idx
                          ? "border-2 border-[#0B0D11]"
                          : "border-black/[0.08] opacity-75 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={img}
                        alt={`${product.title} vista ${idx + 1}`}
                        className="h-full w-full object-contain"
                      />
                    </button>
                  ))}
                </div>
              )}

              <div className="relative order-1 flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-[#F3F5F8] sm:order-2">
                {hasPhotos ? (
                  <AnimatePresence mode="wait">
                    <m.img
                      key={activeImg}
                      src={activeImg}
                      alt={product.title}
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2, ease: EASE_OUT }}
                      className="max-h-[460px] w-full object-contain p-5"
                    />
                  </AnimatePresence>
                ) : (
                  <JerseyVisual product={product} priority />
                )}

                {product.discountPercent > 0 && (
                  <span className="absolute left-4 top-4 rounded-full bg-[#0B0D11] px-3 py-1 font-display text-xs font-bold text-white">
                    -{product.discountPercent}% OFF
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Description */}
          <section className="rounded-2xl border border-black/[0.06] bg-white p-6 shadow-float">
            <h2 className="font-display text-lg font-bold text-[#0B0D11]">
              Sobre esta camiseta
            </h2>
            <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-neutral-700">
              {product.description}
            </p>
          </section>

          {/* Technical Specs Cards */}
          {product.specs.length > 0 && (
            <section className="rounded-2xl border border-black/[0.06] bg-white p-6 shadow-float">
              <h2 className="mb-4 font-display text-lg font-bold text-[#0B0D11]">
                Ficha técnica
              </h2>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {product.specs.map((spec, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-black/[0.05] bg-[#FAFAFB] px-4 py-3"
                  >
                    <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                      {spec.label}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#0B0D11]">
                      {spec.value}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Size Guide */}
          <section className="rounded-2xl border border-black/[0.06] bg-white p-6 shadow-float">
            <div className="mb-4 flex items-center gap-2">
              <Ruler className="size-5 text-[#0077C2]" />
              <h2 className="font-display text-lg font-bold text-[#0B0D11]">
                Guía de talles aproximada
              </h2>
            </div>
            <p className="mb-3 text-xs text-neutral-600">
              La Versión Jugador suele ser más entallada al cuerpo que la Versión Hincha. Si dudás entre dos talles, te enviamos medidas reales en centímetros antes de transferir.
            </p>
            <div className="overflow-x-auto rounded-xl border border-black/[0.06]">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#FAFAFB] text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                  <tr>
                    <th className="px-4 py-2.5">Talle</th>
                    <th className="px-4 py-2.5">Pecho</th>
                    <th className="px-4 py-2.5">Largo</th>
                    <th className="px-4 py-2.5">Altura sugerida</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.05]">
                  {SIZE_GUIDE_ROWS.map((row) => {
                    const isRowSelected = activeVariant?.size === row.size;
                    return (
                      <tr
                        key={row.size}
                        className={
                          isRowSelected
                            ? "bg-sky-50/75 font-bold text-[#0B0D11]"
                            : "bg-white text-neutral-700"
                        }
                      >
                        <td className="px-4 py-2.5 font-display">{row.size}</td>
                        <td className="px-4 py-2.5 tabular">{row.chest}</td>
                        <td className="px-4 py-2.5 tabular">{row.length}</td>
                        <td className="px-4 py-2.5 tabular">{row.height}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Product Consultations */}
          <section className="rounded-2xl border border-black/[0.06] bg-white p-6 shadow-float">
            <h2 className="mb-3 font-display text-lg font-bold text-[#0B0D11]">
              Consultas sobre esta camiseta
            </h2>
            <form
              onSubmit={handleAskQuestion}
              className="flex flex-col gap-2 sm:flex-row"
            >
              <input
                type="text"
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                maxLength={500}
                placeholder="Consultanos sobre talles, versión, dorsal o envío..."
                className="h-11 flex-1 rounded-xl border border-neutral-300 bg-[#FAFAFB] px-3.5 text-sm outline-none transition focus:border-[#0077C2] focus:bg-white"
              />
              <button
                type="submit"
                disabled={submittingQuestion}
                className="press h-11 rounded-xl bg-[#0B0D11] px-5 text-sm font-bold text-white transition hover:bg-neutral-800 disabled:opacity-60"
              >
                {submittingQuestion ? "Enviando..." : "Enviar consulta"}
              </button>
            </form>

            <div className="mt-5 space-y-3">
              {questions.length === 0 ? (
                <p className="text-sm text-neutral-500">
                  Todavía no hay consultas registradas. ¡Consultanos lo que necesites!
                </p>
              ) : (
                questions.map((q) => (
                  <div
                    key={q.id}
                    className="rounded-xl border border-black/[0.05] bg-[#FAFAFB] p-4 text-sm"
                  >
                    <div className="flex items-start gap-2.5">
                      <MessageCircle className="mt-0.5 size-4 shrink-0 text-[#0077C2]" />
                      <div>
                        <p className="font-semibold text-[#0B0D11]">
                          {q.question}
                        </p>
                        <p className="mt-0.5 text-[11px] text-neutral-500">
                          Por {q.authorName}
                        </p>
                      </div>
                    </div>
                    {q.answer ? (
                      <div className="mt-3 ml-6 border-l-2 border-[#24B3F0] pl-3.5 text-neutral-700">
                        <p>{q.answer}</p>
                        <p className="mt-1 text-[11px] font-bold text-[#0077C2]">
                          Equipo GOLTEX.uy
                        </p>
                      </div>
                    ) : (
                      <p className="mt-2 ml-6 text-xs italic text-neutral-500">
                        En breve nuestro equipo responderá tu consulta.
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Right Column: GOLTEX.uy Sticky Buy Box */}
        <div className="space-y-4 lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-2xl border border-black/[0.07] bg-white p-5 shadow-float sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-full bg-[#F3F5F8] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-neutral-700">
                  {product.brand} {product.season ? `· ${product.season}` : ""}
                </span>
                {product.version && (
                  <span className="rounded-full bg-[#0B0D11] px-2.5 py-1 text-[10px] font-bold text-white">
                    {product.version}
                  </span>
                )}
              </div>

              <m.button
                type="button"
                whileTap={{ scale: 0.85 }}
                transition={SPRING_SNAPPY}
                onClick={() => void toggleWishlist(product.id)}
                className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] px-3 py-1 text-xs font-bold text-[#0B0D11] transition hover:border-[#0077C2]"
              >
                <Heart
                  className={`size-3.5 ${
                    isFav ? "fill-[#24B3F0] text-[#24B3F0]" : "text-neutral-600"
                  }`}
                />
                {isFav ? "Guardada" : "Favorito"}
              </m.button>
            </div>

            <h1 className="mt-3 font-display text-2xl font-bold leading-tight tracking-tight text-[#0B0D11]">
              {product.title}
            </h1>

            <div className="mt-2.5 flex items-center gap-2 text-xs text-neutral-600">
              <div className="flex items-center text-[#0077C2]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`size-3.5 ${
                      i < Math.round(product.rating)
                        ? "fill-[#24B3F0] text-[#24B3F0]"
                        : "text-neutral-300"
                    }`}
                  />
                ))}
              </div>
              <span className="font-bold text-[#0B0D11]">
                {product.rating.toFixed(1)}
              </span>
              <span>({product.reviewCount} consultas y reseñas)</span>
            </div>

            <div className="mt-4 border-y border-black/[0.06] py-4">
              {isPriceOnRequest ? (
                <>
                  <span className="font-display text-2xl font-bold text-[#0B0D11]">
                    Consultar precio
                  </span>
                  <p className="mt-1 text-xs text-neutral-600">
                    Escribinos por Instagram @goltex.uy para confirmar valor, stock y envío según talle.
                  </p>
                </>
              ) : (
                <>
                  {product.originalPrice &&
                    product.originalPrice > product.price && (
                      <span className="block text-sm text-neutral-400 line-through tabular">
                        {formatUYU(product.originalPrice)}
                      </span>
                    )}
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-display text-3xl font-bold tracking-tight text-[#0B0D11] tabular">
                      {formatUYU(product.price)}
                    </span>
                    {product.discountPercent > 0 && (
                      <span className="rounded-full bg-[#24B3F0]/15 px-2.5 py-0.5 text-xs font-bold text-[#0064A6]">
                        Ahorrás {product.discountPercent}%
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm font-semibold text-[#0077C2]">
                    Hasta {formatInstallment(product.price, product.installments)}
                  </p>
                </>
              )}
            </div>

            {/* Variants / Size */}
            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-bold uppercase tracking-wider text-neutral-600">
                  Talle:{" "}
                  <strong className="text-[#0B0D11]">
                    {activeVariant?.size}
                  </strong>
                </span>
                <span className="font-medium text-neutral-500">
                  {isOutOfStock
                    ? "Agotada actualmente"
                    : maxStock > 0
                    ? `${maxStock} disponibles`
                    : "Sin stock en este talle"}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v.size}
                    type="button"
                    disabled={v.stock === 0}
                    onClick={() => {
                      setSelectedSize(v.size);
                      setQuantity(1);
                    }}
                    className={`min-w-[48px] rounded-xl border px-3 py-2 text-sm font-bold transition ${
                      activeVariant?.size === v.size && v.stock > 0
                        ? "border-[#0B0D11] bg-[#0B0D11] text-white"
                        : v.stock === 0
                        ? "cursor-not-allowed border-neutral-200 bg-neutral-100 text-neutral-400 line-through"
                        : "border-neutral-300 bg-white text-[#0B0D11] hover:border-[#0077C2]"
                    }`}
                  >
                    {v.size}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity Stepper */}
            {!isPriceOnRequest && maxStock > 0 && (
              <div className="mt-4 flex items-center justify-between rounded-xl border border-black/[0.06] bg-[#FAFAFB] px-3.5 py-2.5 text-sm">
                <span className="text-xs font-bold uppercase tracking-wider text-neutral-600">
                  Cantidad
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Restar cantidad"
                    className="grid size-8 place-items-center rounded-lg border border-neutral-200 bg-white text-[#0B0D11] transition hover:bg-neutral-100 disabled:opacity-40"
                  >
                    <Minus className="size-3.5" />
                  </button>
                  <span className="w-7 text-center font-display text-sm font-bold tabular">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={quantity >= Math.min(10, maxStock)}
                    onClick={() =>
                      setQuantity((q) => Math.min(10, maxStock, q + 1))
                    }
                    aria-label="Sumar cantidad"
                    className="grid size-8 place-items-center rounded-lg border border-neutral-200 bg-white text-[#0B0D11] transition hover:bg-neutral-100 disabled:opacity-40"
                  >
                    <Plus className="size-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Shipping Box */}
            <div className="mt-4 rounded-xl border border-black/[0.07] bg-[#F8FBFE] p-3.5 text-sm">
              <div className="flex items-start gap-2.5">
                <Truck className="mt-0.5 size-5 shrink-0 text-[#0077C2]" />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`font-bold ${
                        shippingQuotes[0].isFree
                          ? "text-[#0E9F6E]"
                          : "text-[#0B0D11]"
                      }`}
                    >
                      {shippingQuotes[0].isFree
                        ? "Envío sin costo"
                        : `${shippingQuotes[0].label} (${formatUYU(
                            shippingQuotes[0].cost
                          )})`}
                    </span>
                    {product.isFullShipping && !isOutOfStock && (
                      <span className="rounded-full bg-[#24B3F0]/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0064A6]">
                        Entrega inmediata
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-neutral-600">
                    {shippingQuotes[0].eta} en{" "}
                    <strong className="text-[#0B0D11]">{department}</strong>
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="h-8 rounded-lg border border-neutral-300 bg-white px-2 text-xs font-medium text-[#0B0D11]"
                      aria-label="Cambiar departamento de cálculo"
                    >
                      {URUGUAY_DEPARTMENTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setMapModalOpen(true)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#0077C2] hover:underline"
                    >
                      <MapPin className="size-3.5" />
                      Ver puntos de retiro en el mapa
                    </button>
                  </div>
                  {chosenPickup && (
                    <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-[#0E9F6E]">
                      <CheckCircle2 className="size-3.5" />
                      Punto elegido: {chosenPickup.name}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="mt-5 space-y-2.5">
              {isPriceOnRequest || isOutOfStock ? (
                <>
                  {isOutOfStock && (
                    <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-center text-xs font-bold text-amber-800">
                      Sin stock actualmente · Consultanos por reposición
                    </p>
                  )}
                  <a
                    href="https://instagram.com/goltex.uy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="press flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B0D11] py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-neutral-800"
                  >
                    <MessageCircle className="size-4 text-[#24B3F0]" />
                    {isOutOfStock
                      ? "Consultar reposición en @goltex.uy"
                      : "Consultar precio por @goltex.uy"}
                  </a>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    disabled={maxStock === 0}
                    onClick={() => void handleAdd(true)}
                    className="press w-full rounded-xl bg-[#0B0D11] py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-300"
                  >
                    Comprar ahora
                  </button>
                  <button
                    type="button"
                    disabled={maxStock === 0}
                    onClick={() => void handleAdd(false)}
                    className="press flex w-full items-center justify-center gap-2 rounded-xl bg-[#24B3F0] py-3.5 text-sm font-bold text-[#0B0D11] transition hover:bg-[#4CC3F5] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <ShoppingBag className="size-4" />
                    Agregar al carrito
                  </button>
                </>
              )}
            </div>

            <div className="mt-4 space-y-2 border-t border-black/[0.06] pt-4 text-xs text-neutral-600">
              <div className="flex items-start gap-2">
                <Camera className="mt-0.5 size-4 shrink-0 text-[#0077C2]" />
                <span>
                  <strong className="text-[#0B0D11]">
                    Fotos y video reales:
                  </strong>{" "}
                  ves tela, escudo y talle de tu camiseta antes de transferir.
                </span>
              </div>
              <div className="flex items-start gap-2">
                <RefreshCw className="mt-0.5 size-4 shrink-0 text-[#0077C2]" />
                <span>
                  <strong className="text-[#0B0D11]">
                    Cambio de talle sin cargo:
                  </strong>{" "}
                  tenés hasta 30 días desde que recibís la camiseta.
                </span>
              </div>
            </div>
          </div>

          <BrandTrustPanel compact />
        </div>
      </div>

      {/* Related Jerseys */}
      {relatedProducts.length > 0 && (
        <Reveal>
          <section className="border-t border-black/[0.07] pt-8">
            <div className="mb-4 flex items-end justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#0077C2]">
                  Más camisetas en GOLTEX.uy
                </span>
                <h2 className="mt-0.5 font-display text-xl font-bold text-[#0B0D11]">
                  También te puede interesar
                </h2>
              </div>
              <Link
                href="/products"
                className="text-xs font-bold text-[#0077C2] hover:underline"
              >
                Ver catálogo
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        </Reveal>
      )}

      {/* Pickup Map Dialog */}
      <Dialog open={mapModalOpen} onOpenChange={setMapModalOpen}>
        <DialogContent className="sm:max-w-[740px]">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-[#0B0D11]">
              Puntos de retiro sin costo en Uruguay
            </DialogTitle>
            <DialogDescription className="text-sm text-neutral-600">
              Elegí la sucursal más cómoda; también vas a poder seleccionarla al finalizar tu compra.
            </DialogDescription>
          </DialogHeader>
          <PickupPointsMap
            department={department}
            selectedPoint={chosenPickup}
            onSelectPoint={(pt) => {
              setChosenPickup(pt);
              toast.success(`Punto seleccionado: ${pt.name}`);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

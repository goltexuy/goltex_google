"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, m } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/context/StoreProvider";
import { getAuthHeaders } from "@/lib/firebase/store-api";
import {
  calculateCouponDiscount,
  COUPON_LIST,
  formatInstallment,
  formatPersonalizationLabel,
  formatUYU,
  FREE_SHIPPING_THRESHOLD,
  getCartLineKey,
  getShippingQuotes,
  PAYMENT_METHOD_LABELS,
  URUGUAY_DEPARTMENTS,
} from "@/lib/uruguay/shipping";
import type {
  PaymentMethod,
  PickupPoint,
  ShippingMethod,
} from "@/types/store";
import { PickupPointsMap } from "@/components/maps/PickupPointsMap";
import { JerseyVisual } from "@/components/store/JerseyVisual";
import { EASE_OUT } from "@/lib/motion";

export default function CartCheckoutPage() {
  const router = useRouter();
  const {
    user,
    userProfile,
    cart,
    cartSubtotal,
    department,
    setDepartment,
    appliedCoupon: storeCoupon,
    applyCoupon: storeApplyCoupon,
    removeCoupon: storeRemoveCoupon,
    updateCartQty,
    removeFromCart,
    clearCart,
    ensureSignedIn,
    refreshProducts,
  } = useStore();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [couponInput, setCouponInput] = useState(storeCoupon || "");
  const [appliedCoupon, setAppliedCoupon] = useState(storeCoupon || "");
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [shippingMethod, setShippingMethod] =
    useState<ShippingMethod>("full_flex");
  const [shippingAddress, setShippingAddress] = useState("");
  const [shippingPostalCode, setShippingPostalCode] = useState("");
  const [pickupPoint, setPickupPoint] = useState<PickupPoint | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("credito");
  const [installments, setInstallments] = useState<number>(12);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (storeCoupon && !appliedCoupon) {
      setAppliedCoupon(storeCoupon);
      setCouponInput(storeCoupon);
    }
  }, [storeCoupon, appliedCoupon]);

  useEffect(() => {
    if (!userProfile) return;
    setBuyerName((prev) => prev || userProfile.name || "");
    setBuyerPhone((prev) => prev || userProfile.phone || "");
    setShippingAddress((prev) =>
      prev ||
      [userProfile.streetAddress, userProfile.locality]
        .filter(Boolean)
        .join(" · ")
    );
    setShippingPostalCode((prev) => prev || userProfile.postalCode || "");
  }, [userProfile]);

  const couponCalc = useMemo(
    () => calculateCouponDiscount(appliedCoupon, cartSubtotal),
    [appliedCoupon, cartSubtotal]
  );

  const subtotalAfterDiscount = Math.max(
    0,
    cartSubtotal - couponCalc.discountAmount
  );

  const shippingQuotes = useMemo(
    () => getShippingQuotes(department, subtotalAfterDiscount),
    [department, subtotalAfterDiscount]
  );

  const activeQuote =
    shippingQuotes.find((q) => q.method === shippingMethod) ??
    shippingQuotes[0];
  const total = subtotalAfterDiscount + activeQuote.cost;
  const missingForFree = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD - subtotalAfterDiscount
  );
  const freeProgress = Math.min(
    100,
    Math.round((subtotalAfterDiscount / FREE_SHIPPING_THRESHOLD) * 100)
  );

  const applyCouponValue = (rawCode: string) => {
    const res = calculateCouponDiscount(rawCode, cartSubtotal);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    setCouponInput(res.appliedCode);
    setAppliedCoupon(res.appliedCode);
    if (res.appliedCode) {
      storeApplyCoupon(res.appliedCode);
    } else {
      storeRemoveCoupon();
    }
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    applyCouponValue(couponInput);
  };

  const handleContinueToShipping = async () => {
    const signed = await ensureSignedIn();
    if (!signed) return;
    if (!buyerName && (userProfile?.name || signed.displayName)) {
      setBuyerName(userProfile?.name || signed.displayName || "");
    }
    setStep(2);
  };

  const handleContinueToPayment = () => {
    if (buyerName.trim().length < 2) {
      toast.error("Ingresá tu nombre completo.");
      return;
    }
    if (buyerPhone.trim().length < 6) {
      toast.error("Ingresá un teléfono de contacto válido.");
      return;
    }
    if (shippingMethod === "retiro_sucursal" && !pickupPoint) {
      toast.error("Elegí un punto de retiro en el mapa para continuar.");
      return;
    }
    if (
      shippingMethod !== "retiro_sucursal" &&
      shippingAddress.trim().length < 5
    ) {
      toast.error("Ingresá tu calle, número y esquina / apartamento.");
      return;
    }
    setStep(3);
  };

  const handleConfirmOrder = async () => {
    const signed = await ensureSignedIn();
    if (!signed) return;
    setSubmitting(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...headers,
        },
        body: JSON.stringify({
          buyerName: buyerName.trim(),
          buyerPhone: buyerPhone.trim(),
          shippingMethod,
          shippingDepartment: department,
          shippingAddress: shippingAddress.trim(),
          shippingPostalCode: shippingPostalCode.trim(),
          pickupPoint: shippingMethod === "retiro_sucursal" ? pickupPoint : null,
          paymentMethod,
          installments: paymentMethod === "credito" ? installments : 1,
          couponCode: appliedCoupon,
          items: cart.map((c) => ({
            productId: c.productId,
            size: c.size,
            quantity: c.quantity,
            customName: c.customName || "",
            customNumber: c.customNumber || "",
          })),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        order?: { id: string; orderCode: string };
        error?: string;
      };
      if (!res.ok || !data.order) {
        toast.error(data.error || "No pudimos confirmar tu compra.");
        return;
      }
      storeRemoveCoupon();
      await clearCart();
      await refreshProducts();
      toast.success(`¡Compra confirmada! Código ${data.order.orderCode}`);
      router.push(`/orders/${data.order.id}`);
    } catch {
      toast.error("Error de conexión al confirmar tu pedido.");
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-[760px] px-4 py-14">
        <div className="rounded-2xl border border-black/[0.07] bg-white p-10 text-center shadow-float">
          <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#F3F5F8] text-[#0077C2]">
            <ShoppingBag className="size-7" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-[#0B0D11]">
            Tu carrito está vacío
          </h1>
          <p className="mt-2 text-sm text-neutral-600">
            {user
              ? "Agregá camisetas de Fútbol Uruguayo, Selecciones, Europa o Retro para aprovechar envíos a todo Uruguay."
              : "Ingresá con Google o explorá el catálogo para sumar tus camisetas favoritas al carrito."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/products"
              className="press rounded-xl bg-[#0B0D11] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-neutral-800"
            >
              Explorar camisetas
            </Link>
            {!user && (
              <button
                type="button"
                onClick={() => void ensureSignedIn()}
                className="press rounded-xl border border-neutral-300 px-5 py-2.5 text-sm font-bold text-[#0B0D11] transition hover:bg-neutral-50"
              >
                Ingresar con Google
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-7 sm:px-5">
      {/* GOLTEX.uy Checkout Stepper */}
      <div className="mb-6 flex flex-wrap items-center gap-2 rounded-2xl border border-black/[0.06] bg-white p-3 shadow-float text-xs font-bold sm:text-sm">
        {[
          { id: 1, label: "1. Carrito" },
          { id: 2, label: "2. Envío y retiro" },
          { id: 3, label: "3. Pago" },
          { id: 4, label: "4. Confirmar" },
        ].map((s) => {
          const isCurrent = step === s.id;
          const isDone = s.id < step;
          return (
            <button
              key={s.id}
              type="button"
              disabled={s.id > step}
              onClick={() => isDone && setStep(s.id as 1 | 2 | 3 | 4)}
              className={`rounded-xl px-3.5 py-2 transition ${
                isCurrent
                  ? "bg-[#0B0D11] text-white"
                  : isDone
                  ? "bg-[#24B3F0]/15 text-[#0064A6] hover:bg-[#24B3F0]/25"
                  : "text-neutral-400"
              }`}
            >
              {s.label}
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.45fr_0.85fr]">
        {/* Left: Active Step Content */}
        <div>
          <AnimatePresence mode="wait">
            {step === 1 && (
              <m.div
                key="step-1"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: EASE_OUT }}
                className="rounded-2xl border border-black/[0.06] bg-white p-5 shadow-float sm:p-6"
              >
                <div className="mb-4 flex items-center justify-between border-b border-black/[0.06] pb-3.5">
                  <h1 className="font-display text-lg font-bold text-[#0B0D11]">
                    Camisetas en tu carrito
                  </h1>
                  <span className="rounded-full bg-[#24B3F0]/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#0064A6]">
                    Confirmación directa
                  </span>
                </div>

                {/* Free shipping progress */}
                <div className="mb-5 rounded-xl border border-black/[0.06] bg-[#FAFAFB] p-3.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="flex items-center gap-1.5 text-[#0B0D11]">
                      <Truck className="size-4 text-[#0077C2]" />
                      {missingForFree === 0
                        ? "¡Tenés envío sin costo en tu compra!"
                        : `Te faltan ${formatUYU(missingForFree)} para envío sin costo`}
                    </span>
                    <span className="text-[#0E9F6E] tabular">{freeProgress}%</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-neutral-200">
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

                <div className="divide-y divide-black/[0.05]">
                  {cart.map((item) => {
                    const dorsal = formatPersonalizationLabel(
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
                        className="flex flex-wrap items-center gap-4 py-4"
                      >
                        <div className="size-20 shrink-0 overflow-hidden rounded-xl">
                          <JerseyVisual
                            product={{
                              id: item.productId,
                              title: item.title,
                              images: item.image ? [item.image] : [],
                            }}
                            imgClassName="p-1.5"
                          />
                        </div>
                        <div className="min-w-[180px] flex-1">
                          <Link
                            href={`/${item.category}/${item.slug}`}
                            className="text-sm font-bold text-[#0B0D11] hover:text-[#0077C2]"
                          >
                            {item.title}
                          </Link>
                          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                            <span>
                              Talle: <strong className="text-[#0B0D11]">{item.size}</strong>
                            </span>
                            {dorsal && (
                              <span className="rounded-md bg-[#E0F4FD] px-2 py-0.5 text-[11px] font-bold text-[#0077C2]">
                                Dorso: {dorsal}
                              </span>
                            )}
                          </div>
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
                            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-neutral-500 hover:text-red-600"
                          >
                            <Trash2 className="size-3.5" />
                            Eliminar
                          </button>
                        </div>

                        <div className="flex items-center gap-2 rounded-xl border border-neutral-200 px-2 py-1">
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
                            className="grid size-7 place-items-center rounded-lg hover:bg-neutral-100"
                            aria-label="Restar unidad"
                          >
                            <Minus className="size-3.5" />
                          </button>
                          <span className="w-6 text-center font-display text-sm font-bold tabular">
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
                            className="grid size-7 place-items-center rounded-lg hover:bg-neutral-100"
                            aria-label="Sumar unidad"
                          >
                            <Plus className="size-3.5" />
                          </button>
                        </div>

                        <div className="w-28 text-right">
                          <p className="font-display text-base font-bold text-[#0B0D11] tabular">
                            {formatUYU(item.unitPrice * item.quantity)}
                          </p>
                          <p className="text-[11px] text-neutral-500 tabular">
                            {formatUYU(item.unitPrice)} c/u
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </m.div>
            )}

            {step === 2 && (
              <m.div
                key="step-2"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: EASE_OUT }}
                className="space-y-5 rounded-2xl border border-black/[0.06] bg-white p-5 shadow-float sm:p-6"
              >
                <h2 className="font-display text-lg font-bold text-[#0B0D11]">
                  Datos de contacto y forma de entrega
                </h2>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-neutral-700">
                      Nombre y apellido
                    </label>
                    <input
                      type="text"
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder="Ej. Martín Rodríguez"
                      className="h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm outline-none focus:border-[#0077C2]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-neutral-700">
                      Celular de contacto (Uruguay)
                    </label>
                    <input
                      type="tel"
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      placeholder="Ej. 099 123 456"
                      className="h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm outline-none focus:border-[#0077C2]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Departamento
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="h-10 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm outline-none focus:border-[#0077C2]"
                  >
                    {URUGUAY_DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                    Elegí cómo recibir tu compra
                  </p>
                  {shippingQuotes.map((q) => (
                    <label
                      key={q.method}
                      className={`flex cursor-pointer items-center justify-between rounded-xl border p-3.5 transition ${
                        shippingMethod === q.method
                          ? "border-2 border-[#0B0D11] bg-[#F8FBFE]"
                          : "border-neutral-200 hover:border-[#0077C2]"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="shippingMethod"
                          checked={shippingMethod === q.method}
                          onChange={() => setShippingMethod(q.method)}
                          className="mt-1 size-4 accent-[#0B0D11]"
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-[#0B0D11]">
                              {q.label}
                            </span>
                            {q.badge && (
                              <span className="rounded-full bg-[#24B3F0]/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0064A6]">
                                {q.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-neutral-600">{q.eta}</p>
                        </div>
                      </div>
                      <span
                        className={`font-display text-sm font-bold tabular ${
                          q.isFree ? "text-[#0E9F6E]" : "text-[#0B0D11]"
                        }`}
                      >
                        {q.isFree ? "Sin costo" : formatUYU(q.cost)}
                      </span>
                    </label>
                  ))}
                </div>

                {shippingMethod === "retiro_sucursal" ? (
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="flex items-center gap-1.5 text-sm font-bold text-[#0B0D11]">
                        <MapPin className="size-4 text-[#0077C2]" />
                        Elegí tu punto de retiro en el mapa
                      </p>
                      {pickupPoint && (
                        <span className="text-xs font-semibold text-[#0E9F6E]">
                          Elegido: {pickupPoint.name}
                        </span>
                      )}
                    </div>
                    <PickupPointsMap
                      department={department}
                      selectedPoint={pickupPoint}
                      onSelectPoint={(pt) => {
                        setPickupPoint(pt);
                        toast.success(`Punto seleccionado: ${pt.name}`);
                      }}
                    />
                  </div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-[1.5fr_0.5fr]">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-neutral-700">
                        Dirección de entrega (Calle, número, apto / esquina)
                      </label>
                      <input
                        type="text"
                        value={shippingAddress}
                        onChange={(e) => setShippingAddress(e.target.value)}
                        placeholder="Ej. Av. 18 de Julio 1450, Apto 402"
                        className="h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm outline-none focus:border-[#0077C2]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-neutral-700">
                        Código postal
                      </label>
                      <input
                        type="text"
                        value={shippingPostalCode}
                        onChange={(e) => setShippingPostalCode(e.target.value)}
                        placeholder="11200"
                        className="h-10 w-full rounded-xl border border-neutral-300 px-3 text-sm outline-none focus:border-[#0077C2]"
                      />
                    </div>
                  </div>
                )}

                <div className="flex justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="rounded-xl border border-neutral-300 px-4 py-2.5 text-sm font-semibold text-neutral-700 hover:bg-neutral-50"
                  >
                    Volver
                  </button>
                  <button
                    type="button"
                    onClick={handleContinueToPayment}
                    className="press rounded-xl bg-[#0B0D11] px-6 py-2.5 text-sm font-bold text-white hover:bg-neutral-800"
                  >
                    Continuar al pago
                  </button>
                </div>
              </m.div>
            )}

            {step === 3 && (
              <m.div
                key="step-3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: EASE_OUT }}
                className="space-y-5 rounded-2xl border border-black/[0.06] bg-white p-5 shadow-float sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-bold text-[#0B0D11]">
                    Elegí tu medio de pago
                  </h2>
                  <span className="rounded-full bg-[#24B3F0]/15 px-3 py-1 text-xs font-bold text-[#0064A6]">
                    Checkout simulado GOLTEX.uy
                  </span>
                </div>

                <div className="space-y-2.5">
                  {(Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]).map(
                    (pm) => (
                      <label
                        key={pm}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition ${
                          paymentMethod === pm
                            ? "border-2 border-[#0B0D11] bg-[#F8FBFE]"
                            : "border-neutral-200 hover:border-[#0077C2]"
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          checked={paymentMethod === pm}
                          onChange={() => setPaymentMethod(pm)}
                          className="size-4 accent-[#0B0D11]"
                        />
                        <CreditCard className="size-4 text-[#0077C2]" />
                        <span className="text-sm font-semibold text-[#0B0D11]">
                          {PAYMENT_METHOD_LABELS[pm]}
                        </span>
                      </label>
                    )
                  )}
                </div>

                {paymentMethod === "credito" && (
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-neutral-700">
                      Cantidad de cuotas sin recargo
                    </label>
                    <select
                      value={installments}
                      onChange={(e) => setInstallments(Number(e.target.value))}
                      className="h-10 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm font-medium text-[#0B0D11]"
                    >
                      {[1, 3, 6, 12].map((n) => (
                        <option key={n} value={n}>
                          {n === 1
                            ? `1 pago de ${formatUYU(total)}`
                            : formatInstallment(total, n)}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="flex justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="rounded-xl border border-neutral-300 px-4 py-2.5 text-sm font-semibold text-neutral-700 hover:bg-neutral-50"
                  >
                    Volver
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="press rounded-xl bg-[#0B0D11] px-6 py-2.5 text-sm font-bold text-white hover:bg-neutral-800"
                  >
                    Revisar y confirmar
                  </button>
                </div>
              </m.div>
            )}

            {step === 4 && (
              <m.div
                key="step-4"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: EASE_OUT }}
                className="space-y-5 rounded-2xl border border-black/[0.06] bg-white p-5 shadow-float sm:p-6"
              >
                <h2 className="font-display text-lg font-bold text-[#0B0D11]">
                  Revisá y confirmá tu compra
                </h2>

                <div className="grid gap-4 rounded-xl border border-black/[0.06] bg-[#FAFAFB] p-4 text-sm sm:grid-cols-2">
                  <div>
                    <p className="flex items-center gap-1.5 font-bold text-[#0B0D11]">
                      <Truck className="size-4 text-[#0077C2]" />
                      Entrega
                    </p>
                    <p className="mt-1 font-medium text-neutral-800">
                      {activeQuote.label}
                    </p>
                    <p className="text-xs text-neutral-600">
                      {shippingMethod === "retiro_sucursal" && pickupPoint
                        ? `${pickupPoint.name} · ${pickupPoint.address}`
                        : `${shippingAddress}, ${department}`}
                    </p>
                  </div>
                  <div>
                    <p className="flex items-center gap-1.5 font-bold text-[#0B0D11]">
                      <CreditCard className="size-4 text-[#0077C2]" />
                      Pago
                    </p>
                    <p className="mt-1 font-medium text-neutral-800">
                      {PAYMENT_METHOD_LABELS[paymentMethod]}
                    </p>
                    {paymentMethod === "credito" && (
                      <p className="text-xs font-semibold text-[#0077C2]">
                        {formatInstallment(total, installments)}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="rounded-xl border border-neutral-300 px-4 py-2.5 text-sm font-semibold text-neutral-700 hover:bg-neutral-50"
                  >
                    Volver
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void handleConfirmOrder()}
                    className="press inline-flex items-center gap-2 rounded-xl bg-[#0E9F6E] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#0B875D] disabled:opacity-60"
                  >
                    <CheckCircle2 className="size-4" />
                    {submitting ? "Confirmando pedido..." : "Confirmar compra"}
                  </button>
                </div>
              </m.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right: Order Summary */}
        <aside className="h-fit space-y-4 rounded-2xl border border-black/[0.06] bg-white p-5 shadow-float lg:sticky lg:top-28">
          <h2 className="border-b border-black/[0.06] pb-3 font-display text-base font-bold text-[#0B0D11]">
            Resumen de compra
          </h2>

          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between text-neutral-700">
              <span>Productos ({cart.reduce((a, b) => a + b.quantity, 0)})</span>
              <span className="tabular">{formatUYU(cartSubtotal)}</span>
            </div>

            {couponCalc.discountAmount > 0 && (
              <div className="flex justify-between font-semibold text-[#0E9F6E]">
                <span>Cupón {couponCalc.appliedCode}</span>
                <span className="tabular">
                  -{formatUYU(couponCalc.discountAmount)}
                </span>
              </div>
            )}

            <div className="flex justify-between text-neutral-700">
              <span>Envío ({department})</span>
              <span
                className={`font-semibold tabular ${
                  activeQuote.cost === 0 ? "text-[#0E9F6E]" : ""
                }`}
              >
                {activeQuote.cost === 0 ? "Sin costo" : formatUYU(activeQuote.cost)}
              </span>
            </div>

            <div className="flex justify-between border-t border-black/[0.07] pt-3 font-display text-lg font-bold text-[#0B0D11]">
              <span>Total</span>
              <span className="tabular">{formatUYU(total)}</span>
            </div>
          </div>

          {step === 1 && (
            <>
              <form onSubmit={handleApplyCoupon} className="flex gap-2 pt-2">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute left-2.5 top-3 size-3.5 text-neutral-400" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Cupón (GOLTEX10)"
                    className="h-9 w-full rounded-xl border border-neutral-300 pl-8 pr-2.5 text-xs uppercase outline-none focus:border-[#0077C2]"
                  />
                </div>
                <button
                  type="submit"
                  className="h-9 rounded-xl border border-[#0B0D11] px-3 text-xs font-bold text-[#0B0D11] transition hover:bg-neutral-100"
                >
                  Aplicar
                </button>
              </form>

              <div className="flex flex-wrap gap-1.5">
                {COUPON_LIST.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => applyCouponValue(c.code)}
                    className="rounded-lg bg-[#F3F5F8] px-2.5 py-1 text-[11px] font-bold text-[#0077C2] transition hover:bg-sky-100"
                  >
                    + {c.code}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => void handleContinueToShipping()}
                className="press flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B0D11] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-neutral-800"
              >
                <span>Continuar compra</span>
                <ArrowRight className="size-4 text-[#24B3F0]" />
              </button>
            </>
          )}

          <div className="flex items-start gap-2 pt-1 text-xs text-neutral-500">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#0077C2]" />
            <span>
              Garantía Oficial GOLTEX.uy con stock verificado en tiempo real.
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}

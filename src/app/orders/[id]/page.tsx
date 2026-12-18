"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { m } from "motion/react";
import {
  CheckCircle2,
  ChevronLeft,
  MapPin,
  PackageCheck,
  Truck,
} from "lucide-react";
import { useStore } from "@/context/StoreProvider";
import { getAuthHeaders } from "@/lib/firebase/store-api";
import {
  formatPersonalizationLabel,
  formatUYU,
  PAYMENT_METHOD_LABELS,
} from "@/lib/uruguay/shipping";
import { JerseyVisual } from "@/components/store/JerseyVisual";
import { EASE_OUT } from "@/lib/motion";
import { STATUS_LABELS, type Order } from "@/types/store";

const STAGE_LABELS = [
  "Confirmada",
  "Preparando",
  "Despachado",
  "En camino",
  "Entregado",
];

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const { user, authLoading, ensureSignedIn } = useStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const headers = await getAuthHeaders();
        const res = await fetch(`/api/orders/${encodeURIComponent(params.id)}`, {
          headers,
        });
        const data = (await res.json().catch(() => ({}))) as {
          order?: Order;
          error?: string;
        };
        if (!res.ok || !data.order) {
          if (!cancelled) setError(data.error || "No pudimos cargar el pedido.");
          return;
        }
        if (!cancelled) setOrder(data.order);
      } catch {
        if (!cancelled) setError("Error de conexión al consultar tu compra.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user, authLoading, params.id]);

  if (!user && !authLoading) {
    return (
      <div className="mx-auto max-w-[700px] px-4 py-12 text-center">
        <div className="rounded-2xl border border-black/[0.07] bg-white p-8 shadow-float">
          <h1 className="font-display text-xl font-bold text-[#0B0D11]">
            Ingresá con Google para ver el seguimiento
          </h1>
          <button
            type="button"
            onClick={() => void ensureSignedIn()}
            className="press mt-4 rounded-xl bg-[#0B0D11] px-5 py-2.5 text-sm font-bold text-white"
          >
            Ingresar con Google
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-8">
        <div className="h-72 animate-pulse rounded-2xl bg-white" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-[700px] px-4 py-12 text-center">
        <div className="rounded-2xl border border-black/[0.07] bg-white p-8 shadow-float">
          <p className="text-base font-semibold text-red-700">
            {error || "Pedido no encontrado."}
          </p>
          <Link
            href="/orders"
            className="press mt-4 inline-block rounded-xl bg-[#0B0D11] px-5 py-2.5 text-sm font-bold text-white"
          >
            Volver a Mis compras
          </Link>
        </div>
      </div>
    );
  }

  const isDelivered = order.status === "entregado";

  return (
    <div className="mx-auto max-w-[960px] space-y-5 px-4 py-7 sm:px-5">
      <Link
        href="/orders"
        className="inline-flex items-center gap-1 text-xs font-bold text-[#0077C2] hover:underline"
      >
        <ChevronLeft className="size-4" />
        Volver a Mis compras
      </Link>

      {/* Confirmation Banner */}
      <div className="rounded-2xl border border-white/10 bg-[#0B0D11] p-6 text-white shadow-hero">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`grid size-11 place-items-center rounded-xl ${
                isDelivered
                  ? "bg-[#0E9F6E]/20 text-[#0E9F6E]"
                  : "bg-[#24B3F0]/20 text-[#24B3F0]"
              }`}
            >
              <CheckCircle2 className="size-6" />
            </div>
            <div>
              <h1 className="font-display text-lg font-bold sm:text-xl">
                Pedido {order.orderCode} · {STATUS_LABELS[order.status]}
              </h1>
              <p className="text-xs text-neutral-300">
                Comprador: {order.buyerName} ({order.buyerPhone})
              </p>
            </div>
          </div>
          <span className="rounded-full bg-[#24B3F0] px-3 py-1 font-display text-xs font-bold text-[#0B0D11]">
            Etapa {order.trackingStage} de 5
          </span>
        </div>

        {/* 5-Stage Animated Stepper */}
        <div className="mt-6 grid grid-cols-5 gap-2">
          {STAGE_LABELS.map((label, idx) => {
            const stageNum = idx + 1;
            const active = stageNum <= order.trackingStage;
            return (
              <div key={label} className="text-center">
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/15">
                  <m.div
                    initial={{ width: 0 }}
                    animate={{ width: active ? "100%" : "0%" }}
                    transition={{
                      duration: 0.4,
                      delay: idx * 0.06,
                      ease: EASE_OUT,
                    }}
                    className={`h-full rounded-full ${
                      isDelivered ? "bg-[#0E9F6E]" : "bg-[#24B3F0]"
                    }`}
                  />
                </div>
                <p
                  className={`mt-1.5 text-[11px] font-semibold ${
                    active ? "text-white" : "text-neutral-500"
                  }`}
                >
                  {label}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tracking Events Timeline */}
      <section className="rounded-2xl border border-black/[0.06] bg-white p-6 shadow-float">
        <h2 className="mb-4 flex items-center gap-2 font-display text-base font-bold text-[#0B0D11]">
          <Truck className="size-5 text-[#0077C2]" />
          Seguimiento de tu envío GOLTEX.uy
        </h2>
        <div className="space-y-4">
          {[...order.trackingEvents].reverse().map((ev, idx) => (
            <div
              key={idx}
              className="flex gap-3 border-l-2 border-[#24B3F0] pl-4"
            >
              <PackageCheck className="mt-0.5 size-4 shrink-0 text-[#0077C2]" />
              <div>
                <p className="text-sm font-bold text-[#0B0D11]">{ev.title}</p>
                <p className="text-xs font-semibold text-[#0077C2]">
                  {ev.location}
                </p>
                <p className="mt-0.5 text-xs text-neutral-600">{ev.detail}</p>
                <p className="mt-1 text-[11px] text-neutral-400">
                  {new Date(ev.occurredAt).toLocaleString("es-UY")}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Items + Shipping/Payment Details */}
      <div className="grid gap-5 md:grid-cols-2">
        <section className="rounded-2xl border border-black/[0.06] bg-white p-6 shadow-float">
          <h2 className="mb-3 font-display text-base font-bold text-[#0B0D11]">
            Camisetas en este pedido
          </h2>
          <div className="space-y-3">
            {order.items.map((item, idx) => {
              const dorsal = formatPersonalizationLabel(
                item.customName,
                item.customNumber
              );
              return (
                <div key={idx} className="flex items-center gap-3">
                  <div className="size-14 shrink-0 overflow-hidden rounded-xl">
                    <JerseyVisual
                      product={{
                        id: item.productId,
                        title: item.title,
                        images: item.image ? [item.image] : [],
                      }}
                      imgClassName="p-1"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#0B0D11]">
                      {item.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-500">
                      <span>
                        Talle {item.size} · Cant. {item.quantity}
                      </span>
                      {dorsal && (
                        <span className="rounded bg-[#E0F4FD] px-1.5 py-0.5 text-[10px] font-bold text-[#0077C2]">
                          Dorso: {dorsal}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="font-display text-sm font-bold tabular">
                    {formatUYU(item.unitPrice * item.quantity)}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="mt-4 space-y-1.5 border-t border-black/[0.06] pt-3 text-sm">
            <div className="flex justify-between text-neutral-600">
              <span>Subtotal</span>
              <span className="tabular">{formatUYU(order.subtotal)}</span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-[#0E9F6E]">
                <span>Cupón ({order.couponCode})</span>
                <span className="tabular">-{formatUYU(order.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-neutral-600">
              <span>Envío</span>
              <span className="tabular">
                {order.shippingCost === 0
                  ? "Sin costo"
                  : formatUYU(order.shippingCost)}
              </span>
            </div>
            <div className="flex justify-between pt-2 font-display text-base font-bold text-[#0B0D11]">
              <span>Total</span>
              <span className="tabular">{formatUYU(order.total)}</span>
            </div>
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-black/[0.06] bg-white p-6 shadow-float">
          <div>
            <h2 className="flex items-center gap-1.5 font-display text-base font-bold text-[#0B0D11]">
              <MapPin className="size-4 text-[#0077C2]" />
              Dirección / Punto de retiro
            </h2>
            <p className="mt-1 text-sm text-neutral-700">
              Departamento: <strong>{order.shippingDepartment}</strong>
            </p>
            {order.pickupPoint ? (
              <div className="mt-2 rounded-xl border border-[#24B3F0]/35 bg-[#F8FBFE] p-3 text-xs">
                <p className="font-bold text-[#0064A6]">
                  {order.pickupPoint.name}
                </p>
                <p className="mt-0.5 text-neutral-700">
                  {order.pickupPoint.address}
                </p>
              </div>
            ) : (
              <p className="mt-1 text-sm text-neutral-600">
                {order.shippingAddress}
                {order.shippingPostalCode
                  ? ` (CP ${order.shippingPostalCode})`
                  : ""}
              </p>
            )}
          </div>

          <div className="border-t border-black/[0.06] pt-3">
            <h3 className="text-sm font-bold text-[#0B0D11]">Medio de pago</h3>
            <p className="mt-1 text-sm text-neutral-700">
              {PAYMENT_METHOD_LABELS[order.paymentMethod]}
            </p>
            {order.paymentMethod === "credito" && order.installments > 1 && (
              <p className="text-xs font-semibold text-[#0077C2]">
                {order.installments} cuotas sin recargo
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

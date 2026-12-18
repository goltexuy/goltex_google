"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { m } from "motion/react";
import { Package, PackageCheck, RotateCcw, Truck } from "lucide-react";
import { useStore } from "@/context/StoreProvider";
import { subscribeUserOrders } from "@/lib/firebase/store-api";
import { formatUYU } from "@/lib/uruguay/shipping";
import { JerseyVisual } from "@/components/store/JerseyVisual";
import { EASE_OUT } from "@/lib/motion";
import { STATUS_LABELS, type Order } from "@/types/store";

export default function OrdersPage() {
  const router = useRouter();
  const { user, authLoading, ensureSignedIn, addManyToCart } = useStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "active" | "delivered">("all");
  const [reorderingId, setReorderingId] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setOrders([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = subscribeUserOrders(user.uid, (list) => {
      setOrders(list);
      setLoading(false);
    });
    return () => unsub();
  }, [user, authLoading]);

  const visibleOrders = orders.filter((o) => {
    if (filter === "delivered") return o.status === "entregado";
    if (filter === "active") return o.status !== "entregado";
    return true;
  });

  const handleBuyAgain = async (order: Order) => {
    setReorderingId(order.id);
    try {
      const ok = await addManyToCart(
        order.items.map((item) => ({
          productId: item.productId,
          slug: item.slug,
          title: item.title,
          category: item.category,
          image: item.image,
          size: item.size,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          ...(item.customName ? { customName: item.customName } : {}),
          ...(item.customNumber ? { customNumber: item.customNumber } : {}),
        })),
        false
      );
      if (ok) {
        router.push("/cart");
      }
    } finally {
      setReorderingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-[1040px] px-4 py-7 sm:px-5">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#0077C2]">
            Seguimiento GOLTEX.uy
          </span>
          <h1 className="mt-0.5 font-display text-2xl font-bold tracking-tight text-[#0B0D11] sm:text-3xl">
            Mis compras
          </h1>
          <p className="text-sm text-neutral-600">
            Seguimiento paso a paso de tus pedidos y comprobantes en $U.
          </p>
        </div>

        {user && (
          <div className="flex gap-1 rounded-xl border border-black/[0.06] bg-white p-1 text-xs font-bold shadow-float">
            {[
              { id: "all", label: "Todas" },
              { id: "active", label: "En camino" },
              { id: "delivered", label: "Entregadas" },
            ].map((t) => {
              const selected = filter === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() =>
                    setFilter(t.id as "all" | "active" | "delivered")
                  }
                  className={`relative rounded-lg px-3 py-1.5 transition ${
                    selected
                      ? "text-white"
                      : "text-neutral-700 hover:text-[#0B0D11]"
                  }`}
                >
                  {selected && (
                    <m.span
                      layoutId="orders-filter-pill"
                      transition={{ duration: 0.2, ease: EASE_OUT }}
                      className="absolute inset-0 rounded-lg bg-[#0B0D11]"
                    />
                  )}
                  <span className="relative z-10">{t.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {!user ? (
        <div className="rounded-2xl border border-black/[0.07] bg-white p-10 text-center shadow-float">
          <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#F3F5F8] text-[#0077C2]">
            <Package className="size-7" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-[#0B0D11]">
            Ingresá con Google para ver tus compras
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            Consultá el estado de envío en tiempo real y tus comprobantes.
          </p>
          <button
            type="button"
            onClick={() => void ensureSignedIn()}
            className="press mt-5 rounded-xl bg-[#0B0D11] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-neutral-800"
          >
            Ingresar con Google
          </button>
        </div>
      ) : loading ? (
        <div className="space-y-3">
          <div className="h-40 animate-pulse rounded-2xl bg-white" />
          <div className="h-40 animate-pulse rounded-2xl bg-white" />
        </div>
      ) : visibleOrders.length === 0 ? (
        <div className="rounded-2xl border border-black/[0.07] bg-white p-10 text-center shadow-float">
          <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-[#F3F5F8] text-neutral-400">
            <Truck className="size-7" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-[#0B0D11]">
            Aún no tenés compras registradas
          </h2>
          <Link
            href="/products"
            className="press mt-5 inline-block rounded-xl bg-[#0B0D11] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-neutral-800"
          >
            Explorar camisetas
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleOrders.map((order) => {
            const isDelivered = order.status === "entregado";
            return (
              <article
                key={order.id}
                className="rounded-2xl border border-black/[0.06] bg-white p-5 shadow-float"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] pb-3 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-display font-bold text-[#0B0D11]">
                      Pedido {order.orderCode}
                    </span>
                    <span className="text-neutral-500">
                      · {new Date(order.createdAt).toLocaleDateString("es-UY")}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-bold ${
                      isDelivered
                        ? "bg-emerald-50 text-[#0E9F6E]"
                        : "bg-[#24B3F0]/15 text-[#0064A6]"
                    }`}
                  >
                    <PackageCheck className="size-3.5" />
                    {STATUS_LABELS[order.status]}
                  </span>
                </div>

                <div className="mt-3.5 space-y-3">
                  {order.items.map((item, idx) => (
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
                        <p className="text-xs text-neutral-500">
                          Talle {item.size} · {item.quantity}{" "}
                          {item.quantity === 1 ? "unidad" : "unidades"}
                        </p>
                      </div>
                      <span className="font-display text-sm font-bold text-[#0B0D11] tabular">
                        {formatUYU(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* 5-step visual progress bar */}
                <div className="mt-4">
                  <div className="grid grid-cols-5 gap-1.5">
                    {[1, 2, 3, 4, 5].map((stage) => (
                      <span
                        key={stage}
                        className={`h-1.5 rounded-full transition-colors ${
                          stage <= order.trackingStage
                            ? isDelivered
                              ? "bg-[#0E9F6E]"
                              : "bg-[#24B3F0]"
                            : "bg-neutral-200"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.06] pt-3.5">
                  <div className="text-sm">
                    <span className="text-neutral-600">Total abonado: </span>
                    <strong className="font-display text-[#0B0D11] tabular">
                      {formatUYU(order.total)}
                    </strong>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={reorderingId === order.id}
                      onClick={() => void handleBuyAgain(order)}
                      className="press inline-flex items-center gap-1.5 rounded-xl border border-neutral-300 px-3.5 py-2 text-xs font-bold text-[#0B0D11] transition hover:bg-neutral-50 disabled:opacity-60"
                    >
                      <RotateCcw className="size-3.5" />
                      {reorderingId === order.id
                        ? "Agregando..."
                        : "Volver a comprar"}
                    </button>
                    <Link
                      href={`/orders/${order.id}`}
                      className="press rounded-xl bg-[#0B0D11] px-4 py-2 text-xs font-bold text-white transition hover:bg-neutral-800"
                    >
                      Ver seguimiento
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

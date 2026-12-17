"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { m } from "motion/react";
import {
  Archive,
  CheckCircle2,
  Edit3,
  MessageSquare,
  Package,
  Plus,
  Shield,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/context/StoreProvider";
import { getAuthHeaders } from "@/lib/firebase/store-api";
import { formatUYU } from "@/lib/uruguay/shipping";
import { JerseyVisual } from "@/components/store/JerseyVisual";
import { EASE_OUT } from "@/lib/motion";
import {
  CATEGORY_LABELS,
  STATUS_LABELS,
  type Order,
  type Product,
  type ProductQuestion,
} from "@/types/store";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

function getDefaultStageDraft(order: Order) {
  return {
    stage: Math.min(5, order.trackingStage + 1),
    location: "Centro de Distribución GOLTEX.uy · Montevideo",
    detail: "Pedido actualizado desde despacho oficial.",
  };
}

export default function AdminDashboardPage() {
  const { user, authLoading, isAdmin, ensureSignedIn, refreshProducts } =
    useStore();

  const [tab, setTab] = useState<"products" | "orders" | "questions">(
    "products"
  );
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [questions, setQuestions] = useState<ProductQuestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [stageDrafts, setStageDrafts] = useState<
    Record<string, { stage: number; location: string; detail: string }>
  >({});

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      const [pRes, oRes, qRes] = await Promise.all([
        fetch("/api/admin/products", { headers }),
        fetch("/api/admin/orders", { headers }),
        fetch("/api/admin/questions", { headers }),
      ]);
      const [pData, oData, qData] = await Promise.all([
        pRes.json().catch(() => ({})),
        oRes.json().catch(() => ({})),
        qRes.json().catch(() => ({})),
      ]);
      if (pRes.ok) setProducts(pData.products ?? []);
      if (oRes.ok) setOrders(oData.orders ?? []);
      if (qRes.ok) setQuestions(qData.questions ?? []);
    } catch {
      toast.error("Error al cargar datos del panel administrador.");
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      void loadAdminData();
    }
  }, [isAdmin, loadAdminData]);

  const handleToggleArchive = async (p: Product) => {
    setBusyId(p.id);
    try {
      const nextStatus = p.status === "active" ? "archived" : "active";
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/products/${p.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast.error(data.error || "No pudimos actualizar el estado.");
        return;
      }
      toast.success(
        nextStatus === "active" ? "Producto activado." : "Producto pausado."
      );
      await Promise.all([loadAdminData(), refreshProducts()]);
    } catch {
      toast.error("Error de red al actualizar el estado.");
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    setBusyId(productToDelete.id);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/products/${productToDelete.id}`, {
        method: "DELETE",
        headers,
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast.error(data.error || "No pudimos eliminar el producto.");
        return;
      }
      toast.success(`"${productToDelete.title}" eliminado del catálogo.`);
      setProductToDelete(null);
      await Promise.all([loadAdminData(), refreshProducts()]);
    } catch {
      toast.error("Error de red al eliminar el producto.");
    } finally {
      setBusyId(null);
    }
  };

  const handleAdvanceOrder = async (order: Order) => {
    const draft = stageDrafts[order.id] ?? getDefaultStageDraft(order);
    setBusyId(order.id);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify({
          trackingStage: draft.stage,
          location: draft.location.trim(),
          detail: draft.detail.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast.error(data.error || "No pudimos actualizar el envío.");
        return;
      }
      toast.success(
        `Pedido ${order.orderCode} actualizado a etapa ${draft.stage}.`
      );
      await loadAdminData();
    } catch {
      toast.error("Error de conexión al actualizar el pedido.");
    } finally {
      setBusyId(null);
    }
  };

  const handleReplyQuestion = async (q: ProductQuestion) => {
    const answer = (replyDrafts[q.id] || "").trim();
    if (answer.length < 2) {
      toast.error("Escribí una respuesta antes de enviar.");
      return;
    }
    setBusyId(q.id);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/questions/${q.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify({ answer }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast.error(data.error || "No pudimos responder la consulta.");
        return;
      }
      toast.success("Respuesta publicada en el producto.");
      setReplyDrafts((prev) => ({ ...prev, [q.id]: "" }));
      await loadAdminData();
    } catch {
      toast.error("Error de red al enviar la respuesta.");
    } finally {
      setBusyId(null);
    }
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-[1100px] p-6">
        <div className="h-64 animate-pulse rounded-2xl bg-white" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-[680px] px-4 py-14 text-center">
        <div className="rounded-2xl border border-black/[0.07] bg-white p-8 shadow-float">
          <Shield className="mx-auto size-11 text-[#0077C2]" />
          <h1 className="mt-3 font-display text-xl font-bold text-[#0B0D11]">
            Panel Administrador de GOLTEX.uy
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Iniciá sesión con la cuenta administradora autorizada para gestionar catálogo, pedidos y consultas.
          </p>
          <button
            type="button"
            onClick={() => void ensureSignedIn()}
            className="press mt-5 rounded-xl bg-[#0B0D11] px-5 py-2.5 text-sm font-bold text-white hover:bg-neutral-800"
          >
            Ingresar con Google
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-[680px] px-4 py-14 text-center">
        <div className="rounded-2xl border border-red-200 bg-white p-8 shadow-float">
          <Shield className="mx-auto size-11 text-red-600" />
          <h1 className="mt-3 font-display text-xl font-bold text-[#0B0D11]">
            Acceso restringido
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Tu cuenta ({user.email}) tiene permisos de comprador. Solo la cuenta administradora autorizada puede gestionar la tienda.
          </p>
          <Link
            href="/"
            className="press mt-5 inline-block rounded-xl bg-[#0B0D11] px-5 py-2.5 text-sm font-bold text-white"
          >
            Volver a la tienda
          </Link>
        </div>
      </div>
    );
  }

  const pendingQuestionsCount = questions.filter((q) => !q.answer).length;

  return (
    <div className="mx-auto max-w-[1240px] space-y-6 px-4 py-7 sm:px-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-black/[0.06] bg-white p-5 shadow-float">
        <div>
          <div className="flex items-center gap-3">
            <img
              src="/logos/logo_horizontal_texto_negro.webp"
              alt="GOLTEX.uy"
              className="h-8 w-auto object-contain"
            />
            <h1 className="font-display text-lg font-bold text-[#0B0D11] sm:text-xl">
              Panel Administrador
            </h1>
          </div>
          <p className="mt-1 text-xs text-neutral-500">
            Sesión verificada: {user.email}
          </p>
        </div>
        <Link
          href="/admin/products/create"
          className="press inline-flex items-center gap-1.5 rounded-xl bg-[#0B0D11] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-neutral-800"
        >
          <Plus className="size-4 text-[#24B3F0]" />
          Nuevo producto
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-black/[0.06] bg-white p-1.5 shadow-float w-fit">
        {[
          {
            id: "products" as const,
            icon: ShoppingBag,
            label: `Productos (${products.length})`,
          },
          {
            id: "orders" as const,
            icon: Package,
            label: `Pedidos (${orders.length})`,
          },
          {
            id: "questions" as const,
            icon: MessageSquare,
            label: `Consultas (${pendingQuestionsCount} pendientes)`,
          },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`relative inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition sm:text-sm ${
                active
                  ? "text-white"
                  : "text-neutral-600 hover:text-[#0B0D11]"
              }`}
            >
              {active && (
                <m.span
                  layoutId="admin-tab-pill"
                  transition={{ duration: 0.22, ease: EASE_OUT }}
                  className="absolute inset-0 rounded-lg bg-[#0B0D11]"
                />
              )}
              <Icon className="relative z-10 size-4" />
              <span className="relative z-10">{t.label}</span>
            </button>
          );
        })}
      </div>

      {loading && (
        <p className="text-sm font-medium text-neutral-600">
          Actualizando panel...
        </p>
      )}

      {tab === "products" && (
        <div className="overflow-x-auto rounded-2xl border border-black/[0.06] bg-white shadow-float">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-black/[0.06] bg-[#FAFAFB] text-[11px] font-bold uppercase tracking-wider text-neutral-500">
              <tr>
                <th className="px-4 py-3.5">Producto</th>
                <th className="px-4 py-3.5">Categoría</th>
                <th className="px-4 py-3.5">Precio ($U)</th>
                <th className="px-4 py-3.5">Stock total</th>
                <th className="px-4 py-3.5">Estado</th>
                <th className="px-4 py-3.5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05]">
              {products.map((p) => {
                const totalStock = p.variants.reduce(
                  (acc, v) => acc + v.stock,
                  0
                );
                const isBusy = busyId === p.id;
                return (
                  <tr key={p.id} className="hover:bg-[#FAFAFB]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="size-10 shrink-0 overflow-hidden rounded-lg">
                          <JerseyVisual product={p} imgClassName="p-1" />
                        </div>
                        <div className="min-w-0 max-w-[260px]">
                          <p className="truncate font-semibold text-[#0B0D11]">
                            {p.title}
                          </p>
                          <p className="text-xs text-neutral-500">{p.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-neutral-700">
                      {CATEGORY_LABELS[p.category]}
                    </td>
                    <td className="px-4 py-3 font-display font-bold text-[#0B0D11] tabular">
                      {p.price > 0 ? formatUYU(p.price) : "Consultar"}
                    </td>
                    <td className="px-4 py-3 tabular">{totalStock} u.</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          p.status === "active"
                            ? "bg-emerald-50 text-[#0E9F6E]"
                            : "bg-neutral-200 text-neutral-700"
                        }`}
                      >
                        {p.status === "active" ? "Activo" : "Pausado"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/admin/products/${p.id}/edit`}
                          className="rounded-lg border border-neutral-300 p-1.5 text-neutral-700 transition hover:bg-neutral-100"
                          title="Editar"
                        >
                          <Edit3 className="size-4" />
                        </Link>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleToggleArchive(p)}
                          className="rounded-lg border border-neutral-300 p-1.5 text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-50"
                          title="Pausar o activar"
                        >
                          <Archive className="size-4" />
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setProductToDelete(p)}
                          className="rounded-lg border border-red-200 p-1.5 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                          title="Eliminar"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === "orders" && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="rounded-2xl border border-black/[0.06] bg-white p-8 text-center text-sm text-neutral-500">
              Todavía no ingresaron pedidos en la tienda.
            </div>
          ) : (
            orders.map((order) => {
              const draft = stageDrafts[order.id] ?? getDefaultStageDraft(order);
              const isBusy = busyId === order.id;
              return (
                <div
                  key={order.id}
                  className="rounded-2xl border border-black/[0.06] bg-white p-5 shadow-float"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] pb-3">
                    <div>
                      <span className="font-display font-bold text-[#0B0D11]">
                        {order.orderCode}
                      </span>
                      <span className="ml-2 text-xs text-neutral-500">
                        {order.buyerName} · {order.buyerEmail} ·{" "}
                        {order.shippingDepartment}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="rounded-full bg-[#24B3F0]/15 px-2.5 py-1 font-bold text-[#0064A6]">
                        {STATUS_LABELS[order.status]} (Etapa {order.trackingStage}
                        /5)
                      </span>
                      <span className="font-display font-bold text-[#0B0D11] tabular">
                        {formatUYU(order.total)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 grid gap-3 sm:grid-cols-[135px_1fr_1.4fr_auto]">
                    <select
                      value={draft.stage}
                      onChange={(e) =>
                        setStageDrafts((prev) => ({
                          ...prev,
                          [order.id]: {
                            ...draft,
                            stage: Number(e.target.value),
                          },
                        }))
                      }
                      className="h-9 rounded-xl border border-neutral-300 bg-white px-2.5 text-xs font-semibold"
                    >
                      <option value={1}>1. Confirmada</option>
                      <option value={2}>2. Preparando</option>
                      <option value={3}>3. Despachado</option>
                      <option value={4}>4. En camino</option>
                      <option value={5}>5. Entregado</option>
                    </select>
                    <input
                      type="text"
                      value={draft.location}
                      onChange={(e) =>
                        setStageDrafts((prev) => ({
                          ...prev,
                          [order.id]: { ...draft, location: e.target.value },
                        }))
                      }
                      placeholder="Ubicación actual"
                      className="h-9 rounded-xl border border-neutral-300 px-3 text-xs"
                    />
                    <input
                      type="text"
                      value={draft.detail}
                      onChange={(e) =>
                        setStageDrafts((prev) => ({
                          ...prev,
                          [order.id]: { ...draft, detail: e.target.value },
                        }))
                      }
                      placeholder="Detalle de seguimiento"
                      className="h-9 rounded-xl border border-neutral-300 px-3 text-xs"
                    />
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleAdvanceOrder(order)}
                      className="press inline-flex h-9 items-center justify-center gap-1 rounded-xl bg-[#0B0D11] px-4 text-xs font-bold text-white hover:bg-neutral-800 disabled:opacity-50"
                    >
                      <CheckCircle2 className="size-3.5 text-[#24B3F0]" />
                      {isBusy ? "Guardando..." : "Actualizar"}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === "questions" && (
        <div className="space-y-3">
          {questions.length === 0 ? (
            <div className="rounded-2xl border border-black/[0.06] bg-white p-8 text-center text-sm text-neutral-500">
              No hay consultas registradas todavía.
            </div>
          ) : (
            questions.map((q) => {
              const isBusy = busyId === q.id;
              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-black/[0.06] bg-white p-4 shadow-float"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500">
                    <span className="font-bold text-[#0077C2]">
                      {q.productTitle}
                    </span>
                    <span>Por {q.authorName}</span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-[#0B0D11]">
                    {q.question}
                  </p>
                  {q.answer ? (
                    <p className="mt-2 rounded-xl bg-[#F8FBFE] p-2.5 text-xs text-[#0B0D11]">
                      <strong className="text-[#0077C2]">Respondida:</strong>{" "}
                      {q.answer}
                    </p>
                  ) : (
                    <div className="mt-3 flex gap-2">
                      <input
                        type="text"
                        value={replyDrafts[q.id] || ""}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({
                            ...prev,
                            [q.id]: e.target.value,
                          }))
                        }
                        placeholder="Escribí la respuesta oficial de GOLTEX.uy..."
                        className="h-9 flex-1 rounded-xl border border-neutral-300 px-3 text-xs outline-none focus:border-[#0077C2]"
                      />
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleReplyQuestion(q)}
                        className="press h-9 rounded-xl bg-[#0B0D11] px-4 text-xs font-bold text-white hover:bg-neutral-800 disabled:opacity-50"
                      >
                        {isBusy ? "Enviando..." : "Responder"}
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Delete Product Confirmation Dialog */}
      <Dialog
        open={Boolean(productToDelete)}
        onOpenChange={(open) => {
          if (!open) setProductToDelete(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-[#0B0D11]">
              Eliminar producto del catálogo
            </DialogTitle>
            <DialogDescription className="text-sm text-neutral-600">
              ¿Querés eliminar{" "}
              <strong className="text-[#0B0D11]">
                {productToDelete?.title}
              </strong>
              ? Esta acción quita el producto de la tienda y no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-2">
            <button
              type="button"
              onClick={() => setProductToDelete(null)}
              className="rounded-xl border border-neutral-300 px-4 py-2.5 text-sm font-semibold text-neutral-700 hover:bg-neutral-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={busyId !== null}
              onClick={() => void handleConfirmDelete()}
              className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60"
            >
              {busyId ? "Eliminando..." : "Confirmar eliminación"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

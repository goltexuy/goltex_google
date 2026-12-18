"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Instagram,
  Loader2,
  MapPin,
  Phone,
  Plus,
  ReceiptText,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/context/StoreProvider";
import { getAuthHeaders } from "@/lib/firebase/store-api";
import { formatUYU, URUGUAY_DEPARTMENTS } from "@/lib/uruguay/shipping";
import { AdminPageShell } from "@/components/admin/AdminPageShell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ManualSale } from "@/types/store";

interface UnifiedSale extends ManualSale {
  source: "manual" | "web";
}

const CHANNELS = [
  "Instagram",
  "WhatsApp",
  "TikTok",
  "Facebook",
  "Web GOLTEX.uy",
  "Presencial / Entrega en mano",
];

const PAYMENT_OPTIONS = [
  "Transferencia bancaria",
  "Mercado Pago",
  "Tarjeta de crédito",
  "Efectivo / Abitab / RedPagos",
];

const STATUS_OPTIONS = [
  "Confirmada",
  "En preparación",
  "Enviada",
  "Entregada",
  "Cancelada",
];

export function AdminSalesView() {
  const { isAdmin, products, refreshProducts } = useStore();
  const [sales, setSales] = useState<UnifiedSale[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [channelFilter, setChannelFilter] = useState("todos");
  const [statusFilter, setStatusFilter] = useState("todos");

  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [size, setSize] = useState("L");
  const [quantity, setQuantity] = useState("1");
  const [unitPrice, setUnitPrice] = useState("2200");
  const [unitCost, setUnitCost] = useState("0");
  const [customLabel, setCustomLabel] = useState("");
  const [salesChannel, setSalesChannel] = useState("Instagram");
  const [paymentMethod, setPaymentMethod] = useState("Transferencia bancaria");
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [buyerInstagram, setBuyerInstagram] = useState("");
  const [buyerDepartment, setBuyerDepartment] = useState("Montevideo");
  const [buyerAddress, setBuyerAddress] = useState("");
  const [shippingCost, setShippingCost] = useState("0");
  const [discountAmount, setDiscountAmount] = useState("0");
  const [decrementStock, setDecrementStock] = useState(true);

  const loadSales = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/sales", {
        headers,
        cache: "no-store",
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        sales?: UnifiedSale[];
      };
      if (res.ok && data.ok && data.sales) {
        setSales(data.sales);
      }
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadSales();
  }, [loadSales]);

  const handleSelectProduct = (pid: string) => {
    setSelectedProductId(pid);
    const prod = products.find((p) => p.id === pid);
    if (prod) {
      setUnitPrice(String(prod.price > 0 ? prod.price : 2200));
      setUnitCost(String(prod.costPrice ?? 0));
    }
  };

  const handleCreateSale = async (e: React.FormEvent) => {
    e.preventDefault();
    const prod = products.find((p) => p.id === selectedProductId);
    setSaving(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify({
          salesChannel,
          paymentMethod,
          buyerName: buyerName.trim(),
          buyerPhone: buyerPhone.trim(),
          buyerInstagram: buyerInstagram.trim(),
          buyerDepartment,
          buyerAddress: buyerAddress.trim(),
          shippingCost: Number(shippingCost) || 0,
          discountAmount: Number(discountAmount) || 0,
          decrementStock,
          items: [
            {
              productId: prod?.id || null,
              productTitle: prod?.title || "Camiseta GOLTEX.uy",
              team: prod?.team || "GOLTEX.uy",
              size,
              quantity: Number(quantity) || 1,
              unitPrice: Number(unitPrice) || 0,
              unitCost: Number(unitCost) || 0,
              customLabel: customLabel.trim(),
            },
          ],
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
      };
      if (!res.ok || !data.ok) {
        toast.error(data.message || "No pudimos registrar la venta.");
        return;
      }
      toast.success("Venta multicanal registrada correctamente.");
      setModalOpen(false);
      setBuyerName("");
      setBuyerPhone("");
      setBuyerInstagram("");
      setBuyerAddress("");
      setCustomLabel("");
      await Promise.all([loadSales(), refreshProducts()]);
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (saleId: string, nextStatus: string) => {
    const headers = await getAuthHeaders();
    const res = await fetch(`/api/admin/sales/${encodeURIComponent(saleId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      setSales((prev) =>
        prev.map((s) => (s.id === saleId ? { ...s, status: nextStatus } : s))
      );
      toast.success(`Estado actualizado a ${nextStatus}.`);
    } else {
      toast.error("No se pudo actualizar el estado.");
    }
  };

  const handleDeleteSale = async (saleId: string) => {
    const headers = await getAuthHeaders();
    const res = await fetch(`/api/admin/sales/${encodeURIComponent(saleId)}`, {
      method: "DELETE",
      headers,
    });
    if (res.ok) {
      setSales((prev) => prev.filter((s) => s.id !== saleId));
      toast.success("Venta eliminada.");
    } else {
      toast.error("No se pudo eliminar.");
    }
  };

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return sales.filter((s) => {
      if (channelFilter !== "todos" && s.salesChannel !== channelFilter)
        return false;
      if (statusFilter !== "todos" && s.status !== statusFilter) return false;
      if (q) {
        const hay = `${s.saleCode} ${s.buyerName} ${s.buyerPhone} ${s.buyerInstagram} ${s.salesChannel} ${s.items
          .map((i) => `${i.team} ${i.productTitle}`)
          .join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [sales, searchTerm, channelFilter, statusFilter]);

  const totals = useMemo(() => {
    const active = filtered.filter((s) => s.status !== "Cancelada");
    return {
      count: active.length,
      revenue: active.reduce((a, b) => a + b.totalRevenue, 0),
      profit: active.reduce((a, b) => a + b.netProfit, 0),
    };
  }, [filtered]);

  return (
    <AdminPageShell
      title="Ventas Multicanal y Compradores"
      subtitle="Unifica pedidos recibidos por la tienda web con ventas cerradas en Instagram, WhatsApp, TikTok o presenciales"
      actions={
        <Button
          type="button"
          variant="ink"
          size="sm"
          onClick={() => setModalOpen(true)}
        >
          <Plus className="size-4 text-[#24B3F0]" />
          Registrar venta manual
        </Button>
      }
    >
      {/* Filters & KPI Strip */}
      <div className="grid gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-black/[0.06] bg-white p-4 shadow-float">
          <p className="text-xs font-semibold text-neutral-500">
            Ventas filtradas
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-[#0B0D11] tabular">
            {totals.count}
          </p>
        </div>
        <div className="rounded-2xl border border-black/[0.06] bg-white p-4 shadow-float">
          <p className="text-xs font-semibold text-neutral-500">Facturado</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#0077C2] tabular">
            {formatUYU(totals.revenue)}
          </p>
        </div>
        <div className="rounded-2xl bg-[#0B0D11] p-4 text-white shadow-float">
          <p className="text-xs font-semibold text-neutral-300">Ganancia neta</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#0E9F6E] tabular">
            {formatUYU(totals.profit)}
          </p>
        </div>
        <div className="flex flex-col justify-center gap-2 rounded-2xl border border-black/[0.06] bg-white p-3.5 shadow-float">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 size-3.5 text-neutral-400" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar comprador o código..."
              className="h-8 w-full rounded-lg border border-neutral-200 pl-8 pr-2 text-xs outline-none focus:border-[#0077C2]"
            />
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <select
              value={channelFilter}
              onChange={(e) => setChannelFilter(e.target.value)}
              className="h-8 rounded-lg border border-neutral-200 bg-white px-2 text-xs"
            >
              <option value="todos">Canal: Todos</option>
              {CHANNELS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-8 rounded-lg border border-neutral-200 bg-white px-2 text-xs"
            >
              <option value="todos">Estado: Todos</option>
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-black/[0.06] bg-white shadow-float">
        {loading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-sm text-neutral-500">
            <Loader2 className="size-4 animate-spin text-[#0077C2]" />
            Cargando ventas...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-neutral-500">
            <ReceiptText className="mx-auto mb-2 size-8 text-neutral-300" />
            No hay ventas que coincidan con el filtro actual.
          </div>
        ) : (
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-black/[0.06] bg-[#FAFAFB] text-[11px] font-bold uppercase tracking-wider text-neutral-500">
              <tr>
                <th className="px-4 py-3">Código / Canal</th>
                <th className="px-4 py-3">Comprador</th>
                <th className="px-4 py-3">Camisetas</th>
                <th className="px-4 py-3">Total / Neto</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.05]">
              {filtered.map((s) => (
                <tr key={`${s.source}-${s.id}`} className="hover:bg-[#FAFAFB]">
                  <td className="px-4 py-3">
                    <p className="font-display font-bold text-[#0B0D11]">
                      {s.saleCode}
                    </p>
                    <div className="mt-1 flex items-center gap-1.5">
                      <Badge variant={s.source === "web" ? "default" : "dark"}>
                        {s.salesChannel}
                      </Badge>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#0B0D11]">
                      {s.buyerName}
                    </p>
                    <p className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-3" />
                        {s.buyerDepartment}
                      </span>
                      {s.buyerPhone && (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="size-3" />
                          {s.buyerPhone}
                        </span>
                      )}
                      {s.buyerInstagram && (
                        <span className="inline-flex items-center gap-1 text-[#0077C2]">
                          <Instagram className="size-3" />
                          {s.buyerInstagram}
                        </span>
                      )}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    {s.items.map((it, idx) => (
                      <p key={idx} className="text-xs text-neutral-700">
                        <strong>{it.quantity}×</strong> {it.productTitle} (
                        {it.size}
                        {it.customLabel ? ` · ${it.customLabel}` : ""})
                      </p>
                    ))}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-display font-bold text-[#0B0D11] tabular">
                      {formatUYU(s.totalRevenue)}
                    </p>
                    <p className="text-xs font-semibold text-[#0E9F6E] tabular">
                      Neto: {formatUYU(s.netProfit)}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    {s.source === "manual" ? (
                      <select
                        value={s.status}
                        onChange={(e) =>
                          void handleStatusChange(s.id, e.target.value)
                        }
                        className="h-8 rounded-lg border border-neutral-200 bg-white px-2 text-xs font-semibold"
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <Badge variant="success">{s.status}</Badge>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {s.source === "manual" ? (
                      <button
                        type="button"
                        onClick={() => void handleDeleteSale(s.id)}
                        className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                        title="Eliminar venta manual"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    ) : (
                      <span className="text-[11px] text-neutral-400">
                        Orden Web
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create Manual Sale Dialog */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-[580px]">
          <DialogHeader>
            <DialogTitle>Registrar venta manual</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateSale} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  Camiseta del catálogo (opcional)
                </label>
                <select
                  value={selectedProductId}
                  onChange={(e) => handleSelectProduct(e.target.value)}
                  className="h-10 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm"
                >
                  <option value="">Seleccionar modelo o cargar libre...</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({formatUYU(p.price)})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  Canal
                </label>
                <select
                  value={salesChannel}
                  onChange={(e) => setSalesChannel(e.target.value)}
                  className="h-10 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm"
                >
                  {CHANNELS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  Medio de pago
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="h-10 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm"
                >
                  {PAYMENT_OPTIONS.map((pm) => (
                    <option key={pm} value={pm}>
                      {pm}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  Talle / Cant.
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={size}
                    onChange={(e) => setSize(e.target.value)}
                    className="h-10 rounded-xl border border-neutral-200 bg-white px-2 text-sm"
                  >
                    {["S", "M", "L", "XL", "XXL"].map((sz) => (
                      <option key={sz} value={sz}>
                        {sz}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={99}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="h-10 rounded-xl border border-neutral-200 px-3 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  Precio unit. / Costo unit. ($U)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min={0}
                    value={unitPrice}
                    onChange={(e) => setUnitPrice(e.target.value)}
                    placeholder="Venta"
                    className="h-10 rounded-xl border border-neutral-200 px-3 text-sm"
                  />
                  <input
                    type="number"
                    min={0}
                    value={unitCost}
                    onChange={(e) => setUnitCost(e.target.value)}
                    placeholder="Costo"
                    className="h-10 rounded-xl border border-neutral-200 px-3 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  Nombre comprador *
                </label>
                <input
                  type="text"
                  required
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Ej. Lucas Fernández"
                  className="h-10 w-full rounded-xl border border-neutral-200 px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  Celular / @Instagram
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                    placeholder="099..."
                    className="h-10 rounded-xl border border-neutral-200 px-2.5 text-sm"
                  />
                  <input
                    type="text"
                    value={buyerInstagram}
                    onChange={(e) => setBuyerInstagram(e.target.value)}
                    placeholder="@usuario"
                    className="h-10 rounded-xl border border-neutral-200 px-2.5 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  Departamento
                </label>
                <select
                  value={buyerDepartment}
                  onChange={(e) => setBuyerDepartment(e.target.value)}
                  className="h-10 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm"
                >
                  {URUGUAY_DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  Dorsal / Envío / Descuento ($U)
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  <input
                    type="text"
                    value={customLabel}
                    onChange={(e) => setCustomLabel(e.target.value)}
                    placeholder="Dorsal"
                    className="h-10 rounded-xl border border-neutral-200 px-2 text-xs"
                  />
                  <input
                    type="number"
                    min={0}
                    value={shippingCost}
                    onChange={(e) => setShippingCost(e.target.value)}
                    placeholder="Envío"
                    className="h-10 rounded-xl border border-neutral-200 px-2 text-xs"
                  />
                  <input
                    type="number"
                    min={0}
                    value={discountAmount}
                    onChange={(e) => setDiscountAmount(e.target.value)}
                    placeholder="Desc."
                    className="h-10 rounded-xl border border-neutral-200 px-2 text-xs"
                  />
                </div>
              </div>
            </div>

            <label className="flex items-center gap-2 pt-1 text-xs font-medium text-neutral-700">
              <input
                type="checkbox"
                checked={decrementStock}
                onChange={(e) => setDecrementStock(e.target.checked)}
                className="size-4 accent-[#0B0D11]"
              />
              Descontar automáticamente del stock de tienda y sumar a vendidas
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" variant="ink" disabled={saving}>
                {saving ? "Guardando..." : "Registrar venta"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </AdminPageShell>
  );
}

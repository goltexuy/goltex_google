"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Award,
  DollarSign,
  Lightbulb,
  Loader2,
  MapPin,
  Package,
  Plus,
  RefreshCw,
  Share2,
  ShoppingBag,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/context/StoreProvider";
import { getAuthHeaders } from "@/lib/firebase/store-api";
import { formatUYU } from "@/lib/uruguay/shipping";
import { AdminPageShell } from "@/components/admin/AdminPageShell";
import { DualBarSvgChart } from "@/components/admin/AdminCharts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { SocialMetric } from "@/types/store";

interface DashboardData {
  summary: {
    totalRevenue: number;
    totalCost: number;
    totalShipping: number;
    totalAdSpend: number;
    grossProfit: number;
    netProfitAfterAds: number;
    profitMarginPercent: number;
    totalSalesCount: number;
    totalUnitsSold: number;
    averageTicket: number;
    totalStockUnits: number;
    inventoryRetailValue: number;
    inventoryCostValue: number;
  };
  byChannel: {
    channel: string;
    count: number;
    units: number;
    revenue: number;
    profit: number;
  }[];
  topProducts: {
    team: string;
    title: string;
    units: number;
    revenue: number;
    cost: number;
    profit: number;
  }[];
  byDepartment: { department: string; count: number; revenue: number }[];
  socialSummary: {
    platform: string;
    latestFollowers: number;
    totalReach: number;
    totalInteractions: number;
    totalInquiries: number;
    totalAdSpend: number;
    attributedSalesCount: number;
    attributedRevenue: number;
  }[];
  socialMetrics: SocialMetric[];
  insights: string[];
}

export function AdminDashboardView() {
  const { isAdmin } = useStore();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [savingMetric, setSavingMetric] = useState(false);

  const [platform, setPlatform] = useState<"Instagram" | "TikTok" | "Facebook" | "WhatsApp">("Instagram");
  const [periodLabel, setPeriodLabel] = useState("Diciembre 2026");
  const [followers, setFollowers] = useState("0");
  const [reach, setReach] = useState("0");
  const [interactions, setInteractions] = useState("0");
  const [inquiries, setInquiries] = useState("0");
  const [adSpend, setAdSpend] = useState("0");
  const [notes, setNotes] = useState("");

  const fetchDashboard = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/dashboard", {
        headers,
        cache: "no-store",
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
      } & Partial<DashboardData>;
      if (res.ok && json.ok && json.summary) {
        setData(json as DashboardData);
      }
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void fetchDashboard();
  }, [fetchDashboard]);

  const handleSaveSocialMetric = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingMetric(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/social-metrics", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify({
          platform,
          periodLabel: periodLabel.trim(),
          followers: Number(followers) || 0,
          reach: Number(reach) || 0,
          interactions: Number(interactions) || 0,
          inquiries: Number(inquiries) || 0,
          adSpend: Number(adSpend) || 0,
          notes: notes.trim(),
        }),
      });
      if (!res.ok) {
        toast.error("No pudimos guardar la métrica social.");
        return;
      }
      toast.success("Métrica de redes registrada.");
      setModalOpen(false);
      setNotes("");
      await fetchDashboard();
    } finally {
      setSavingMetric(false);
    }
  };

  const handleDeleteMetric = async (id: string) => {
    const headers = await getAuthHeaders();
    const res = await fetch(`/api/admin/social-metrics/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers,
    });
    if (res.ok) {
      toast.success("Registro eliminado.");
      await fetchDashboard();
    } else {
      toast.error("No pudimos eliminar el registro.");
    }
  };

  const maxDeptRev = data?.byDepartment[0]?.revenue || 1;

  return (
    <AdminPageShell
      title="Dashboard del Dueño · Resumen Financiero"
      subtitle="Ventas unificadas (Web + redes), costos de mercadería, stock físico y rendimiento comercial"
      actions={
        <>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void fetchDashboard()}
          >
            <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
            Actualizar
          </Button>
          <Button
            type="button"
            variant="celeste"
            size="sm"
            onClick={() => setModalOpen(true)}
          >
            <Plus className="size-4" />
            Cargar redes sociales
          </Button>
        </>
      }
    >
      {loading && !data ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-black/[0.06] bg-white p-12 text-sm text-neutral-600 shadow-float">
          <Loader2 className="size-5 animate-spin text-[#0077C2]" />
          Calculando indicadores de GOLTEX.uy...
        </div>
      ) : data ? (
        <div className="space-y-6">
          {/* 4 Primary KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-neutral-500">
                <span>Total vendido (Ingresos)</span>
                <DollarSign className="size-4 text-[#0077C2]" />
              </div>
              <p className="mt-2 font-display text-2xl font-bold text-[#0B0D11] tabular">
                {formatUYU(data.summary.totalRevenue)}
              </p>
              <p className="mt-1 text-xs text-neutral-500 tabular">
                {data.summary.totalSalesCount} ventas ({data.summary.totalUnitsSold} camisetas)
              </p>
            </Card>

            <Card className="p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-neutral-500">
                <span>Costo de mercadería</span>
                <ShoppingBag className="size-4 text-neutral-500" />
              </div>
              <p className="mt-2 font-display text-2xl font-bold text-neutral-800 tabular">
                {formatUYU(data.summary.totalCost)}
              </p>
              <p className="mt-1 text-xs text-neutral-500 tabular">
                + {formatUYU(data.summary.totalAdSpend)} en pauta
              </p>
            </Card>

            <div className="rounded-2xl bg-[#0B0D11] p-5 text-white shadow-float">
              <div className="flex items-center justify-between text-xs font-semibold text-neutral-300">
                <span>Ganancia neta final</span>
                <TrendingUp className="size-4 text-[#0E9F6E]" />
              </div>
              <p
                className={`mt-2 font-display text-2xl font-bold tabular ${
                  data.summary.netProfitAfterAds >= 0
                    ? "text-[#0E9F6E]"
                    : "text-red-400"
                }`}
              >
                {formatUYU(data.summary.netProfitAfterAds)}
              </p>
              <p className="mt-1 text-xs text-neutral-300 tabular">
                Margen bruto: {data.summary.profitMarginPercent}% · Ticket prom.:{" "}
                {formatUYU(data.summary.averageTicket)}
              </p>
            </div>

            <Card className="p-5">
              <div className="flex items-center justify-between text-xs font-semibold text-neutral-500">
                <span>Mercadería en stock</span>
                <Package className="size-4 text-[#0077C2]" />
              </div>
              <p className="mt-2 font-display text-2xl font-bold text-[#0B0D11] tabular">
                {data.summary.totalStockUnits} unid.
              </p>
              <p className="mt-1 text-xs text-neutral-500 tabular">
                Venta: {formatUYU(data.summary.inventoryRetailValue)} (Costo:{" "}
                {formatUYU(data.summary.inventoryCostValue)})
              </p>
            </Card>
          </div>

          {/* Insights Banner */}
          {data.insights.length > 0 && (
            <div className="space-y-2 rounded-2xl border border-sky-200 bg-[#F0F9FF] p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-[#0077C2]">
                <Lightbulb className="size-4 shrink-0" />
                <h2>Lectura rápida del negocio hoy</h2>
              </div>
              <ul className="space-y-1.5 text-xs text-[#0B0D11] sm:text-sm">
                {data.insights.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-bold text-[#0077C2]">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Visual SVG Bar Charts */}
          <div className="grid gap-5 lg:grid-cols-2">
            <DualBarSvgChart
              title="Ingresos vs. Ganancia por Canal"
              description="Facturación y margen neto comparados según canal de venta."
              primaryLegend="Ingresos"
              secondaryLegend="Ganancia"
              formatValue={formatUYU}
              data={data.byChannel.map((ch) => ({
                label: `${ch.channel} (${ch.count} vta/s · ${ch.units} u.)`,
                primary: ch.revenue,
                secondary: ch.profit,
              }))}
            />

            <DualBarSvgChart
              title="Top Camisetas: Ingresos y Ganancia"
              description="Modelos con mayor volumen facturado entre web y redes."
              primaryLegend="Ingresos"
              secondaryLegend="Ganancia"
              primaryColor="#24B3F0"
              formatValue={formatUYU}
              data={data.topProducts.slice(0, 6).map((p) => ({
                label: `${p.team || "GOLTEX"} · ${p.title.slice(0, 26)} (${p.units} u.)`,
                primary: p.revenue,
                secondary: p.profit,
              }))}
            />
          </div>

          {/* Departamentos + Redes Sociales */}
          <div className="grid gap-5 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="size-4 text-[#0077C2]" />
                  Ventas por departamento de Uruguay
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {data.byDepartment.length === 0 ? (
                  <p className="text-xs text-neutral-500">
                    Todavía no hay envíos por departamento registrados.
                  </p>
                ) : (
                  data.byDepartment.map((d) => (
                    <div key={d.department} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span>
                          {d.department} ({d.count})
                        </span>
                        <span className="tabular">{formatUYU(d.revenue)}</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#F3F5F8]">
                        <div
                          className="h-full rounded-full bg-[#24B3F0]"
                          style={{
                            width: `${Math.max(
                              4,
                              Math.round((d.revenue / maxDeptRev) * 100)
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Share2 className="size-4 text-[#0077C2]" />
                  Resumen de redes y pauta
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {data.socialMetrics.length === 0 && data.socialSummary.length === 0 ? (
                  <p className="text-xs text-neutral-500">
                    Cargá registros de Instagram, TikTok, Facebook o WhatsApp desde &ldquo;Cargar redes sociales&rdquo;.
                  </p>
                ) : (
                  <>
                    {data.socialSummary.map((s) => (
                      <div
                        key={s.platform}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-black/[0.06] bg-[#FAFAFB] px-3.5 py-2.5 text-xs"
                      >
                        <div>
                          <p className="font-bold text-[#0B0D11]">{s.platform}</p>
                          <p className="text-neutral-500 tabular">
                            {s.latestFollowers.toLocaleString("es-UY")} seg. · Alcance{" "}
                            {s.totalReach.toLocaleString("es-UY")} · Pauta{" "}
                            {formatUYU(s.totalAdSpend)}
                          </p>
                        </div>
                        <span className="font-display text-sm font-bold text-[#0E9F6E] tabular">
                          {formatUYU(s.attributedRevenue)} ({s.attributedSalesCount} vtas)
                        </span>
                      </div>
                    ))}

                    {data.socialMetrics.length > 0 && (
                      <div className="space-y-1.5 border-t border-black/[0.06] pt-3">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                          Últimos registros cargados
                        </p>
                        {data.socialMetrics.slice(0, 5).map((m) => (
                          <div
                            key={m.id}
                            className="flex items-center justify-between rounded-lg bg-white px-2.5 py-1.5 text-xs border border-black/[0.05]"
                          >
                            <span className="truncate">
                              <strong>{m.platform}</strong> · {m.periodLabel} ({m.followers} seg.)
                            </span>
                            <button
                              type="button"
                              onClick={() => void handleDeleteMetric(m.id)}
                              className="p-1 text-neutral-400 hover:text-red-600"
                              aria-label="Eliminar métrica"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      ) : null}

      {/* Add Social Metric Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cargar resumen de redes sociales</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveSocialMetric} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  Red social
                </label>
                <select
                  value={platform}
                  onChange={(e) =>
                    setPlatform(
                      e.target.value as "Instagram" | "TikTok" | "Facebook" | "WhatsApp"
                    )
                  }
                  className="h-10 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm"
                >
                  <option value="Instagram">Instagram</option>
                  <option value="TikTok">TikTok</option>
                  <option value="Facebook">Facebook</option>
                  <option value="WhatsApp">WhatsApp</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  Período
                </label>
                <input
                  type="text"
                  required
                  value={periodLabel}
                  onChange={(e) => setPeriodLabel(e.target.value)}
                  className="h-10 w-full rounded-xl border border-neutral-200 px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  Seguidores
                </label>
                <input
                  type="number"
                  min={0}
                  value={followers}
                  onChange={(e) => setFollowers(e.target.value)}
                  className="h-10 w-full rounded-xl border border-neutral-200 px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  Alcance
                </label>
                <input
                  type="number"
                  min={0}
                  value={reach}
                  onChange={(e) => setReach(e.target.value)}
                  className="h-10 w-full rounded-xl border border-neutral-200 px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  Interacciones
                </label>
                <input
                  type="number"
                  min={0}
                  value={interactions}
                  onChange={(e) => setInteractions(e.target.value)}
                  className="h-10 w-full rounded-xl border border-neutral-200 px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  Pauta invertida ($U)
                </label>
                <input
                  type="number"
                  min={0}
                  value={adSpend}
                  onChange={(e) => setAdSpend(e.target.value)}
                  className="h-10 w-full rounded-xl border border-neutral-200 px-3 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-700">
                Consultas recibidas / Notas
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ej. Campaña La Celeste y Retro"
                className="h-10 w-full rounded-xl border border-neutral-200 px-3 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" variant="ink" disabled={savingMetric}>
                <Award className="size-4 text-[#24B3F0]" />
                {savingMetric ? "Guardando..." : "Guardar métrica"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </AdminPageShell>
  );
}

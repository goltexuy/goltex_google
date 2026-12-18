"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  Clock,
  Eye,
  Heart,
  Loader2,
  MessageCircle,
  Plus,
  Send,
  Sparkles,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/context/StoreProvider";
import { getAuthHeaders } from "@/lib/firebase/store-api";
import {
  answerInstagramQuestion,
  type InstagramAnalyticsReport,
} from "@/lib/analytics/instagram-engine";
import { AdminPageShell } from "@/components/admin/AdminPageShell";
import { DualBarSvgChart } from "@/components/admin/AdminCharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { InstagramPostRecord } from "@/types/store";

export function AdminInstagramAiView() {
  const { isAdmin } = useStore();
  const [report, setReport] = useState<InstagramAnalyticsReport | null>(null);
  const [posts, setPosts] = useState<InstagramPostRecord[]>([]);
  const [loading, setLoading] = useState(false);

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  // Quick post entry
  const [publishedAt, setPublishedAt] = useState("2026-12-17 19:00");
  const [tipoMedia, setTipoMedia] = useState<"CAROUSEL" | "IMAGE" | "REEL">("CAROUSEL");
  const [captionSummary, setCaptionSummary] = useState("");
  const [alcance, setAlcance] = useState("450");
  const [vistas, setVistas] = useState("820");
  const [visitasPerfil, setVisitasPerfil] = useState("34");
  const [guardados, setGuardados] = useState("11");
  const [interacciones, setInteracciones] = useState("29");
  const [seguidoresNuevos, setSeguidoresNuevos] = useState("5");
  const [savingPost, setSavingPost] = useState(false);

  // Account snapshot entry
  const [snapPeriod, setSnapPeriod] = useState("Últimos 30 días");
  const [snapFollowers, setSnapFollowers] = useState("1850");
  const [snapReach, setSnapReach] = useState("6400");
  const [snapNonFollowerReach, setSnapNonFollowerReach] = useState("4900");
  const [snapViews, setSnapViews] = useState("11200");
  const [snapVisits, setSnapVisits] = useState("410");
  const [snapInteractions, setSnapInteractions] = useState("320");
  const [savingSnap, setSavingSnap] = useState(false);

  const loadAnalytics = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/instagram-ai", {
        headers,
        cache: "no-store",
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        posts?: InstagramPostRecord[];
        report?: InstagramAnalyticsReport;
      };
      if (res.ok && data.ok) {
        setPosts(data.posts || []);
        setReport(data.report || null);
      }
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  const handleAddPost = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPost(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/instagram-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify({
          kind: "post",
          publishedAt: publishedAt.trim(),
          tipoMedia,
          captionSummary: captionSummary.trim(),
          alcance: Number(alcance) || 0,
          vistas: Number(vistas) || 0,
          visitasPerfil: Number(visitasPerfil) || 0,
          guardados: Number(guardados) || 0,
          interacciones: Number(interacciones) || 0,
          seguidoresNuevos: Number(seguidoresNuevos) || 0,
        }),
      });
      if (!res.ok) {
        toast.error("No pudimos guardar el post.");
        return;
      }
      toast.success("Publicación agregada al diagnóstico.");
      setCaptionSummary("");
      await loadAnalytics();
    } finally {
      setSavingPost(false);
    }
  };

  const handleSaveSnapshot = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSnap(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/instagram-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify({
          kind: "snapshot",
          periodLabel: snapPeriod.trim(),
          followers: Number(snapFollowers) || 0,
          reach: Number(snapReach) || 0,
          nonFollowerReach: Number(snapNonFollowerReach) || 0,
          views: Number(snapViews) || 0,
          profileVisits: Number(snapVisits) || 0,
          interactions: Number(snapInteractions) || 0,
        }),
      });
      if (res.ok) {
        toast.success("Resumen de cuenta guardado.");
        await loadAnalytics();
      }
    } finally {
      setSavingSnap(false);
    }
  };

  const handleDeletePost = async (id: string) => {
    const headers = await getAuthHeaders();
    await fetch(`/api/admin/instagram-ai?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers,
    });
    toast.success("Registro eliminado.");
    await loadAnalytics();
  };

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!report || !question.trim()) return;
    setAnswer(answerInstagramQuestion(question, report));
  };

  const badgeVariantForStatus = (status: string) => {
    if (status === "Excelente") return "success" as const;
    if (status === "Bien") return "default" as const;
    if (status === "A mejorar") return "warning" as const;
    return "danger" as const;
  };

  return (
    <AdminPageShell
      title="Análisis de Rendimiento en Instagram (@goltex.uy)"
      subtitle="Diagnóstico determinista sobre 3 pilares: Distribución, Respuesta y Crecimiento + plan de acción para mañana"
    >
      {loading && !report ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl bg-white p-12 text-sm text-neutral-500">
          <Loader2 className="size-4 animate-spin text-[#0077C2]" />
          Analizando métricas...
        </div>
      ) : (
        <div className="space-y-6">
          {/* 3 Pillar Scorecards */}
          {report && (
            <div className="grid gap-4 md:grid-cols-3">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-500">
                      <Eye className="size-4 text-[#0077C2]" />
                      1. DISTRIBUCIÓN
                    </span>
                    <Badge variant={badgeVariantForStatus(report.distribution.status)}>
                      {report.distribution.score}/100 · {report.distribution.status}
                    </Badge>
                  </div>
                  <CardTitle>
                    {report.distribution.totalReach.toLocaleString("es-UY")} cuentas alcanzadas
                  </CardTitle>
                  <CardDescription>
                    {report.distribution.avgReachPerPost} prom/post ·{" "}
                    {report.distribution.bestTimeSlot}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-xs leading-relaxed text-neutral-600">
                    {report.distribution.diagnosis}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-500">
                      <Heart className="size-4 text-[#0077C2]" />
                      2. RESPUESTA
                    </span>
                    <Badge variant={badgeVariantForStatus(report.response.status)}>
                      {report.response.score}/100 · {report.response.status}
                    </Badge>
                  </div>
                  <CardTitle>
                    {report.response.totalProfileVisits.toLocaleString("es-UY")} visitas al perfil
                  </CardTitle>
                  <CardDescription>
                    {report.response.profileVisitRatePercent}% del alcance ·{" "}
                    {report.response.savesPer1kReach} guardados/1k
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-xs leading-relaxed text-neutral-600">
                    {report.response.diagnosis}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-500">
                      <TrendingUp className="size-4 text-[#0E9F6E]" />
                      3. CRECIMIENTO
                    </span>
                    <Badge variant={badgeVariantForStatus(report.growth.status)}>
                      {report.growth.score}/100 · {report.growth.status}
                    </Badge>
                  </div>
                  <CardTitle>
                    {report.growth.totalFollowers.toLocaleString("es-UY")} seguidores
                  </CardTitle>
                  <CardDescription>
                    Conversión visita → seguidor: {report.growth.visitToFollowerRatePercent}%
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-xs leading-relaxed text-neutral-600">
                    {report.growth.diagnosis}
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Topic Chart & Tomorrow Plan */}
          {report && (
            <div className="grid gap-5 lg:grid-cols-2">
              <DualBarSvgChart
                title="Rendimiento por Temática de Camiseta"
                description="Alcance promedio vs. visitas al perfil según categoría detectada."
                primaryLegend="Alcance prom."
                secondaryLegend="Visitas al perfil"
                formatValue={(v) => v.toLocaleString("es-UY")}
                data={report.byTopic.map((t) => ({
                  label: `${t.topic} (${t.postsCount} post/s)`,
                  primary: t.avgReach,
                  secondary: t.totalProfileVisits,
                }))}
              />

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="size-4 text-[#0077C2]" />
                    Plan accionable para mañana
                  </CardTitle>
                  <CardDescription>{report.distribution.formatCaveat}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {report.tomorrowPlan.length === 0 ? (
                    <p className="text-xs text-neutral-500">
                      Cargá publicaciones o el resumen de cuenta abajo para obtener recomendaciones personalizadas.
                    </p>
                  ) : (
                    report.tomorrowPlan.map((rec, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-black/[0.06] bg-[#FAFAFB] p-3.5 text-xs"
                      >
                        <div className="mb-1 flex items-center gap-2">
                          <Badge variant={rec.priority === "Alta" ? "dark" : "outline"}>
                            Prioridad {rec.priority}
                          </Badge>
                          <Badge variant="default">{rec.pillar}</Badge>
                        </div>
                        <p className="font-bold text-[#0B0D11]">{rec.title}</p>
                        <p className="mt-1 text-neutral-700">{rec.action}</p>
                        <p className="mt-1 text-[11px] text-neutral-500">{rec.reason}</p>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* Ask Assistant Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="size-4 text-[#0077C2]" />
                Preguntar sobre tus métricas
              </CardTitle>
              <CardDescription>
                Consultá por horarios, temáticas, alcance o qué camiseta publicar mañana según tus números reales.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <form onSubmit={handleAsk} className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ej. ¿Qué me conviene publicar mañana y a qué hora?"
                  className="h-10 min-w-[240px] flex-1 rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-[#0077C2]"
                />
                <Button type="submit" variant="ink">
                  <Send className="size-4 text-[#24B3F0]" />
                  Analizar
                </Button>
              </form>
              {answer && (
                <div className="rounded-xl border border-sky-200 bg-[#F0F9FF] p-3.5 text-sm font-medium text-[#0B0D11]">
                  {answer}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Forms to Register Posts & Snapshot */}
          <div className="grid gap-5 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="size-4 text-[#0077C2]" />
                  Registrar publicación de Instagram
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddPost} className="space-y-3">
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      value={publishedAt}
                      onChange={(e) => setPublishedAt(e.target.value)}
                      placeholder="YYYY-MM-DD HH:mm"
                      className="h-9 rounded-xl border border-neutral-200 px-3 text-xs"
                    />
                    <select
                      value={tipoMedia}
                      onChange={(e) =>
                        setTipoMedia(e.target.value as "CAROUSEL" | "IMAGE" | "REEL")
                      }
                      className="h-9 rounded-xl border border-neutral-200 bg-white px-3 text-xs"
                    >
                      <option value="CAROUSEL">Carrusel</option>
                      <option value="REEL">Reel / Video</option>
                      <option value="IMAGE">Imagen única</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    required
                    value={captionSummary}
                    onChange={(e) => setCaptionSummary(e.target.value)}
                    placeholder="Tema / Copy (ej. Peñarol 2026 CURCC · precio y talles)"
                    className="h-9 w-full rounded-xl border border-neutral-200 px-3 text-xs"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="number"
                      min={0}
                      value={alcance}
                      onChange={(e) => setAlcance(e.target.value)}
                      placeholder="Alcance"
                      className="h-9 rounded-xl border border-neutral-200 px-2.5 text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      value={vistas}
                      onChange={(e) => setVistas(e.target.value)}
                      placeholder="Vistas"
                      className="h-9 rounded-xl border border-neutral-200 px-2.5 text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      value={visitasPerfil}
                      onChange={(e) => setVisitasPerfil(e.target.value)}
                      placeholder="Visitas perfil"
                      className="h-9 rounded-xl border border-neutral-200 px-2.5 text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      value={guardados}
                      onChange={(e) => setGuardados(e.target.value)}
                      placeholder="Guardados"
                      className="h-9 rounded-xl border border-neutral-200 px-2.5 text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      value={interacciones}
                      onChange={(e) => setInteracciones(e.target.value)}
                      placeholder="Interacciones"
                      className="h-9 rounded-xl border border-neutral-200 px-2.5 text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      value={seguidoresNuevos}
                      onChange={(e) => setSeguidoresNuevos(e.target.value)}
                      placeholder="Seg. nuevos"
                      className="h-9 rounded-xl border border-neutral-200 px-2.5 text-xs"
                    />
                  </div>
                  <Button type="submit" variant="ink" size="sm" disabled={savingPost}>
                    <Plus className="size-4 text-[#24B3F0]" />
                    {savingPost ? "Guardando..." : "Agregar post"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="size-4 text-[#0077C2]" />
                  Actualizar resumen global de cuenta
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSaveSnapshot} className="space-y-3">
                  <input
                    type="text"
                    required
                    value={snapPeriod}
                    onChange={(e) => setSnapPeriod(e.target.value)}
                    placeholder="Período (ej. Últimos 30 días)"
                    className="h-9 w-full rounded-xl border border-neutral-200 px-3 text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      min={0}
                      value={snapFollowers}
                      onChange={(e) => setSnapFollowers(e.target.value)}
                      placeholder="Seguidores totales"
                      className="h-9 rounded-xl border border-neutral-200 px-2.5 text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      value={snapReach}
                      onChange={(e) => setSnapReach(e.target.value)}
                      placeholder="Alcance total"
                      className="h-9 rounded-xl border border-neutral-200 px-2.5 text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      value={snapNonFollowerReach}
                      onChange={(e) => setSnapNonFollowerReach(e.target.value)}
                      placeholder="Alcance no seguidores"
                      className="h-9 rounded-xl border border-neutral-200 px-2.5 text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      value={snapViews}
                      onChange={(e) => setSnapViews(e.target.value)}
                      placeholder="Vistas totales"
                      className="h-9 rounded-xl border border-neutral-200 px-2.5 text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      value={snapVisits}
                      onChange={(e) => setSnapVisits(e.target.value)}
                      placeholder="Visitas al perfil"
                      className="h-9 rounded-xl border border-neutral-200 px-2.5 text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      value={snapInteractions}
                      onChange={(e) => setSnapInteractions(e.target.value)}
                      placeholder="Interacciones"
                      className="h-9 rounded-xl border border-neutral-200 px-2.5 text-xs"
                    />
                  </div>
                  <Button type="submit" variant="celeste" size="sm" disabled={savingSnap}>
                    {savingSnap ? "Guardando..." : "Guardar resumen"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {posts.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Publicaciones analizadas ({posts.length})</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {posts.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-black/[0.05] bg-[#FAFAFB] px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#0B0D11]">
                        {p.captionSummary}{" "}
                        <span className="font-normal text-neutral-500">
                          ({p.tipoMedia} · {p.publishedAt})
                        </span>
                      </p>
                      <p className="text-neutral-600 tabular">
                        Alcance: {p.alcance} · Visitas: {p.visitasPerfil} · Guardados:{" "}
                        {p.guardados} · Interacciones: {p.interacciones}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleDeletePost(p.id)}
                      className="rounded-lg p-1.5 text-neutral-400 hover:bg-red-50 hover:text-red-600"
                      aria-label="Eliminar publicación"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </AdminPageShell>
  );
}

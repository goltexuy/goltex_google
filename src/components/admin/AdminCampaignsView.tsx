"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Award,
  Bell,
  Download,
  Edit3,
  Eye,
  EyeOff,
  Gift,
  Layers,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/context/StoreProvider";
import { getAuthHeaders } from "@/lib/firebase/store-api";
import { AdminPageShell } from "@/components/admin/AdminPageShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { CampaignRegistration, HeroBanner, SiteCampaign } from "@/types/store";

const PRESET_IMAGES = [
  "/images/hero-jerseys-campaign.jpg",
  "/images/banner-futbol-uruguayo.jpg",
  "/images/banner-clubes-europeos.jpg",
  "/images/banner-promo-despacho.jpg",
];

const EMPTY_BANNER = {
  id: "",
  kicker: "GOLTEX.uy · Colección Oficial",
  headline: "",
  subheadline: "",
  ctaLabel: "Explorar catálogo",
  filterCategory: "todos",
  targetUrl: "",
  imageUrl: "/images/hero-jerseys-campaign.jpg",
  sortOrder: 0,
  isActive: true,
};

const EMPTY_CAMPAIGN = {
  id: "",
  type: "raffle" as "modal" | "alert" | "raffle",
  badge: "SORTEO OFICIAL",
  title: "",
  subtitle: "",
  bodyText: "",
  imageUrl: "/images/hero-jerseys-campaign.jpg",
  ctaLabel: "Participar del sorteo",
  ctaUrl: "",
  isActive: true,
  showOnce: true,
  allowRegistration: true,
  requireInstagram: false,
  requirePhone: true,
  prizeSummary: "",
};

export function AdminCampaignsView() {
  const { isAdmin } = useStore();
  const [banners, setBanners] = useState<HeroBanner[]>([]);
  const [campaigns, setCampaigns] = useState<SiteCampaign[]>([]);
  const [loading, setLoading] = useState(false);

  const [bannerModalOpen, setBannerModalOpen] = useState(false);
  const [bannerForm, setBannerForm] = useState(EMPTY_BANNER);
  const [savingBanner, setSavingBanner] = useState(false);

  const [campModalOpen, setCampModalOpen] = useState(false);
  const [campForm, setCampForm] = useState(EMPTY_CAMPAIGN);
  const [savingCamp, setSavingCamp] = useState(false);

  const [regCampaign, setRegCampaign] = useState<SiteCampaign | null>(null);
  const [registrations, setRegistrations] = useState<CampaignRegistration[]>([]);
  const [loadingRegs, setLoadingRegs] = useState(false);
  const [pickingWinner, setPickingWinner] = useState(false);

  const loadAll = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      const [bRes, cRes] = await Promise.all([
        fetch("/api/admin/banners", { headers, cache: "no-store" }),
        fetch("/api/admin/campaigns", { headers, cache: "no-store" }),
      ]);
      const [bJson, cJson] = await Promise.all([
        bRes.json().catch(() => ({})),
        cRes.json().catch(() => ({})),
      ]);
      if (bRes.ok && bJson.banners) setBanners(bJson.banners);
      if (cRes.ok && cJson.campaigns) setCampaigns(cJson.campaigns);
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingBanner(true);
    try {
      const headers = await getAuthHeaders();
      const endpoint = bannerForm.id
        ? `/api/admin/banners/${encodeURIComponent(bannerForm.id)}`
        : "/api/admin/banners";
      const res = await fetch(endpoint, {
        method: bannerForm.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify({
          kicker: bannerForm.kicker.trim(),
          headline: bannerForm.headline.trim(),
          subheadline: bannerForm.subheadline.trim(),
          ctaLabel: bannerForm.ctaLabel.trim(),
          filterCategory: bannerForm.filterCategory,
          targetUrl: bannerForm.targetUrl.trim(),
          imageUrl: bannerForm.imageUrl.trim(),
          sortOrder: Number(bannerForm.sortOrder) || 0,
          isActive: bannerForm.isActive,
        }),
      });
      if (!res.ok) {
        toast.error("No pudimos guardar el banner.");
        return;
      }
      toast.success("Banner guardado.");
      setBannerModalOpen(false);
      await loadAll();
    } finally {
      setSavingBanner(false);
    }
  };

  const handleToggleBanner = async (b: HeroBanner) => {
    const headers = await getAuthHeaders();
    await fetch(`/api/admin/banners/${encodeURIComponent(b.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify({ isActive: !b.isActive }),
    });
    await loadAll();
  };

  const handleDeleteBanner = async (id: string) => {
    const headers = await getAuthHeaders();
    await fetch(`/api/admin/banners/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers,
    });
    toast.success("Banner eliminado.");
    await loadAll();
  };

  const handleSaveCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCamp(true);
    try {
      const headers = await getAuthHeaders();
      const endpoint = campForm.id
        ? `/api/admin/campaigns/${encodeURIComponent(campForm.id)}`
        : "/api/admin/campaigns";
      const res = await fetch(endpoint, {
        method: campForm.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify({
          type: campForm.type,
          badge: campForm.badge.trim(),
          title: campForm.title.trim(),
          subtitle: campForm.subtitle.trim(),
          bodyText: campForm.bodyText.trim(),
          imageUrl: campForm.imageUrl.trim(),
          ctaLabel: campForm.ctaLabel.trim(),
          ctaUrl: campForm.ctaUrl.trim(),
          isActive: campForm.isActive,
          showOnce: campForm.showOnce,
          allowRegistration: campForm.allowRegistration,
          requireInstagram: campForm.requireInstagram,
          requirePhone: campForm.requirePhone,
          prizeSummary: campForm.prizeSummary.trim(),
        }),
      });
      if (!res.ok) {
        toast.error("No pudimos guardar la campaña.");
        return;
      }
      toast.success("Campaña / Sorteo guardado.");
      setCampModalOpen(false);
      await loadAll();
    } finally {
      setSavingCamp(false);
    }
  };

  const handleToggleCampaign = async (c: SiteCampaign) => {
    const headers = await getAuthHeaders();
    await fetch(`/api/admin/campaigns/${encodeURIComponent(c.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify({ isActive: !c.isActive }),
    });
    await loadAll();
  };

  const handleDeleteCampaign = async (id: string) => {
    const headers = await getAuthHeaders();
    await fetch(`/api/admin/campaigns/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers,
    });
    toast.success("Campaña eliminada.");
    await loadAll();
  };

  const openRegistrations = async (c: SiteCampaign) => {
    setRegCampaign(c);
    setLoadingRegs(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(
        `/api/admin/campaigns/${encodeURIComponent(c.id)}/registrations`,
        { headers, cache: "no-store" }
      );
      const data = (await res.json().catch(() => ({}))) as {
        registrations?: CampaignRegistration[];
      };
      setRegistrations(data.registrations || []);
    } finally {
      setLoadingRegs(false);
    }
  };

  const handlePickWinner = async () => {
    if (!regCampaign) return;
    setPickingWinner(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(
        `/api/admin/campaigns/${encodeURIComponent(regCampaign.id)}/registrations`,
        { method: "POST", headers }
      );
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        winner?: CampaignRegistration;
        message?: string;
      };
      if (!res.ok || !data.winner) {
        toast.error(data.message || "No pudimos elegir ganador.");
        return;
      }
      toast.success(`Ganador sorteado: ${data.winner.name} (${data.winner.email})`);
      await openRegistrations(regCampaign);
    } finally {
      setPickingWinner(false);
    }
  };

  const handleExportRegsCsv = () => {
    if (!regCampaign || registrations.length === 0) return;
    const header = "Nombre,Email,Celular,Instagram,Departamento,Ganador";
    const rows = registrations.map(
      (r) =>
        `"${r.name.replace(/"/g, '""')}",${r.email},${r.phone},${r.instagram},${
          r.department
        },${r.isWinner ? "SI" : "NO"}`
    );
    const blob = new Blob([[header, ...rows].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `inscriptos-${regCampaign.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminPageShell
      title="Banners del Hero, Alertas y Sorteos"
      subtitle="Controlá los slides de portada, avisos superiores y sorteos con inscripción directa en la web"
    >
      <Tabs defaultValue="campaigns">
        <TabsList>
          <TabsTrigger value="campaigns">
            <Gift className="size-4" />
            Alertas y Sorteos ({campaigns.length})
          </TabsTrigger>
          <TabsTrigger value="banners">
            <Layers className="size-4" />
            Banners de Portada ({banners.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="campaigns" className="space-y-4">
          <div className="flex justify-end">
            <Button
              type="button"
              variant="ink"
              size="sm"
              onClick={() => {
                setCampForm(EMPTY_CAMPAIGN);
                setCampModalOpen(true);
              }}
            >
              <Plus className="size-4 text-[#24B3F0]" />
              Nueva campaña o sorteo
            </Button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 rounded-2xl bg-white p-10 text-sm text-neutral-500">
              <Loader2 className="size-4 animate-spin text-[#0077C2]" />
              Cargando campañas...
            </div>
          ) : campaigns.length === 0 ? (
            <Card className="p-8 text-center text-sm text-neutral-500">
              Todavía no creaste alertas superiores ni sorteos interactivos.
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {campaigns.map((c) => (
                <Card key={c.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Badge variant={c.type === "alert" ? "dark" : "celeste"}>
                          {c.type === "raffle" ? (
                            <Gift className="size-3" />
                          ) : c.type === "alert" ? (
                            <Bell className="size-3" />
                          ) : (
                            <Sparkles className="size-3" />
                          )}
                          {c.badge}
                        </Badge>
                        <Badge variant={c.isActive ? "success" : "outline"}>
                          {c.isActive ? "Activa" : "Pausada"}
                        </Badge>
                      </div>
                      <span className="text-xs font-semibold text-neutral-500 tabular">
                        {c.registrationsCount ?? 0} inscriptos
                      </span>
                    </div>
                    <CardTitle className="mt-1">{c.title}</CardTitle>
                    {c.subtitle && <CardDescription>{c.subtitle}</CardDescription>}
                  </CardHeader>
                  <CardContent className="flex flex-wrap items-center gap-2">
                    {c.allowRegistration && (
                      <Button
                        type="button"
                        size="sm"
                        variant="celeste"
                        onClick={() => void openRegistrations(c)}
                      >
                        <Users className="size-3.5" />
                        Ver inscriptos y sortear
                      </Button>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setCampForm({
                          id: c.id,
                          type: c.type,
                          badge: c.badge,
                          title: c.title,
                          subtitle: c.subtitle,
                          bodyText: c.bodyText,
                          imageUrl: c.imageUrl,
                          ctaLabel: c.ctaLabel,
                          ctaUrl: c.ctaUrl,
                          isActive: c.isActive,
                          showOnce: c.showOnce,
                          allowRegistration: c.allowRegistration,
                          requireInstagram: c.requireInstagram,
                          requirePhone: c.requirePhone,
                          prizeSummary: c.prizeSummary,
                        });
                        setCampModalOpen(true);
                      }}
                    >
                      <Edit3 className="size-3.5" />
                      Editar
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => void handleToggleCampaign(c)}
                    >
                      {c.isActive ? (
                        <EyeOff className="size-3.5" />
                      ) : (
                        <Eye className="size-3.5" />
                      )}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="text-red-600"
                      onClick={() => void handleDeleteCampaign(c.id)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="banners" className="space-y-4">
          <div className="flex justify-end">
            <Button
              type="button"
              variant="ink"
              size="sm"
              onClick={() => {
                setBannerForm(EMPTY_BANNER);
                setBannerModalOpen(true);
              }}
            >
              <Plus className="size-4 text-[#24B3F0]" />
              Nuevo banner Hero
            </Button>
          </div>

          {banners.length === 0 ? (
            <Card className="p-8 text-center text-sm text-neutral-500">
              No hay banners personalizados cargados (la portada muestra los 3 slides curados por defecto).
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {banners.map((b) => (
                <Card key={b.id} className="overflow-hidden">
                  <div className="relative h-36 bg-[#0B0D11]">
                    <img
                      src={b.imageUrl}
                      alt={b.headline}
                      className="h-full w-full object-cover opacity-70"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-4 flex flex-col justify-end text-white">
                      <span className="text-[10px] font-bold uppercase text-[#24B3F0]">
                        {b.kicker} · Orden {b.sortOrder}
                      </span>
                      <p className="font-display text-base font-bold leading-tight">
                        {b.headline}
                      </p>
                    </div>
                  </div>
                  <CardContent className="flex items-center justify-between gap-2 pt-4">
                    <Badge variant={b.isActive ? "success" : "outline"}>
                      {b.isActive ? "Visible" : "Pausado"}
                    </Badge>
                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setBannerForm({
                            id: b.id,
                            kicker: b.kicker,
                            headline: b.headline,
                            subheadline: b.subheadline,
                            ctaLabel: b.ctaLabel,
                            filterCategory: b.filterCategory,
                            targetUrl: b.targetUrl,
                            imageUrl: b.imageUrl,
                            sortOrder: b.sortOrder,
                            isActive: b.isActive,
                          });
                          setBannerModalOpen(true);
                        }}
                      >
                        <Edit3 className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => void handleToggleBanner(b)}
                      >
                        {b.isActive ? (
                          <EyeOff className="size-3.5" />
                        ) : (
                          <Eye className="size-3.5" />
                        )}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="text-red-600"
                        onClick={() => void handleDeleteBanner(b.id)}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Banner Modal */}
      <Dialog open={bannerModalOpen} onOpenChange={setBannerModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {bannerForm.id ? "Editar banner Hero" : "Nuevo banner Hero"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveBanner} className="space-y-3">
            <input
              type="text"
              required
              value={bannerForm.kicker}
              onChange={(e) =>
                setBannerForm((p) => ({ ...p, kicker: e.target.value }))
              }
              placeholder="Etiqueta superior (kicker)"
              className="h-10 w-full rounded-xl border border-neutral-200 px-3 text-sm"
            />
            <input
              type="text"
              required
              value={bannerForm.headline}
              onChange={(e) =>
                setBannerForm((p) => ({ ...p, headline: e.target.value }))
              }
              placeholder="Titular principal *"
              className="h-10 w-full rounded-xl border border-neutral-200 px-3 text-sm"
            />
            <textarea
              rows={2}
              value={bannerForm.subheadline}
              onChange={(e) =>
                setBannerForm((p) => ({ ...p, subheadline: e.target.value }))
              }
              placeholder="Subtítulo"
              className="w-full rounded-xl border border-neutral-200 p-3 text-sm"
            />
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                type="text"
                value={bannerForm.ctaLabel}
                onChange={(e) =>
                  setBannerForm((p) => ({ ...p, ctaLabel: e.target.value }))
                }
                placeholder="Texto botón CTA"
                className="h-10 rounded-xl border border-neutral-200 px-3 text-sm"
              />
              <input
                type="text"
                value={bannerForm.targetUrl}
                onChange={(e) =>
                  setBannerForm((p) => ({ ...p, targetUrl: e.target.value }))
                }
                placeholder="URL destino (ej. /selecciones)"
                className="h-10 rounded-xl border border-neutral-200 px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-neutral-600">
                Imagen de fondo
              </label>
              <select
                value={bannerForm.imageUrl}
                onChange={(e) =>
                  setBannerForm((p) => ({ ...p, imageUrl: e.target.value }))
                }
                className="h-10 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm"
              >
                {PRESET_IMAGES.map((img) => (
                  <option key={img} value={img}>
                    {img}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setBannerModalOpen(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" variant="ink" disabled={savingBanner}>
                {savingBanner ? "Guardando..." : "Guardar banner"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Campaign Modal */}
      <Dialog open={campModalOpen} onOpenChange={setCampModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {campForm.id ? "Editar campaña" : "Nueva campaña o sorteo"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveCampaign} className="space-y-3">
            <div className="grid gap-2 sm:grid-cols-2">
              <select
                value={campForm.type}
                onChange={(e) =>
                  setCampForm((p) => ({
                    ...p,
                    type: e.target.value as "modal" | "alert" | "raffle",
                  }))
                }
                className="h-10 rounded-xl border border-neutral-200 bg-white px-3 text-sm"
              >
                <option value="raffle">Sorteo con registro</option>
                <option value="modal">Modal promocional</option>
                <option value="alert">Barra superior de alerta</option>
              </select>
              <input
                type="text"
                required
                value={campForm.badge}
                onChange={(e) =>
                  setCampForm((p) => ({ ...p, badge: e.target.value }))
                }
                placeholder="Badge (ej. SORTEO OFICIAL)"
                className="h-10 rounded-xl border border-neutral-200 px-3 text-sm"
              />
            </div>
            <input
              type="text"
              required
              value={campForm.title}
              onChange={(e) =>
                setCampForm((p) => ({ ...p, title: e.target.value }))
              }
              placeholder="Título de la campaña *"
              className="h-10 w-full rounded-xl border border-neutral-200 px-3 text-sm"
            />
            <input
              type="text"
              value={campForm.subtitle}
              onChange={(e) =>
                setCampForm((p) => ({ ...p, subtitle: e.target.value }))
              }
              placeholder="Subtítulo breve"
              className="h-10 w-full rounded-xl border border-neutral-200 px-3 text-sm"
            />
            <input
              type="text"
              value={campForm.prizeSummary}
              onChange={(e) =>
                setCampForm((p) => ({ ...p, prizeSummary: e.target.value }))
              }
              placeholder="Premio / Beneficio (opcional)"
              className="h-10 w-full rounded-xl border border-neutral-200 px-3 text-sm"
            />
            <textarea
              rows={2}
              value={campForm.bodyText}
              onChange={(e) =>
                setCampForm((p) => ({ ...p, bodyText: e.target.value }))
              }
              placeholder="Bases o detalles..."
              className="w-full rounded-xl border border-neutral-200 p-3 text-sm"
            />
            <div className="flex flex-wrap gap-4 text-xs font-medium">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={campForm.allowRegistration}
                  onChange={(e) =>
                    setCampForm((p) => ({
                      ...p,
                      allowRegistration: e.target.checked,
                    }))
                  }
                />
                Permitir inscripción
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={campForm.requirePhone}
                  onChange={(e) =>
                    setCampForm((p) => ({ ...p, requirePhone: e.target.checked }))
                  }
                />
                Pedir celular
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={campForm.requireInstagram}
                  onChange={(e) =>
                    setCampForm((p) => ({
                      ...p,
                      requireInstagram: e.target.checked,
                    }))
                  }
                />
                Exigir @instagram
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCampModalOpen(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" variant="ink" disabled={savingCamp}>
                {savingCamp ? "Guardando..." : "Guardar campaña"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Registrations & Winner Modal */}
      <Dialog
        open={Boolean(regCampaign)}
        onOpenChange={(open) => !open && setRegCampaign(null)}
      >
        <DialogContent className="sm:max-w-[660px]">
          <DialogHeader>
            <DialogTitle>
              Inscriptos: {regCampaign?.title} ({registrations.length})
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
            <Button
              type="button"
              variant="celeste"
              size="sm"
              disabled={pickingWinner || registrations.length === 0}
              onClick={() => void handlePickWinner()}
            >
              <Award className="size-4" />
              {pickingWinner ? "Sorteando..." : "Sortear ganador al azar"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={registrations.length === 0}
              onClick={handleExportRegsCsv}
            >
              <Download className="size-4" />
              Exportar CSV
            </Button>
          </div>
          {loadingRegs ? (
            <div className="p-8 text-center text-sm text-neutral-500">
              Cargando inscriptos...
            </div>
          ) : registrations.length === 0 ? (
            <div className="p-8 text-center text-sm text-neutral-500">
              Todavía no hay participantes registrados.
            </div>
          ) : (
            <div className="max-h-[340px] space-y-2 overflow-y-auto pr-1">
              {registrations.map((r) => (
                <div
                  key={r.id}
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 text-xs ${
                    r.isWinner
                      ? "border-emerald-300 bg-emerald-50"
                      : "border-black/[0.06] bg-[#FAFAFB]"
                  }`}
                >
                  <div>
                    <p className="font-bold text-[#0B0D11]">
                      {r.name} {r.isWinner ? "🏆 GANADOR/A" : ""}
                    </p>
                    <p className="text-neutral-600">
                      {r.email} {r.phone ? `· ${r.phone}` : ""}{" "}
                      {r.instagram ? `· ${r.instagram}` : ""} · {r.department}
                    </p>
                  </div>
                  <span className="text-[11px] text-neutral-400">
                    {new Date(r.createdAt).toLocaleDateString("es-UY")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminPageShell>
  );
}

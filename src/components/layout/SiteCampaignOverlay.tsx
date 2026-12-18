"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CheckCircle2, Gift, Loader2, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/context/StoreProvider";
import { URUGUAY_DEPARTMENTS } from "@/lib/uruguay/shipping";
import type { SiteCampaign } from "@/types/store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

const DISMISS_PREFIX = "goltex_campaign_dismissed_";

export function SiteCampaignOverlay({
  initialCampaigns = [],
}: {
  initialCampaigns?: SiteCampaign[];
}) {
  const { campaigns: contextCampaigns, department: storeDepartment, user } =
    useStore();
  const campaigns =
    contextCampaigns.length > 0 ? contextCampaigns : initialCampaigns;

  const activeAlert = campaigns.find((c) => c.type === "alert") ?? null;
  const activeModal =
    campaigns.find((c) => c.type === "raffle") ??
    campaigns.find((c) => c.type === "modal") ??
    null;

  const [alertDismissed, setAlertDismissed] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [hasRegistered, setHasRegistered] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [instagram, setInstagram] = useState("");
  const [department, setDepartment] = useState(storeDepartment || "Montevideo");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.displayName || "");
      setEmail((prev) => prev || user.email || "");
    }
  }, [user]);

  useEffect(() => {
    if (activeAlert?.showOnce) {
      try {
        if (
          window.sessionStorage.getItem(`${DISMISS_PREFIX}${activeAlert.id}`) ===
          "1"
        ) {
          setAlertDismissed(true);
        }
      } catch {
        // Ignore
      }
    }
  }, [activeAlert]);

  useEffect(() => {
    if (!activeModal) return;
    let shouldOpen = true;
    try {
      if (
        activeModal.showOnce &&
        window.localStorage.getItem(`${DISMISS_PREFIX}${activeModal.id}`) === "1"
      ) {
        shouldOpen = false;
      }
    } catch {
      // Ignore
    }
    if (!shouldOpen) return;
    const timer = window.setTimeout(() => setModalOpen(true), 950);
    return () => window.clearTimeout(timer);
  }, [activeModal]);

  const dismissAlert = () => {
    setAlertDismissed(true);
    if (activeAlert?.showOnce) {
      try {
        window.sessionStorage.setItem(`${DISMISS_PREFIX}${activeAlert.id}`, "1");
      } catch {
        // Ignore
      }
    }
  };

  const handleCloseModal = (open: boolean) => {
    setModalOpen(open);
    if (!open && activeModal?.showOnce) {
      try {
        window.localStorage.setItem(`${DISMISS_PREFIX}${activeModal.id}`, "1");
      } catch {
        // Ignore
      }
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeModal) return;
    setFormError("");
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/campaigns/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          campaignId: activeModal.id,
          name,
          email,
          phone,
          instagram,
          department,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
      };
      if (!res.ok || !data.ok) {
        setFormError(data.message || "No pudimos completar tu registro.");
        return;
      }
      setHasRegistered(true);
      toast.success(data.message || "¡Registro confirmado!");
      try {
        window.localStorage.setItem(`${DISMISS_PREFIX}${activeModal.id}`, "1");
      } catch {
        // Ignore
      }
    } catch {
      setFormError("Error de conexión. Probá nuevamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {activeAlert && !alertDismissed && (
        <div
          role="region"
          aria-label="Aviso destacado"
          className="relative z-40 border-b border-white/10 bg-[#0B0D11] px-4 py-2 text-xs text-white"
        >
          <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-3">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <span className="inline-flex shrink-0 items-center gap-1 rounded bg-[#24B3F0] px-2 py-0.5 text-[10px] font-extrabold uppercase text-[#0B0D11]">
                <Bell className="size-3" />
                {activeAlert.badge}
              </span>
              <span className="truncate font-semibold">{activeAlert.title}</span>
              {activeAlert.subtitle && (
                <span className="hidden truncate text-white/75 sm:inline">
                  — {activeAlert.subtitle}
                </span>
              )}
              {activeAlert.ctaUrl && (
                <Link
                  href={activeAlert.ctaUrl}
                  className="shrink-0 font-bold text-[#24B3F0] underline underline-offset-2 hover:text-white"
                >
                  {activeAlert.ctaLabel || "Ver más"}
                </Link>
              )}
            </div>
            <button
              type="button"
              onClick={dismissAlert}
              aria-label="Cerrar aviso"
              className="shrink-0 p-1 text-white/70 hover:text-white"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>
      )}

      {activeModal && !modalOpen && (
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="press fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 rounded-full border border-[#24B3F0]/50 bg-[#0B0D11] px-3.5 py-2 text-xs font-bold text-white shadow-xl transition hover:bg-neutral-900"
        >
          {activeModal.type === "raffle" ? (
            <Gift className="size-4 text-[#24B3F0]" />
          ) : (
            <Sparkles className="size-4 text-[#24B3F0]" />
          )}
          <span>{activeModal.badge || "Novedad"}</span>
        </button>
      )}

      {activeModal && (
        <Dialog open={modalOpen} onOpenChange={handleCloseModal}>
          <DialogContent className="max-h-[90vh] max-w-lg overflow-hidden p-0">
            {activeModal.imageUrl && (
              <div className="relative h-44 w-full bg-[#0B0D11] sm:h-52">
                <img
                  src={activeModal.imageUrl}
                  alt={activeModal.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4">
                  <Badge variant="celeste" className="font-extrabold">
                    {activeModal.badge}
                  </Badge>
                </div>
              </div>
            )}

            <div className="space-y-3 p-5 sm:p-6">
              {!activeModal.imageUrl && (
                <Badge variant="celeste" className="font-extrabold">
                  {activeModal.badge}
                </Badge>
              )}

              <div>
                <DialogTitle className="pr-6 font-display text-lg font-extrabold leading-snug text-[#0B0D11] sm:text-xl">
                  {activeModal.title}
                </DialogTitle>
                {activeModal.subtitle && (
                  <p className="mt-1 text-xs font-semibold text-[#0077C2] sm:text-sm">
                    {activeModal.subtitle}
                  </p>
                )}
              </div>

              {activeModal.prizeSummary && (
                <div className="flex items-center gap-2 rounded-xl border border-sky-200 bg-[#E0F4FD]/75 px-3.5 py-2.5 text-xs font-semibold text-[#0077C2]">
                  <Gift className="size-4 shrink-0" />
                  <span>Premio: {activeModal.prizeSummary}</span>
                </div>
              )}

              {activeModal.bodyText && (
                <p className="whitespace-pre-line text-xs leading-relaxed text-neutral-600 sm:text-sm">
                  {activeModal.bodyText}
                </p>
              )}

              {activeModal.allowRegistration ? (
                hasRegistered ? (
                  <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center">
                    <CheckCircle2 className="mx-auto size-8 text-[#0E9F6E]" />
                    <p className="text-sm font-bold text-emerald-900">
                      ¡Ya estás participando!
                    </p>
                    <p className="text-xs text-emerald-800">
                      Registramos tu participación en GOLTEX.uy. Te contactamos si resultás ganador/a.
                    </p>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => handleCloseModal(false)}
                    >
                      Seguir viendo camisetas
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleRegister} className="space-y-2.5 pt-1">
                    <div className="grid gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Nombre y apellido *"
                        className="h-9 rounded-lg border border-neutral-200 px-3 text-xs outline-none focus:border-[#0077C2]"
                      />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Tu email *"
                        className="h-9 rounded-lg border border-neutral-200 px-3 text-xs outline-none focus:border-[#0077C2]"
                      />
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <input
                        type="tel"
                        required={activeModal.requirePhone}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder={
                          activeModal.requirePhone
                            ? "Celular (099...) *"
                            : "Celular (opcional)"
                        }
                        className="h-9 rounded-lg border border-neutral-200 px-3 text-xs outline-none focus:border-[#0077C2]"
                      />
                      <input
                        type="text"
                        required={activeModal.requireInstagram}
                        value={instagram}
                        onChange={(e) => setInstagram(e.target.value)}
                        placeholder={
                          activeModal.requireInstagram
                            ? "@instagram *"
                            : "@instagram (opcional)"
                        }
                        className="h-9 rounded-lg border border-neutral-200 px-3 text-xs outline-none focus:border-[#0077C2]"
                      />
                    </div>
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="h-9 w-full rounded-lg border border-neutral-200 bg-white px-3 text-xs outline-none focus:border-[#0077C2]"
                    >
                      {URUGUAY_DEPARTMENTS.map((dep) => (
                        <option key={dep} value={dep}>
                          {dep}
                        </option>
                      ))}
                    </select>
                    {formError && (
                      <p className="text-xs font-medium text-red-600" role="alert">
                        {formError}
                      </p>
                    )}
                    <Button
                      type="submit"
                      variant="celeste"
                      disabled={isSubmitting}
                      className="w-full"
                    >
                      {isSubmitting ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : null}
                      {activeModal.ctaLabel || "Participar ahora"}
                    </Button>
                  </form>
                )
              ) : activeModal.ctaUrl ? (
                <div className="pt-2">
                  <Button asChild variant="celeste" className="w-full">
                    <Link
                      href={activeModal.ctaUrl}
                      onClick={() => handleCloseModal(false)}
                    >
                      {activeModal.ctaLabel || "Ver promoción"}
                    </Link>
                  </Button>
                </div>
              ) : null}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}

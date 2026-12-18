import { adminDb } from "@/lib/firebase/admin";
import type { HeroBanner, SiteCampaign } from "@/types/store";

function isWithinWindow(
  startsAt: string | null | undefined,
  endsAt: string | null | undefined,
  nowMs: number
): boolean {
  if (startsAt) {
    const startMs = Date.parse(startsAt);
    if (!Number.isNaN(startMs) && startMs > nowMs) return false;
  }
  if (endsAt) {
    const endMs = Date.parse(endsAt);
    if (!Number.isNaN(endMs) && endMs < nowMs) return false;
  }
  return true;
}

export async function listActiveHeroBannersServer(): Promise<HeroBanner[]> {
  try {
    const snap = await adminDb
      .collection("hero_banners")
      .where("isActive", "==", true)
      .get();
    const nowMs = Date.now();
    return snap.docs
      .map((d) => d.data() as HeroBanner)
      .filter((b) => isWithinWindow(b.startsAt, b.endsAt, nowMs))
      .sort(
        (a, b) =>
          (a.sortOrder ?? 0) - (b.sortOrder ?? 0) ||
          b.createdAt.localeCompare(a.createdAt)
      );
  } catch (err) {
    console.error("[GOLTEX campaigns] Error leyendo hero_banners:", err);
    return [];
  }
}

export async function listActiveSiteCampaignsServer(): Promise<SiteCampaign[]> {
  try {
    const snap = await adminDb
      .collection("site_campaigns")
      .where("isActive", "==", true)
      .get();
    const nowMs = Date.now();
    return snap.docs
      .map((d) => d.data() as SiteCampaign)
      .filter((c) => isWithinWindow(c.startsAt, c.endsAt, nowMs))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (err) {
    console.error("[GOLTEX campaigns] Error leyendo site_campaigns:", err);
    return [];
  }
}

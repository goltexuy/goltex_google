import { NextResponse } from "next/server";
import { z } from "zod";
import { adminDb, requireAdmin } from "@/lib/firebase/admin";
import type { SiteCampaign } from "@/types/store";

export const dynamic = "force-dynamic";

export const CampaignSchema = z.object({
  type: z.enum(["modal", "alert", "raffle"]).default("raffle"),
  badge: z.string().trim().min(1).max(60).default("NOVEDAD GOLTEX.UY"),
  title: z.string().trim().min(3, "El título es obligatorio.").max(160),
  subtitle: z.string().trim().max(200).default(""),
  bodyText: z.string().trim().max(1500).default(""),
  imageUrl: z.string().trim().max(300).default(""),
  ctaLabel: z.string().trim().max(60).default("Participar"),
  ctaUrl: z.string().trim().max(240).default(""),
  accentColor: z.string().trim().max(20).default("#24B3F0"),
  isActive: z.boolean().default(true),
  showOnce: z.boolean().default(true),
  allowRegistration: z.boolean().default(true),
  requireInstagram: z.boolean().default(false),
  requirePhone: z.boolean().default(true),
  prizeSummary: z.string().trim().max(240).default(""),
  startsAt: z.string().nullable().optional().default(null),
  endsAt: z.string().nullable().optional().default(null),
});

export async function GET(req: Request) {
  const authResult = await requireAdmin(req);
  if (!authResult.ok) {
    return NextResponse.json(
      { ok: false, error: authResult.error },
      { status: authResult.status }
    );
  }
  const [campSnap, regsSnap] = await Promise.all([
    adminDb.collection("site_campaigns").get(),
    adminDb.collection("campaign_registrations").get(),
  ]);

  const countMap = new Map<string, number>();
  for (const doc of regsSnap.docs) {
    const cid = String(doc.get("campaignId") || "");
    if (cid) countMap.set(cid, (countMap.get(cid) ?? 0) + 1);
  }

  const campaigns = campSnap.docs
    .map((d) => {
      const c = d.data() as SiteCampaign;
      return {
        ...c,
        registrationsCount: countMap.get(c.id) ?? 0,
      };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return NextResponse.json({ ok: true, campaigns });
}

export async function POST(req: Request) {
  const authResult = await requireAdmin(req);
  if (!authResult.ok) {
    return NextResponse.json(
      { ok: false, error: authResult.error },
      { status: authResult.status }
    );
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Cuerpo JSON inválido." },
      { status: 400 }
    );
  }
  const parsed = CampaignSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Datos inválidos." },
      { status: 400 }
    );
  }
  const now = new Date().toISOString();
  const ref = adminDb.collection("site_campaigns").doc();
  const campaign: SiteCampaign = {
    id: ref.id,
    ...parsed.data,
    createdAt: now,
    updatedAt: now,
  };
  await ref.set(campaign);
  return NextResponse.json({ ok: true, campaign }, { status: 201 });
}

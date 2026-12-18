import { NextResponse } from "next/server";
import { z } from "zod";
import { adminDb, requireAdmin } from "@/lib/firebase/admin";
import type { SocialMetric } from "@/types/store";

export const dynamic = "force-dynamic";

const SocialMetricSchema = z.object({
  platform: z.enum(["Instagram", "TikTok", "Facebook", "WhatsApp"]),
  periodLabel: z.string().trim().min(2).max(60),
  recordedAt: z.string().trim().max(40).optional(),
  followers: z.number().int().min(0).max(50000000).default(0),
  reach: z.number().int().min(0).max(100000000).default(0),
  interactions: z.number().int().min(0).max(100000000).default(0),
  inquiries: z.number().int().min(0).max(1000000).default(0),
  adSpend: z.number().int().min(0).max(10000000).default(0),
  notes: z.string().trim().max(300).default(""),
});

export async function GET(req: Request) {
  const authResult = await requireAdmin(req);
  if (!authResult.ok) {
    return NextResponse.json(
      { ok: false, error: authResult.error },
      { status: authResult.status }
    );
  }
  const snap = await adminDb.collection("social_metrics").get();
  const metrics = snap.docs
    .map((d) => d.data() as SocialMetric)
    .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt));
  return NextResponse.json({ ok: true, metrics });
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
    return NextResponse.json({ ok: false, error: "JSON inválido." }, { status: 400 });
  }
  const parsed = SocialMetricSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Datos inválidos." },
      { status: 400 }
    );
  }
  const now = new Date().toISOString();
  const ref = adminDb.collection("social_metrics").doc();
  const metric: SocialMetric = {
    id: ref.id,
    ...parsed.data,
    recordedAt: parsed.data.recordedAt || now.slice(0, 10),
    createdAt: now,
  };
  await ref.set(metric);
  return NextResponse.json({ ok: true, metric }, { status: 201 });
}

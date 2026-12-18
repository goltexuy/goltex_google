import { NextResponse } from "next/server";
import { adminDb, requireAdmin } from "@/lib/firebase/admin";
import { CampaignSchema } from "@/app/api/admin/campaigns/route";
import type { SiteCampaign } from "@/types/store";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAdmin(req);
  if (!authResult.ok) {
    return NextResponse.json(
      { ok: false, error: authResult.error },
      { status: authResult.status }
    );
  }
  const { id } = await context.params;
  const ref = adminDb.collection("site_campaigns").doc(id);
  const existing = await ref.get();
  if (!existing.exists) {
    return NextResponse.json(
      { ok: false, error: "Campaña no encontrada." },
      { status: 404 }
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
  const parsed = CampaignSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Datos inválidos." },
      { status: 400 }
    );
  }
  const prev = existing.data() as SiteCampaign;
  const updated: SiteCampaign = {
    ...prev,
    ...parsed.data,
    updatedAt: new Date().toISOString(),
  };
  await ref.set(updated);
  return NextResponse.json({ ok: true, campaign: updated });
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAdmin(req);
  if (!authResult.ok) {
    return NextResponse.json(
      { ok: false, error: authResult.error },
      { status: authResult.status }
    );
  }
  const { id } = await context.params;
  const batch = adminDb.batch();
  batch.delete(adminDb.collection("site_campaigns").doc(id));
  const regsSnap = await adminDb
    .collection("campaign_registrations")
    .where("campaignId", "==", id)
    .get();
  for (const doc of regsSnap.docs) {
    batch.delete(doc.ref);
  }
  await batch.commit();
  return NextResponse.json({ ok: true });
}

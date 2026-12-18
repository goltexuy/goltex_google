import { NextResponse } from "next/server";
import { adminDb, requireAdmin } from "@/lib/firebase/admin";
import type { CampaignRegistration } from "@/types/store";

export const dynamic = "force-dynamic";

export async function GET(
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
  const snap = await adminDb
    .collection("campaign_registrations")
    .where("campaignId", "==", id)
    .get();
  const registrations = snap.docs
    .map((d) => d.data() as CampaignRegistration)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return NextResponse.json({ ok: true, registrations });
}

export async function POST(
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
  const snap = await adminDb
    .collection("campaign_registrations")
    .where("campaignId", "==", id)
    .get();
  const regs = snap.docs.map((d) => ({
    ref: d.ref,
    data: d.data() as CampaignRegistration,
  }));
  if (regs.length === 0) {
    return NextResponse.json(
      { ok: false, message: "No hay inscriptos en este sorteo todavía." },
      { status: 400 }
    );
  }
  const eligible = regs.filter((r) => !r.data.isWinner);
  const pool = eligible.length > 0 ? eligible : regs;
  const chosen = pool[Math.floor(Math.random() * pool.length)];

  await chosen.ref.update({ isWinner: true });
  const winner: CampaignRegistration = { ...chosen.data, isWinner: true };
  return NextResponse.json({ ok: true, winner });
}

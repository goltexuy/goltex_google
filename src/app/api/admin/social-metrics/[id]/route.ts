import { NextResponse } from "next/server";
import { adminDb, requireAdmin } from "@/lib/firebase/admin";

export const dynamic = "force-dynamic";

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
  await adminDb.collection("social_metrics").doc(id).delete();
  return NextResponse.json({ ok: true });
}

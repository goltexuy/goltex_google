import { NextResponse } from "next/server";
import { z } from "zod";
import { adminDb, requireAdmin } from "@/lib/firebase/admin";
import type { ManualSale } from "@/types/store";

export const dynamic = "force-dynamic";

const PatchSaleSchema = z.object({
  status: z.string().trim().min(1).max(40),
});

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
  const ref = adminDb.collection("manual_sales").doc(id);
  const existing = await ref.get();
  if (!existing.exists) {
    return NextResponse.json(
      { ok: false, error: "Venta manual no encontrada." },
      { status: 404 }
    );
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "JSON inválido." }, { status: 400 });
  }
  const parsed = PatchSaleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Estado inválido." }, { status: 400 });
  }
  const prev = existing.data() as ManualSale;
  const updated: ManualSale = {
    ...prev,
    status: parsed.data.status,
    updatedAt: new Date().toISOString(),
  };
  await ref.set(updated);
  return NextResponse.json({ ok: true, sale: { ...updated, source: "manual" } });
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
  await adminDb.collection("manual_sales").doc(id).delete();
  return NextResponse.json({ ok: true });
}

import { NextResponse } from "next/server";
import { adminDb, requireAdmin } from "@/lib/firebase/admin";
import { BannerSchema } from "@/app/api/admin/banners/route";
import type { HeroBanner } from "@/types/store";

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
  const ref = adminDb.collection("hero_banners").doc(id);
  const existing = await ref.get();
  if (!existing.exists) {
    return NextResponse.json(
      { ok: false, error: "Banner no encontrado." },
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
  const parsed = BannerSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Datos inválidos." },
      { status: 400 }
    );
  }
  const prev = existing.data() as HeroBanner;
  const updated: HeroBanner = {
    ...prev,
    ...parsed.data,
    updatedAt: new Date().toISOString(),
  };
  await ref.set(updated);
  return NextResponse.json({ ok: true, banner: updated });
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
  await adminDb.collection("hero_banners").doc(id).delete();
  return NextResponse.json({ ok: true });
}

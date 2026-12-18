import { NextResponse } from "next/server";
import { z } from "zod";
import { adminDb, requireAdmin } from "@/lib/firebase/admin";
import type { OwnerArticle } from "@/types/store";

export const dynamic = "force-dynamic";

const UpdateArticleSchema = z.object({
  name: z.string().trim().min(2).max(140).optional(),
  price: z.number().int().min(0).max(500000).optional(),
  costPrice: z.number().int().min(0).max(500000).optional(),
  isActive: z.boolean().optional(),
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
  const ref = adminDb.collection("owner_articles").doc(id);
  const existing = await ref.get();
  if (!existing.exists) {
    return NextResponse.json(
      { ok: false, message: "Artículo no encontrado." },
      { status: 404 }
    );
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: "JSON inválido." }, { status: 400 });
  }
  const parsed = UpdateArticleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Datos inválidos." }, { status: 400 });
  }
  const prev = existing.data() as OwnerArticle;
  const updated: OwnerArticle = {
    ...prev,
    ...parsed.data,
    updatedAt: new Date().toISOString(),
  };
  await ref.set(updated);
  return NextResponse.json({ ok: true, article: updated });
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
  await adminDb.collection("owner_articles").doc(id).delete();
  return NextResponse.json({ ok: true });
}

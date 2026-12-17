import { NextResponse } from "next/server";
import { z } from "zod";
import { adminDb, requireUser } from "@/lib/firebase/admin";

export const dynamic = "force-dynamic";

const PutWishlistSchema = z.object({
  productIds: z.array(z.string().trim().min(1).max(100)).max(50),
});

export async function PUT(req: Request) {
  const authResult = await requireUser(req);
  if (!authResult.ok) {
    return NextResponse.json(
      { error: authResult.error },
      { status: authResult.status }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Cuerpo JSON inválido." },
      { status: 400 }
    );
  }

  const parsed = PutWishlistSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Favoritos inválidos." },
      { status: 400 }
    );
  }

  try {
    const uniqueIds = Array.from(new Set(parsed.data.productIds)).slice(0, 50);
    const uid = authResult.token.uid;
    await adminDb.collection("wishlists").doc(uid).set({
      ownerId: uid,
      productIds: uniqueIds,
      updatedAt: new Date().toISOString(),
    });
    return NextResponse.json({ productIds: uniqueIds });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "No se pudieron guardar tus favoritos.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

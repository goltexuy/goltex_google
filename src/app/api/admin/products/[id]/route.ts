import { NextResponse } from "next/server";
import { adminDb, requireAdmin } from "@/lib/firebase/admin";
import { ProductInputSchema } from "@/app/api/admin/products/route";
import type { Product } from "@/types/store";

export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAdmin(req);
  if (!authResult.ok) {
    return NextResponse.json(
      { error: authResult.error },
      { status: authResult.status }
    );
  }
  const { id } = await context.params;
  const snap = await adminDb.collection("products").doc(id).get();
  if (!snap.exists) {
    return NextResponse.json(
      { error: "Producto no encontrado." },
      { status: 404 }
    );
  }
  return NextResponse.json({ product: snap.data() as Product });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAdmin(req);
  if (!authResult.ok) {
    return NextResponse.json(
      { error: authResult.error },
      { status: authResult.status }
    );
  }

  const { id } = await context.params;
  const docRef = adminDb.collection("products").doc(id);
  const existing = await docRef.get();
  if (!existing.exists) {
    return NextResponse.json(
      { error: "Producto no encontrado." },
      { status: 404 }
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

  const parsed = ProductInputSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Datos inválidos." },
      { status: 400 }
    );
  }

  const prev = existing.data() as Product;
  const patch = parsed.data;
  const nextPrice = patch.price ?? prev.price;
  const nextOrigRaw =
    patch.originalPrice !== undefined ? patch.originalPrice : prev.originalPrice;
  const nextOrig =
    nextPrice > 0 && nextOrigRaw && nextOrigRaw > nextPrice ? nextOrigRaw : null;
  const discountPercent = nextOrig
    ? Math.min(90, Math.round(((nextOrig - nextPrice) / nextOrig) * 100))
    : 0;

  const updated: Product = {
    ...prev,
    ...patch,
    price: nextPrice,
    originalPrice: nextOrig,
    discountPercent,
    freeShipping:
      patch.freeShipping !== undefined
        ? patch.freeShipping || nextPrice >= 3900
        : prev.freeShipping || nextPrice >= 3900,
    updatedAt: new Date().toISOString(),
  };

  await docRef.set(updated);
  return NextResponse.json({ product: updated });
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await requireAdmin(req);
  if (!authResult.ok) {
    return NextResponse.json(
      { error: authResult.error },
      { status: authResult.status }
    );
  }
  const { id } = await context.params;
  await adminDb.collection("products").doc(id).delete();
  return NextResponse.json({ deleted: true });
}

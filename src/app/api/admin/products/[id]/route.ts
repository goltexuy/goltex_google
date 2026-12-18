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
  const [snap, costSnap] = await Promise.all([
    adminDb.collection("products").doc(id).get(),
    adminDb.collection("product_costs").doc(id).get(),
  ]);
  if (!snap.exists) {
    return NextResponse.json(
      { error: "Producto no encontrado." },
      { status: 404 }
    );
  }
  const { costPrice: _legacyCost, ...publicProduct } = snap.data() as Product;
  const costPrice = Math.max(
    0,
    Math.round(Number(costSnap.data()?.costPrice) || 0)
  );
  return NextResponse.json({ product: { ...publicProduct, costPrice } });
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
  const costRef = adminDb.collection("product_costs").doc(id);
  const [existing, existingCost] = await Promise.all([
    docRef.get(),
    costRef.get(),
  ]);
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

  const { costPrice: _legacyCost, ...prevPublic } = existing.data() as Product;
  const { costPrice: costPatch, ...publicPatch } = parsed.data;
  const nextPrice = publicPatch.price ?? prevPublic.price;
  const nextOrigRaw =
    publicPatch.originalPrice !== undefined
      ? publicPatch.originalPrice
      : prevPublic.originalPrice;
  const nextOrig =
    nextPrice > 0 && nextOrigRaw && nextOrigRaw > nextPrice ? nextOrigRaw : null;
  const discountPercent = nextOrig
    ? Math.min(90, Math.round(((nextOrig - nextPrice) / nextOrig) * 100))
    : 0;
  const nextCostPrice = Math.max(
    0,
    Math.round(
      costPatch ?? (Number(existingCost.data()?.costPrice) || 0)
    )
  );
  const now = new Date().toISOString();

  const publicUpdated: Product = {
    ...prevPublic,
    ...publicPatch,
    price: nextPrice,
    originalPrice: nextOrig,
    discountPercent,
    freeShipping:
      publicPatch.freeShipping !== undefined
        ? publicPatch.freeShipping || nextPrice >= 3900
        : prevPublic.freeShipping || nextPrice >= 3900,
    updatedAt: now,
  };

  const batch = adminDb.batch();
  batch.set(docRef, publicUpdated);
  batch.set(costRef, {
    productId: id,
    costPrice: nextCostPrice,
    updatedAt: now,
  });
  await batch.commit();

  return NextResponse.json({
    product: { ...publicUpdated, costPrice: nextCostPrice },
  });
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
  const batch = adminDb.batch();
  batch.delete(adminDb.collection("products").doc(id));
  batch.delete(adminDb.collection("product_costs").doc(id));
  await batch.commit();
  return NextResponse.json({ deleted: true });
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { adminDb, requireUser } from "@/lib/firebase/admin";
import { ensureCatalogSeeded } from "@/lib/catalog/server-catalog";
import {
  PERSONALIZATION_FEE,
  sanitizeCustomName,
  sanitizeCustomNumber,
} from "@/lib/uruguay/shipping";
import type { CartItem, Product } from "@/types/store";

export const dynamic = "force-dynamic";

const PutCartSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1).max(100),
        size: z.string().trim().min(1).max(30),
        quantity: z.number().int().min(1).max(20),
        customName: z.string().trim().max(24).optional().default(""),
        customNumber: z.string().trim().max(8).optional().default(""),
      })
    )
    .max(30),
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

  const parsed = PutCartSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Carrito inválido." },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  const uid = authResult.token.uid;

  if (parsed.data.items.length === 0) {
    await adminDb.collection("carts").doc(uid).set({
      ownerId: uid,
      items: [],
      updatedAt: now,
    });
    return NextResponse.json({ items: [] });
  }

  try {
    await ensureCatalogSeeded();
    const uniqueIds = [...new Set(parsed.data.items.map((i) => i.productId))];
    const refs = uniqueIds.map((id) => adminDb.collection("products").doc(id));
    const snaps = await adminDb.getAll(...refs);

    const productMap = new Map<string, Product>();
    for (const snap of snaps) {
      if (snap.exists) {
        productMap.set(snap.id, snap.data() as Product);
      }
    }

    const sanitized: CartItem[] = [];
    for (const reqItem of parsed.data.items) {
      const product = productMap.get(reqItem.productId);
      if (!product || product.status !== "active" || product.price <= 0) continue;
      const variant = product.variants.find((v) => v.size === reqItem.size);
      if (!variant || variant.stock <= 0) continue;

      const qty = Math.min(reqItem.quantity, variant.stock, 20);
      if (qty <= 0) continue;

      const customName = sanitizeCustomName(reqItem.customName);
      const customNumber = sanitizeCustomNumber(reqItem.customNumber);
      const hasCustom = Boolean(customName || customNumber);
      const unitPrice = product.price + (hasCustom ? PERSONALIZATION_FEE : 0);

      sanitized.push({
        productId: product.id,
        slug: product.slug,
        title: product.title,
        category: product.category,
        image: product.images[0] || "",
        size: variant.size,
        quantity: qty,
        unitPrice,
        ...(customName ? { customName } : {}),
        ...(customNumber ? { customNumber } : {}),
      });
    }

    await adminDb.collection("carts").doc(uid).set({
      ownerId: uid,
      items: sanitized,
      updatedAt: now,
    });

    return NextResponse.json({ items: sanitized });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "No se pudo actualizar el carrito.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

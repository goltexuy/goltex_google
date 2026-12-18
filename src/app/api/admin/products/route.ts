import { NextResponse } from "next/server";
import { z } from "zod";
import { adminDb, requireAdmin } from "@/lib/firebase/admin";
import { listProductsServer } from "@/lib/catalog/server-catalog";
import type { Product } from "@/types/store";

export const dynamic = "force-dynamic";

const ImageStringSchema = z
  .string()
  .trim()
  .min(1)
  .max(320000)
  .refine(
    (val) =>
      val.startsWith("/catalog/") ||
      val.startsWith("/images/") ||
      val.startsWith("https://") ||
      /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(val),
    "Imagen inválida: usá una ruta /catalog/, /images/, una URL HTTPS o una imagen comprimida."
  );

export const ProductInputSchema = z.object({
  title: z.string().trim().min(3, "El nombre es obligatorio.").max(160),
  description: z
    .string()
    .trim()
    .min(10, "La descripción debe tener al menos 10 caracteres.")
    .max(3000),
  category: z.enum([
    "futbol-uruguayo",
    "selecciones",
    "clubes-europeos",
    "retro",
  ]),
  subcategory: z.string().trim().min(2).max(80).default("General"),
  brand: z.string().trim().min(2).max(80).default("GOLTEX.uy"),
  team: z.string().trim().max(80).optional(),
  season: z.string().trim().max(40).optional(),
  version: z.enum(["Hincha (Stadium)", "Jugador (Authentic)"]).optional(),
  visualSpec: z
    .object({
      primaryColor: z.string().trim().max(24),
      secondaryColor: z.string().trim().max(24),
      accentColor: z.string().trim().max(24),
      pattern: z.string().trim().max(32),
      crestLabel: z.string().trim().max(12),
      stars: z.number().int().min(0).max(10).optional(),
    })
    .optional(),
  price: z.number().int().min(0).max(500000),
  costPrice: z.number().int().min(0).max(500000).optional().default(0),
  originalPrice: z.number().int().min(100).max(500000).nullable().optional(),
  installments: z.number().int().min(1).max(12).default(12),
  isFullShipping: z.boolean().default(true),
  freeShipping: z.boolean().default(false),
  featured: z.boolean().default(false),
  status: z.enum(["active", "archived"]).default("active"),
  images: z.array(ImageStringSchema).max(6).default([]),
  variants: z
    .array(
      z.object({
        size: z.string().trim().min(1).max(30),
        stock: z.number().int().min(0).max(9999),
        sku: z.string().trim().min(1).max(60),
      })
    )
    .min(1, "Agregá al menos 1 talle o variante.")
    .max(12),
  specs: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(80),
        value: z.string().trim().min(1).max(160),
      })
    )
    .max(15)
    .default([]),
});

function toSlug(title: string): string {
  return title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 90);
}

export async function GET(req: Request) {
  const authResult = await requireAdmin(req);
  if (!authResult.ok) {
    return NextResponse.json(
      { error: authResult.error },
      { status: authResult.status }
    );
  }
  try {
    const products = await listProductsServer({
      includeArchived: true,
      includeCosts: true,
    });
    return NextResponse.json({ products });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Error al cargar productos.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const authResult = await requireAdmin(req);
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

  const parsed = ProductInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Datos inválidos." },
      { status: 400 }
    );
  }

  try {
    const data = parsed.data;
    const now = new Date().toISOString();
    const docRef = adminDb.collection("products").doc();
    const baseSlug = toSlug(data.title) || "camiseta";
    const slug = `${baseSlug}-${docRef.id.slice(0, 5).toLowerCase()}`;

    const orig =
      data.price > 0 && data.originalPrice && data.originalPrice > data.price
        ? data.originalPrice
        : null;
    const discountPercent = orig
      ? Math.min(90, Math.round(((orig - data.price) / orig) * 100))
      : 0;

    const publicProduct: Product = {
      id: docRef.id,
      slug,
      title: data.title,
      description: data.description,
      category: data.category,
      subcategory: data.subcategory,
      brand: data.brand,
      team: data.team || data.title.split("|")[0]?.trim() || "GOLTEX.uy",
      season: data.season || "2026",
      version: data.version || "Hincha (Stadium)",
      visualSpec: data.visualSpec || {
        primaryColor: "#0284C7",
        secondaryColor: "#FFFFFF",
        accentColor: "#24B3F0",
        pattern: data.category === "retro" ? "collar-trim" : "solid",
        crestLabel:
          (data.team || data.brand || "GOL")
            .replace(/[^A-Za-z0-9]/g, "")
            .slice(0, 3)
            .toUpperCase() || "GOL",
        stars: 0,
      },
      price: data.price,
      originalPrice: orig,
      discountPercent,
      installments: data.installments,
      isFullShipping: data.isFullShipping,
      freeShipping: data.freeShipping || data.price >= 3900,
      condition: "nuevo",
      status: data.status,
      featured: data.featured,
      soldCount: 0,
      rating: 4.9,
      reviewCount: 0,
      images: data.images,
      variants: data.variants,
      specs: data.specs,
      createdAt: now,
      updatedAt: now,
    };

    const batch = adminDb.batch();
    batch.set(docRef, publicProduct);
    batch.set(adminDb.collection("product_costs").doc(docRef.id), {
      productId: docRef.id,
      costPrice: data.costPrice,
      updatedAt: now,
    });
    await batch.commit();

    return NextResponse.json(
      { product: { ...publicProduct, costPrice: data.costPrice } },
      { status: 201 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Error al crear el producto.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

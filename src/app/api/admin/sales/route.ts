import { NextResponse } from "next/server";
import { z } from "zod";
import { adminDb, requireAdmin } from "@/lib/firebase/admin";
import {
  ensureCatalogSeeded,
  getProductCostsMapServer,
} from "@/lib/catalog/server-catalog";
import {
  formatPersonalizationLabel,
  PAYMENT_METHOD_LABELS,
} from "@/lib/uruguay/shipping";
import type { ManualSale, ManualSaleItem, Order, Product } from "@/types/store";

export const dynamic = "force-dynamic";

const CreateSaleItemSchema = z.object({
  productId: z.string().trim().max(120).nullable().optional().default(null),
  productTitle: z.string().trim().min(1).max(160),
  team: z.string().trim().max(80).default("GOLTEX.uy"),
  size: z.string().trim().min(1).max(20).default("L"),
  quantity: z.number().int().min(1).max(99),
  unitPrice: z.number().int().min(0).max(500000),
  unitCost: z.number().int().min(0).max(500000).default(0),
  customLabel: z.string().trim().max(80).optional().default(""),
});

const CreateSaleSchema = z.object({
  saleDate: z.string().trim().max(60).optional(),
  salesChannel: z.string().trim().min(1).max(60),
  paymentMethod: z.string().trim().min(1).max(80),
  status: z.string().trim().max(40).default("Confirmada"),
  buyerName: z.string().trim().min(2, "Ingresá el nombre del comprador.").max(120),
  buyerPhone: z.string().trim().max(40).optional().default(""),
  buyerEmail: z.string().trim().max(120).optional().default(""),
  buyerDepartment: z.string().trim().max(60).optional().default("Montevideo"),
  buyerAddress: z.string().trim().max(200).optional().default(""),
  buyerInstagram: z.string().trim().max(80).optional().default(""),
  buyerFacebook: z.string().trim().max(80).optional().default(""),
  buyerTiktok: z.string().trim().max(80).optional().default(""),
  buyerNotes: z.string().trim().max(500).optional().default(""),
  shippingCost: z.number().int().min(0).max(100000).default(0),
  discountAmount: z.number().int().min(0).max(500000).default(0),
  decrementStock: z.boolean().default(true),
  items: z.array(CreateSaleItemSchema).min(1, "Agregá al menos una camiseta."),
});

export interface UnifiedAdminSale extends ManualSale {
  source: "manual" | "web";
}

export async function GET(req: Request) {
  const authResult = await requireAdmin(req);
  if (!authResult.ok) {
    return NextResponse.json(
      { ok: false, error: authResult.error },
      { status: authResult.status }
    );
  }

  try {
    await ensureCatalogSeeded();
    const [manualSnap, ordersSnap, productsSnap, productCostMap] =
      await Promise.all([
        adminDb.collection("manual_sales").get(),
        adminDb.collection("orders").get(),
        adminDb.collection("products").get(),
        getProductCostsMapServer(),
      ]);

    const productTeamMap = new Map<string, string>();
    for (const d of productsSnap.docs) {
      const p = d.data() as Product;
      productTeamMap.set(p.id, p.team || "GOLTEX.uy");
    }

    const manualSales: UnifiedAdminSale[] = manualSnap.docs.map((d) => ({
      ...(d.data() as ManualSale),
      source: "manual",
    }));

    const webSales: UnifiedAdminSale[] = ordersSnap.docs.map((d) => {
      const o = d.data() as Order;
      let totalCost = 0;
      const mappedItems: ManualSaleItem[] = o.items.map((it) => {
        const unitCost = productCostMap.get(it.productId) ?? 0;
        totalCost += unitCost * it.quantity;
        const customLabel = formatPersonalizationLabel(
          it.customName,
          it.customNumber
        );
        return {
          productId: it.productId,
          productTitle: it.title,
          team: productTeamMap.get(it.productId) || "GOLTEX.uy",
          size: it.size,
          quantity: it.quantity,
          unitPrice: it.unitPrice,
          unitCost,
          ...(customLabel ? { customLabel } : {}),
        };
      });
      const netProfit = o.total - totalCost - o.shippingCost;
      return {
        id: o.id,
        source: "web",
        saleCode: o.orderCode,
        saleDate: o.createdAt,
        salesChannel: "Web GOLTEX.uy",
        paymentMethod: PAYMENT_METHOD_LABELS[o.paymentMethod] || o.paymentMethod,
        status: o.status === "entregado" ? "Entregada" : "Confirmada",
        buyerName: o.buyerName,
        buyerPhone: o.buyerPhone,
        buyerEmail: o.buyerEmail,
        buyerDepartment: o.shippingDepartment,
        buyerAddress: o.shippingAddress,
        buyerInstagram: "",
        buyerFacebook: "",
        buyerTiktok: "",
        buyerNotes: o.pickupPoint ? `Retiro: ${o.pickupPoint.name}` : "",
        shippingCost: o.shippingCost,
        discountAmount: o.discountAmount,
        subtotal: o.subtotal,
        totalRevenue: o.total,
        totalCost,
        netProfit,
        items: mappedItems,
        createdAt: o.createdAt,
        updatedAt: o.updatedAt,
      };
    });

    const sales = [...manualSales, ...webSales].sort((a, b) =>
      b.saleDate.localeCompare(a.saleDate)
    );

    return NextResponse.json({ ok: true, sales });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "No se pudieron cargar las ventas.";
    return NextResponse.json({ ok: false, error: message, sales: [] }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const authResult = await requireAdmin(req);
  if (!authResult.ok) {
    return NextResponse.json(
      { ok: false, error: authResult.error },
      { status: authResult.status }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Cuerpo JSON inválido." },
      { status: 400 }
    );
  }

  const parsed = CreateSaleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: parsed.error.issues[0]?.message || "Datos inválidos.",
      },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const subtotal = input.items.reduce(
    (sum, it) => sum + it.unitPrice * it.quantity,
    0
  );
  const totalCost = input.items.reduce(
    (sum, it) => sum + it.unitCost * it.quantity,
    0
  );
  const discountAmount = Math.min(subtotal, input.discountAmount);
  const totalRevenue = Math.max(0, subtotal - discountAmount + input.shippingCost);
  const netProfit = totalRevenue - totalCost - input.shippingCost;
  const now = new Date().toISOString();
  const parsedDate = input.saleDate ? new Date(input.saleDate) : new Date();
  const saleDate = Number.isNaN(parsedDate.getTime())
    ? now
    : parsedDate.toISOString();

  try {
    const createdSale = await adminDb.runTransaction(async (tx) => {
      const productIdsToUpdate = input.decrementStock
        ? [
            ...new Set(
              input.items
                .map((i) => i.productId)
                .filter((id): id is string => Boolean(id))
            ),
          ]
        : [];

      const productMap = new Map<string, Product>();
      if (productIdsToUpdate.length > 0) {
        const refs = productIdsToUpdate.map((id) =>
          adminDb.collection("products").doc(id)
        );
        const snaps = await tx.getAll(...refs);
        for (const snap of snaps) {
          if (snap.exists) {
            productMap.set(snap.id, snap.data() as Product);
          }
        }
      }

      if (input.decrementStock) {
        for (const item of input.items) {
          if (!item.productId) continue;
          const product = productMap.get(item.productId);
          if (!product) continue;
          const updatedVariants = product.variants.map((v) =>
            v.size === item.size
              ? { ...v, stock: Math.max(0, v.stock - item.quantity) }
              : v
          );
          product.variants = updatedVariants;
          product.soldCount += item.quantity;
        }
        for (const p of productMap.values()) {
          tx.update(adminDb.collection("products").doc(p.id), {
            variants: p.variants,
            soldCount: p.soldCount,
            updatedAt: now,
          });
        }
      }

      const saleRef = adminDb.collection("manual_sales").doc();
      const sale: ManualSale = {
        id: saleRef.id,
        saleCode: `VTA-${Math.floor(100000 + Math.random() * 900000)}`,
        saleDate,
        salesChannel: input.salesChannel,
        paymentMethod: input.paymentMethod,
        status: input.status,
        buyerName: input.buyerName,
        buyerPhone: input.buyerPhone,
        buyerEmail: input.buyerEmail,
        buyerDepartment: input.buyerDepartment || "Montevideo",
        buyerAddress: input.buyerAddress,
        buyerInstagram: input.buyerInstagram,
        buyerFacebook: input.buyerFacebook,
        buyerTiktok: input.buyerTiktok,
        buyerNotes: input.buyerNotes,
        shippingCost: input.shippingCost,
        discountAmount,
        subtotal,
        totalRevenue,
        totalCost,
        netProfit,
        items: input.items.map((it) => ({
          productId: it.productId ?? null,
          productTitle: it.productTitle,
          team: it.team,
          size: it.size,
          quantity: it.quantity,
          unitPrice: it.unitPrice,
          unitCost: it.unitCost,
          ...(it.customLabel ? { customLabel: it.customLabel } : {}),
        })),
        createdAt: now,
        updatedAt: now,
      };
      tx.set(saleRef, sale);
      return { ...sale, source: "manual" as const };
    });

    return NextResponse.json({ ok: true, sale: createdSale }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "No pudimos registrar la venta.";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}

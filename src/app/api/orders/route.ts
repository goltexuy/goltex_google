import { NextResponse } from "next/server";
import { z } from "zod";
import { adminDb, requireUser } from "@/lib/firebase/admin";
import { ensureCatalogSeeded } from "@/lib/catalog/server-catalog";
import {
  calculateCouponDiscount,
  computeShippingCostServer,
  PERSONALIZATION_FEE,
  sanitizeCustomName,
  sanitizeCustomNumber,
  URUGUAY_DEPARTMENTS,
} from "@/lib/uruguay/shipping";
import type { Order, OrderItemSnapshot, Product } from "@/types/store";

export const dynamic = "force-dynamic";

const CreateOrderSchema = z.object({
  buyerName: z.string().trim().min(2, "Ingresá tu nombre completo.").max(120),
  buyerPhone: z
    .string()
    .trim()
    .min(6, "Ingresá un teléfono de contacto válido.")
    .max(40),
  shippingMethod: z.enum(["full_flex", "agencia_interior", "retiro_sucursal"]),
  shippingDepartment: z
    .string()
    .refine(
      (d) => (URUGUAY_DEPARTMENTS as readonly string[]).includes(d),
      "Departamento no válido."
    ),
  shippingAddress: z.string().trim().max(240).optional().default(""),
  shippingPostalCode: z.string().trim().max(20).optional().default(""),
  pickupPoint: z
    .object({
      placeId: z.string().trim().min(1).max(256),
      name: z.string().trim().min(1).max(200),
      address: z.string().trim().min(1).max(300),
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
      openNow: z.boolean().nullable().optional(),
    })
    .nullable()
    .optional(),
  paymentMethod: z.enum([
    "credito",
    "mercado_pago",
    "debito",
    "abitab_redpagos",
  ]),
  installments: z.number().int().min(1).max(12).default(1),
  couponCode: z.string().trim().max(30).optional().default(""),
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
    .min(1, "Tu carrito está vacío.")
    .max(30),
});

export async function GET(req: Request) {
  const authResult = await requireUser(req);
  if (!authResult.ok) {
    return NextResponse.json(
      { error: authResult.error },
      { status: authResult.status }
    );
  }
  try {
    const snap = await adminDb
      .collection("orders")
      .where("ownerId", "==", authResult.token.uid)
      .get();
    const orders = snap.docs
      .map((d) => d.data() as Order)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return NextResponse.json({ orders });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "No se pudieron cargar tus compras.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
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

  const parsed = CreateOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Datos inválidos." },
      { status: 400 }
    );
  }

  const input = parsed.data;
  if (input.shippingMethod === "retiro_sucursal" && !input.pickupPoint) {
    return NextResponse.json(
      { error: "Elegí un punto de retiro en el mapa para continuar." },
      { status: 400 }
    );
  }
  if (
    input.shippingMethod !== "retiro_sucursal" &&
    input.shippingAddress.trim().length < 5
  ) {
    return NextResponse.json(
      { error: "Ingresá una dirección de entrega válida en Uruguay." },
      { status: 400 }
    );
  }

  try {
    await ensureCatalogSeeded();

    const createdOrder = await adminDb.runTransaction(async (tx) => {
      const uniqueIds = [...new Set(input.items.map((i) => i.productId))];
      const productRefs = uniqueIds.map((id) =>
        adminDb.collection("products").doc(id)
      );
      const productSnaps = await tx.getAll(...productRefs);
      const productMap = new Map<string, Product>();

      for (const snap of productSnaps) {
        if (snap.exists) {
          productMap.set(snap.id, snap.data() as Product);
        }
      }

      const orderItems: OrderItemSnapshot[] = [];
      let subtotal = 0;

      for (const item of input.items) {
        const product = productMap.get(item.productId);
        if (!product || product.status !== "active") {
          throw new Error(`El producto ${item.productId} ya no está disponible.`);
        }
        if (product.price <= 0) {
          throw new Error(
            `La camiseta "${product.title}" es a consultar precio; escribinos por Instagram @goltex.uy.`
          );
        }
        const variantIdx = product.variants.findIndex(
          (v) => v.size === item.size
        );
        if (variantIdx === -1) {
          throw new Error(
            `El talle ${item.size} no existe para ${product.title}.`
          );
        }
        const variant = product.variants[variantIdx];
        if (variant.stock < item.quantity) {
          throw new Error(
            `Stock insuficiente en talle ${item.size} para ${product.title} (disponibles: ${variant.stock}).`
          );
        }

        const updatedVariants = product.variants.map((v, idx) =>
          idx === variantIdx ? { ...v, stock: v.stock - item.quantity } : v
        );
        product.variants = updatedVariants;
        product.soldCount += item.quantity;

        const customName = sanitizeCustomName(item.customName);
        const customNumber = sanitizeCustomNumber(item.customNumber);
        const unitPrice =
          product.price + (customName || customNumber ? PERSONALIZATION_FEE : 0);

        subtotal += unitPrice * item.quantity;
        orderItems.push({
          productId: product.id,
          slug: product.slug,
          title: product.title,
          category: product.category,
          image: product.images[0] || "",
          size: item.size,
          quantity: item.quantity,
          unitPrice,
          ...(customName ? { customName } : {}),
          ...(customNumber ? { customNumber } : {}),
        });
      }

      const couponRes = calculateCouponDiscount(input.couponCode, subtotal);
      if (input.couponCode.trim() && couponRes.error) {
        throw new Error(couponRes.error);
      }

      const subtotalAfterDiscount = Math.max(
        0,
        subtotal - couponRes.discountAmount
      );
      const shippingCost = computeShippingCostServer(
        input.shippingMethod,
        input.shippingDepartment,
        subtotalAfterDiscount
      );
      const total = subtotalAfterDiscount + shippingCost;
      const now = new Date().toISOString();
      const orderRef = adminDb.collection("orders").doc();
      const orderCode = `GX-${Math.floor(100000 + Math.random() * 900000)}`;

      for (const product of productMap.values()) {
        tx.update(adminDb.collection("products").doc(product.id), {
          variants: product.variants,
          soldCount: product.soldCount,
          updatedAt: now,
        });
      }

      const orderDoc: Order = {
        id: orderRef.id,
        orderCode,
        ownerId: authResult.token.uid,
        buyerEmail: authResult.token.email || "",
        buyerName: input.buyerName,
        buyerPhone: input.buyerPhone,
        items: orderItems,
        shippingMethod: input.shippingMethod,
        shippingDepartment: input.shippingDepartment,
        shippingAddress:
          input.shippingMethod === "retiro_sucursal"
            ? input.pickupPoint?.address || ""
            : input.shippingAddress,
        shippingPostalCode: input.shippingPostalCode,
        pickupPoint:
          input.shippingMethod === "retiro_sucursal"
            ? input.pickupPoint ?? null
            : null,
        paymentMethod: input.paymentMethod,
        installments:
          input.paymentMethod === "credito" ? input.installments : 1,
        couponCode: couponRes.appliedCode,
        subtotal,
        discountAmount: couponRes.discountAmount,
        shippingCost,
        total,
        status: "confirmada",
        trackingStage: 1,
        trackingEvents: [
          {
            stage: 1,
            title: "Compra confirmada",
            location: "Centro Logístico GOLTEX.uy · Montevideo",
            detail:
              "Recibimos tu pedido y reservamos el stock en nuestro Centro de Distribución GOLTEX.uy.",
            occurredAt: now,
          },
        ],
        createdAt: now,
        updatedAt: now,
      };

      tx.set(orderRef, orderDoc);
      tx.set(
        adminDb.collection("carts").doc(authResult.token.uid),
        {
          ownerId: authResult.token.uid,
          items: [],
          updatedAt: now,
        },
        { merge: true }
      );

      return orderDoc;
    });

    return NextResponse.json({ order: createdOrder }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "No se pudo procesar la compra.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

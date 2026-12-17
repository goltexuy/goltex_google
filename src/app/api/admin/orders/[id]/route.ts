import { NextResponse } from "next/server";
import { z } from "zod";
import { adminDb, requireAdmin } from "@/lib/firebase/admin";
import type { Order, OrderStatus } from "@/types/store";

export const dynamic = "force-dynamic";

const UpdateOrderSchema = z.object({
  trackingStage: z.number().int().min(1).max(5),
  location: z.string().trim().min(2).max(160),
  detail: z.string().trim().min(2).max(300),
});

const STAGE_TO_STATUS: Record<number, { status: OrderStatus; title: string }> = {
  1: { status: "confirmada", title: "Compra confirmada" },
  2: { status: "preparando", title: "Preparando en Centro GOLTEX.uy" },
  3: { status: "despachado", title: "Despachado en correo / agencia" },
  4: { status: "en_camino", title: "En camino a destino" },
  5: { status: "entregado", title: "Entregado" },
};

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

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Cuerpo JSON inválido." },
      { status: 400 }
    );
  }

  const parsed = UpdateOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Datos inválidos." },
      { status: 400 }
    );
  }

  const { id } = await context.params;
  const docRef = adminDb.collection("orders").doc(id);
  const snap = await docRef.get();
  if (!snap.exists) {
    return NextResponse.json(
      { error: "Pedido no encontrado." },
      { status: 404 }
    );
  }

  const order = snap.data() as Order;
  const meta = STAGE_TO_STATUS[parsed.data.trackingStage];
  const now = new Date().toISOString();

  const updated: Order = {
    ...order,
    status: meta.status,
    trackingStage: parsed.data.trackingStage,
    trackingEvents: [
      ...order.trackingEvents,
      {
        stage: parsed.data.trackingStage,
        title: meta.title,
        location: parsed.data.location,
        detail: parsed.data.detail,
        occurredAt: now,
      },
    ],
    updatedAt: now,
  };

  await docRef.set(updated);
  return NextResponse.json({ order: updated });
}

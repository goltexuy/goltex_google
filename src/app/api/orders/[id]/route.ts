import { NextResponse } from "next/server";
import { ADMIN_EMAIL, adminDb, requireUser } from "@/lib/firebase/admin";
import type { Order } from "@/types/store";

export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const authResult = await requireUser(req);
  if (!authResult.ok) {
    return NextResponse.json(
      { error: authResult.error },
      { status: authResult.status }
    );
  }

  try {
    const { id } = await context.params;
    const snap = await adminDb.collection("orders").doc(id).get();
    if (!snap.exists) {
      return NextResponse.json(
        { error: "Pedido no encontrado." },
        { status: 404 }
      );
    }

    const order = snap.data() as Order;
    const isAdmin =
      authResult.token.email?.toLowerCase() === ADMIN_EMAIL &&
      authResult.token.email_verified === true;
    if (order.ownerId !== authResult.token.uid && !isAdmin) {
      return NextResponse.json(
        { error: "No tenés permisos para ver este pedido." },
        { status: 403 }
      );
    }

    return NextResponse.json({ order });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Error al consultar el pedido.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

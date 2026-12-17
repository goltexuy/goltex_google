import { NextResponse } from "next/server";
import { adminDb, requireAdmin } from "@/lib/firebase/admin";
import type { Order } from "@/types/store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const authResult = await requireAdmin(req);
  if (!authResult.ok) {
    return NextResponse.json(
      { error: authResult.error },
      { status: authResult.status }
    );
  }
  try {
    const snap = await adminDb.collection("orders").get();
    const orders = snap.docs
      .map((d) => d.data() as Order)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return NextResponse.json({ orders });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Error al cargar los pedidos.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

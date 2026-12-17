import { NextResponse } from "next/server";
import {
  getProductServer,
  listQuestionsServer,
} from "@/lib/catalog/server-catalog";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const product = await getProductServer(id);
    if (!product || product.status !== "active") {
      return NextResponse.json(
        { error: "Producto no encontrado." },
        { status: 404 }
      );
    }
    const questions = await listQuestionsServer(product.id);
    return NextResponse.json({ product, questions });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Error al obtener el producto.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

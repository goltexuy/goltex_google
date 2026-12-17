import { NextResponse } from "next/server";
import { listProductsServer } from "@/lib/catalog/server-catalog";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category")?.trim();
    const q = searchParams.get("q")?.trim().toLowerCase();

    let products = await listProductsServer();
    if (category && category !== "todos") {
      products = products.filter((p) => p.category === category);
    }
    if (q) {
      products = products.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.subcategory.toLowerCase().includes(q) ||
          (p.team || "").toLowerCase().includes(q) ||
          (p.season || "").toLowerCase().includes(q)
      );
    }

    return NextResponse.json({ products });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Error al cargar el catálogo.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

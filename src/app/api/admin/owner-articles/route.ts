import { NextResponse } from "next/server";
import { z } from "zod";
import { adminDb, requireAdmin } from "@/lib/firebase/admin";
import { ensureCatalogSeeded, listProductsServer } from "@/lib/catalog/server-catalog";
import type { OwnerArticle } from "@/types/store";

export const dynamic = "force-dynamic";

function normalizeLabel(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isNameMatch(
  articleName: string,
  productTitle: string,
  productTeam: string
): boolean {
  const a = normalizeLabel(articleName);
  if (!a) return false;
  const t = normalizeLabel(productTitle);
  const tm = normalizeLabel(productTeam);
  return t === a || tm === a || t.includes(a) || a.includes(t);
}

const CreateArticleSchema = z.object({
  action: z.enum(["create", "import_from_store", "import-from-store"]).optional(),
  name: z.string().trim().max(140).optional(),
  price: z.number().int().min(0).max(500000).optional().default(0),
  costPrice: z.number().int().min(0).max(500000).optional().default(0),
  isActive: z.boolean().optional().default(true),
});

const BulkPatchSchema = z.object({
  ids: z.array(z.string().trim().min(1)).min(1).max(200),
  isActive: z.boolean(),
});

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
    const [articlesSnap, storeProducts] = await Promise.all([
      adminDb.collection("owner_articles").get(),
      listProductsServer({ includeArchived: true }),
    ]);

    const articles = articlesSnap.docs
      .map((d) => d.data() as OwnerArticle)
      .sort(
        (a, b) =>
          Number(b.isActive) - Number(a.isActive) ||
          b.createdAt.localeCompare(a.createdAt)
      );

    const enriched = articles.map((art) => {
      const matched = storeProducts.find((p) =>
        isNameMatch(art.name, p.title, p.team || "")
      );
      return {
        ...art,
        inStore: Boolean(matched),
        matchedProduct: matched
          ? {
              id: matched.id,
              title: matched.title,
              price: matched.price,
              slug: matched.slug,
              category: matched.category,
            }
          : null,
      };
    });

    const missingInOwnerList = storeProducts
      .filter(
        (p) => !articles.some((art) => isNameMatch(art.name, p.title, p.team || ""))
      )
      .map((p) => ({
        id: p.id,
        title: p.title,
        team: p.team || "GOLTEX.uy",
        price: p.price,
      }));

    return NextResponse.json({
      ok: true,
      articles: enriched,
      storeProductsCount: storeProducts.length,
      missingInOwnerList,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Error cargando artículos del dueño.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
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
    return NextResponse.json({ ok: false, message: "JSON inválido." }, { status: 400 });
  }

  const parsed = CreateArticleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: parsed.error.issues[0]?.message || "Datos inválidos." },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const now = new Date().toISOString();

  try {
    if (
      input.action === "import_from_store" ||
      input.action === "import-from-store"
    ) {
      await ensureCatalogSeeded();
      const [existingSnap, storeProducts] = await Promise.all([
        adminDb.collection("owner_articles").get(),
        listProductsServer({ includeArchived: true, includeCosts: true }),
      ]);
      const existingArticles = existingSnap.docs.map((d) => d.data() as OwnerArticle);
      const toInsert = storeProducts.filter(
        (p) =>
          !existingArticles.some((art) =>
            isNameMatch(art.name, p.title, p.team || "")
          )
      );

      if (toInsert.length > 0) {
        const batch = adminDb.batch();
        for (const p of toInsert) {
          const ref = adminDb.collection("owner_articles").doc();
          const row: OwnerArticle = {
            id: ref.id,
            name: p.title,
            price: Math.max(0, Math.round(p.price)),
            costPrice: Math.max(0, Math.round(p.costPrice ?? 0)),
            isActive: p.status === "active",
            createdAt: now,
            updatedAt: now,
          };
          batch.set(ref, row);
        }
        await batch.commit();
      }

      return NextResponse.json({
        ok: true,
        importedCount: toInsert.length,
        message:
          toInsert.length > 0
            ? `Se copiaron ${toInsert.length} camisetas desde la tienda.`
            : "Todas las camisetas de la tienda ya estaban en tu lista rápida.",
      });
    }

    const name = (input.name || "").trim();
    if (name.length < 2) {
      return NextResponse.json(
        { ok: false, message: "Escribí el nombre del artículo." },
        { status: 400 }
      );
    }

    const ref = adminDb.collection("owner_articles").doc();
    const article: OwnerArticle = {
      id: ref.id,
      name,
      price: input.price,
      costPrice: input.costPrice,
      isActive: input.isActive,
      createdAt: now,
      updatedAt: now,
    };
    await ref.set(article);
    return NextResponse.json({ ok: true, article }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "No pudimos guardar el artículo.";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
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
    return NextResponse.json({ ok: false, message: "JSON inválido." }, { status: 400 });
  }
  const parsed = BulkPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Seleccioná al menos un artículo." },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  const batch = adminDb.batch();
  for (const id of parsed.data.ids) {
    batch.update(adminDb.collection("owner_articles").doc(id), {
      isActive: parsed.data.isActive,
      updatedAt: now,
    });
  }
  await batch.commit();
  return NextResponse.json({
    ok: true,
    updatedCount: parsed.data.ids.length,
    message: `${parsed.data.ids.length} artículos marcados como ${
      parsed.data.isActive ? "Activos" : "Inactivos"
    }.`,
  });
}

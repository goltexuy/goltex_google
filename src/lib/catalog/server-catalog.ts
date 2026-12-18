import { adminDb } from "@/lib/firebase/admin";
import { SEED_PRODUCTS } from "@/lib/catalog/seed-data";
import type { Product, ProductQuestion } from "@/types/store";

const LEGACY_DEMO_PRODUCT_IDS = new Set([
  "camiseta-celeste-match-2026",
  "camiseta-entrenamiento-navy-pro",
  "camiseta-retro-montevideo-classic",
  "zapatillas-running-rambla-air",
  "botines-volt-precision-fg",
  "zapatillas-maraton-endurance",
  "campera-rompevientos-storm-uy",
  "conjunto-short-medias-compresion",
  "pelota-futbol-match-pro-n5",
  "mochila-deportiva-botinero-35l",
  "campera-outdoor-trekking-allweather",
  "mochila-outdoor-trail-expedition",
]);

const SEED_PRODUCT_IDS = new Set(SEED_PRODUCTS.map((p) => p.id));

let syncedOnce = false;
let syncPromise: Promise<void> | null = null;

async function runCatalogSync(): Promise<void> {
  const col = adminDb.collection("products");
  const snap = await col.get();

  const existingIds = new Set(snap.docs.map((d) => d.id));
  const legacyDocs = snap.docs.filter((d) =>
    LEGACY_DEMO_PRODUCT_IDS.has(d.id)
  );
  const seedDocsCount = snap.docs.filter((d) =>
    SEED_PRODUCT_IDS.has(d.id)
  ).length;

  const needsSeedMigration =
    snap.empty ||
    legacyDocs.length > 0 ||
    (snap.size < SEED_PRODUCTS.length && seedDocsCount === 0);

  if (!needsSeedMigration) {
    syncedOnce = true;
    return;
  }

  const batch = adminDb.batch();
  for (const oldDoc of legacyDocs) {
    batch.delete(oldDoc.ref);
  }
  for (const product of SEED_PRODUCTS) {
    if (!existingIds.has(product.id) || legacyDocs.length > 0) {
      batch.set(col.doc(product.id), product);
    }
  }
  await batch.commit();
  syncedOnce = true;
}

export async function ensureCatalogSeeded(): Promise<void> {
  if (syncedOnce) return;
  if (!syncPromise) {
    syncPromise = runCatalogSync().finally(() => {
      syncPromise = null;
    });
  }
  await syncPromise;
}

function sortProductsCatalog(items: Product[]): Product[] {
  return [...items].sort((a, b) => {
    const aStock = a.variants.some((v) => v.stock > 0) ? 1 : 0;
    const bStock = b.variants.some((v) => v.stock > 0) ? 1 : 0;
    if (bStock !== aStock) return bStock - aStock;

    const aPriced = a.price > 0 ? 1 : 0;
    const bPriced = b.price > 0 ? 1 : 0;
    if (bPriced !== aPriced) return bPriced - aPriced;

    const aFeat = a.featured ? 1 : 0;
    const bFeat = b.featured ? 1 : 0;
    if (bFeat !== aFeat) return bFeat - aFeat;

    const aFull = a.isFullShipping ? 1 : 0;
    const bFull = b.isFullShipping ? 1 : 0;
    if (bFull !== aFull) return bFull - aFull;

    return b.soldCount - a.soldCount;
  });
}

function stripInternalCost(product: Product): Product {
  const { costPrice: _internalCost, ...publicProduct } = product;
  return publicProduct;
}

export async function getProductCostsMapServer(): Promise<Map<string, number>> {
  const snap = await adminDb.collection("product_costs").get();
  const map = new Map<string, number>();
  for (const d of snap.docs) {
    const raw = d.data() as { costPrice?: unknown };
    map.set(d.id, Math.max(0, Math.round(Number(raw.costPrice) || 0)));
  }
  return map;
}

export async function listProductsServer(options?: {
  includeArchived?: boolean;
  includeCosts?: boolean;
}): Promise<Product[]> {
  await ensureCatalogSeeded();
  const [snap, costsMap] = await Promise.all([
    adminDb.collection("products").get(),
    options?.includeCosts
      ? getProductCostsMapServer()
      : Promise.resolve<Map<string, number> | null>(null),
  ]);
  const items = snap.docs
    .map((d) => stripInternalCost(d.data() as Product))
    .filter((p) => (options?.includeArchived ? true : p.status === "active"))
    .map((p) =>
      costsMap ? { ...p, costPrice: costsMap.get(p.id) ?? 0 } : p
    );
  return sortProductsCatalog(items);
}

export async function getProductServer(
  idOrSlug: string
): Promise<Product | null> {
  await ensureCatalogSeeded();
  const byId = await adminDb.collection("products").doc(idOrSlug).get();
  if (byId.exists) {
    return stripInternalCost(byId.data() as Product);
  }
  const bySlug = await adminDb
    .collection("products")
    .where("slug", "==", idOrSlug)
    .limit(1)
    .get();
  if (!bySlug.empty) {
    return stripInternalCost(bySlug.docs[0].data() as Product);
  }
  return null;
}

export async function listQuestionsServer(
  productId: string
): Promise<ProductQuestion[]> {
  const snap = await adminDb
    .collection("questions")
    .where("productId", "==", productId)
    .get();
  return snap.docs
    .map((d) => d.data() as ProductQuestion)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

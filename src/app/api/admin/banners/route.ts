import { NextResponse } from "next/server";
import { z } from "zod";
import { adminDb, requireAdmin } from "@/lib/firebase/admin";
import type { HeroBanner } from "@/types/store";

export const dynamic = "force-dynamic";

export const BannerSchema = z.object({
  kicker: z.string().trim().min(2).max(120).default("GOLTEX.uy · Colección Oficial"),
  headline: z.string().trim().min(3, "El titular es obligatorio.").max(140),
  subheadline: z.string().trim().max(280).default(""),
  ctaLabel: z.string().trim().min(1).max(60).default("Ver catálogo"),
  filterCategory: z.string().trim().max(40).default("todos"),
  targetUrl: z.string().trim().max(240).default(""),
  imageUrl: z
    .string()
    .trim()
    .min(1)
    .max(300)
    .refine(
      (val) => val.startsWith("/images/") || val.startsWith("/catalog/") || val.startsWith("https://"),
      "Usá una ruta /images/, /catalog/ o una URL HTTPS."
    )
    .default("/images/hero-jerseys-campaign.jpg"),
  accentColor: z.string().trim().max(20).default("#24B3F0"),
  sortOrder: z.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
  startsAt: z.string().nullable().optional().default(null),
  endsAt: z.string().nullable().optional().default(null),
});

export async function GET(req: Request) {
  const authResult = await requireAdmin(req);
  if (!authResult.ok) {
    return NextResponse.json(
      { ok: false, error: authResult.error },
      { status: authResult.status }
    );
  }
  const snap = await adminDb.collection("hero_banners").get();
  const banners = snap.docs
    .map((d) => d.data() as HeroBanner)
    .sort(
      (a, b) =>
        (a.sortOrder ?? 0) - (b.sortOrder ?? 0) ||
        b.createdAt.localeCompare(a.createdAt)
    );
  return NextResponse.json({ ok: true, banners });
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
      { ok: false, error: "Cuerpo JSON inválido." },
      { status: 400 }
    );
  }
  const parsed = BannerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Datos inválidos." },
      { status: 400 }
    );
  }
  const now = new Date().toISOString();
  const ref = adminDb.collection("hero_banners").doc();
  const banner: HeroBanner = {
    id: ref.id,
    ...parsed.data,
    createdAt: now,
    updatedAt: now,
  };
  await ref.set(banner);
  return NextResponse.json({ ok: true, banner }, { status: 201 });
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { adminDb, requireAdmin } from "@/lib/firebase/admin";
import { buildInstagramAnalyticsReport } from "@/lib/analytics/instagram-engine";
import type {
  InstagramAccountSnapshot,
  InstagramDailyRecord,
  InstagramPostRecord,
} from "@/types/store";

export const dynamic = "force-dynamic";

const PostPayloadSchema = z.object({
  kind: z.literal("post"),
  publishedAt: z.string().trim().min(4).max(40),
  tipoMedia: z.enum(["CAROUSEL", "IMAGE", "REEL", "VIDEO"]).default("CAROUSEL"),
  captionSummary: z.string().trim().min(2).max(240),
  alcance: z.number().int().min(0).max(50000000),
  vistas: z.number().int().min(0).max(50000000),
  visitasPerfil: z.number().int().min(0).max(50000000),
  guardados: z.number().int().min(0).max(50000000),
  interacciones: z.number().int().min(0).max(50000000),
  seguidoresNuevos: z.number().int().min(0).max(5000000).default(0),
});

const DailyPayloadSchema = z.object({
  kind: z.literal("daily"),
  dateLabel: z.string().trim().min(4).max(40),
  accountsReached: z.number().int().min(0).max(50000000),
  views: z.number().int().min(0).max(50000000),
  profileVisits: z.number().int().min(0).max(50000000),
  contentInteractions: z.number().int().min(0).max(50000000),
  follows: z.number().int().min(0).max(5000000),
  unfollows: z.number().int().min(0).max(5000000).default(0),
  activeFollowers: z.number().int().min(0).max(50000000),
});

const SnapshotPayloadSchema = z.object({
  kind: z.literal("snapshot"),
  periodLabel: z.string().trim().min(2).max(80),
  followers: z.number().int().min(0).max(50000000),
  reach: z.number().int().min(0).max(50000000),
  nonFollowerReach: z.number().int().min(0).max(50000000).default(0),
  views: z.number().int().min(0).max(50000000),
  profileVisits: z.number().int().min(0).max(50000000),
  interactions: z.number().int().min(0).max(50000000),
});

const CreateAnalyticsSchema = z.discriminatedUnion("kind", [
  PostPayloadSchema,
  DailyPayloadSchema,
  SnapshotPayloadSchema,
]);

export async function GET(req: Request) {
  const authResult = await requireAdmin(req);
  if (!authResult.ok) {
    return NextResponse.json(
      { ok: false, error: authResult.error },
      { status: authResult.status }
    );
  }

  const snap = await adminDb.collection("instagram_analytics").get();
  const posts: InstagramPostRecord[] = [];
  const daily: InstagramDailyRecord[] = [];
  let snapshot: InstagramAccountSnapshot | null = null;

  for (const doc of snap.docs) {
    if (doc.id === "account_snapshot") {
      snapshot = doc.data() as InstagramAccountSnapshot;
      continue;
    }
    const kind = doc.get("kind");
    if (kind === "post") {
      posts.push(doc.data() as InstagramPostRecord);
    } else if (kind === "daily") {
      daily.push(doc.data() as InstagramDailyRecord);
    }
  }

  posts.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  daily.sort((a, b) => b.dateLabel.localeCompare(a.dateLabel));
  const report = buildInstagramAnalyticsReport(posts, daily, snapshot);

  return NextResponse.json({
    ok: true,
    posts,
    daily,
    snapshot,
    report,
  });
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
    return NextResponse.json({ ok: false, error: "JSON inválido." }, { status: 400 });
  }

  const parsed = CreateAnalyticsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || "Datos inválidos." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const now = new Date().toISOString();

  if (data.kind === "snapshot") {
    const snapDoc: InstagramAccountSnapshot & { kind: "snapshot" } = {
      kind: "snapshot",
      periodLabel: data.periodLabel,
      followers: data.followers,
      reach: data.reach,
      nonFollowerReach: data.nonFollowerReach,
      views: data.views,
      profileVisits: data.profileVisits,
      interactions: data.interactions,
      updatedAt: now,
    };
    await adminDb
      .collection("instagram_analytics")
      .doc("account_snapshot")
      .set(snapDoc);
    return NextResponse.json({ ok: true, snapshot: snapDoc }, { status: 201 });
  }

  if (data.kind === "post") {
    const ref = adminDb.collection("instagram_analytics").doc();
    const record: InstagramPostRecord & { kind: "post"; createdAt: string } = {
      kind: "post",
      id: ref.id,
      publishedAt: data.publishedAt,
      tipoMedia: data.tipoMedia,
      captionSummary: data.captionSummary,
      alcance: data.alcance,
      vistas: data.vistas,
      visitasPerfil: data.visitasPerfil,
      guardados: data.guardados,
      interacciones: data.interacciones,
      seguidoresNuevos: data.seguidoresNuevos,
      createdAt: now,
    };
    await ref.set(record);
    return NextResponse.json({ ok: true, record }, { status: 201 });
  }

  const ref = adminDb.collection("instagram_analytics").doc();
  const record: InstagramDailyRecord & { kind: "daily"; createdAt: string } = {
    kind: "daily",
    id: ref.id,
    dateLabel: data.dateLabel,
    accountsReached: data.accountsReached,
    views: data.views,
    profileVisits: data.profileVisits,
    contentInteractions: data.contentInteractions,
    follows: data.follows,
    unfollows: data.unfollows,
    activeFollowers: data.activeFollowers,
    createdAt: now,
  };
  await ref.set(record);
  return NextResponse.json({ ok: true, record }, { status: 201 });
}

export async function DELETE(req: Request) {
  const authResult = await requireAdmin(req);
  if (!authResult.ok) {
    return NextResponse.json(
      { ok: false, error: authResult.error },
      { status: authResult.status }
    );
  }
  const url = new URL(req.url);
  const id = url.searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json({ ok: false, error: "Falta id." }, { status: 400 });
  }
  await adminDb.collection("instagram_analytics").doc(id).delete();
  return NextResponse.json({ ok: true });
}

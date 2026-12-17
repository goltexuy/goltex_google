import { NextResponse } from "next/server";
import { adminDb, requireAdmin } from "@/lib/firebase/admin";
import type { ProductQuestion } from "@/types/store";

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
    const snap = await adminDb.collection("questions").get();
    const questions = snap.docs
      .map((d) => d.data() as ProductQuestion)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return NextResponse.json({ questions });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Error al cargar preguntas.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

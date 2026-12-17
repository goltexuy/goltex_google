import { NextResponse } from "next/server";
import { z } from "zod";
import { adminDb, requireAdmin } from "@/lib/firebase/admin";
import type { ProductQuestion } from "@/types/store";

export const dynamic = "force-dynamic";

const AnswerSchema = z.object({
  answer: z
    .string()
    .trim()
    .min(2, "Escribí una respuesta válida.")
    .max(1000),
});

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

  const parsed = AnswerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Respuesta inválida." },
      { status: 400 }
    );
  }

  const { id } = await context.params;
  const docRef = adminDb.collection("questions").doc(id);
  const snap = await docRef.get();
  if (!snap.exists) {
    return NextResponse.json(
      { error: "Pregunta no encontrada." },
      { status: 404 }
    );
  }

  const prev = snap.data() as ProductQuestion;
  const updated: ProductQuestion = {
    ...prev,
    answer: parsed.data.answer,
    answeredAt: new Date().toISOString(),
  };

  await docRef.set(updated);
  return NextResponse.json({ question: updated });
}

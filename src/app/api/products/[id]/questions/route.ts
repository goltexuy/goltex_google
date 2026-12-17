import { NextResponse } from "next/server";
import { z } from "zod";
import { adminDb, requireUser } from "@/lib/firebase/admin";
import { getProductServer } from "@/lib/catalog/server-catalog";
import type { ProductQuestion } from "@/types/store";

export const dynamic = "force-dynamic";

const CreateQuestionSchema = z.object({
  question: z
    .string()
    .trim()
    .min(5, "Escribí una pregunta de al menos 5 caracteres.")
    .max(500, "La pregunta no puede superar los 500 caracteres."),
});

export async function POST(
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

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Cuerpo JSON inválido." },
      { status: 400 }
    );
  }

  const parsed = CreateQuestionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Pregunta inválida." },
      { status: 400 }
    );
  }

  try {
    const { id } = await context.params;
    const product = await getProductServer(id);
    if (!product || product.status !== "active") {
      return NextResponse.json(
        { error: "Producto no encontrado o inactivo." },
        { status: 404 }
      );
    }

    const ref = adminDb.collection("questions").doc();
    const rawName =
      typeof authResult.token.name === "string" && authResult.token.name.trim()
        ? authResult.token.name.trim()
        : "Comprador verificado";

    const payload: ProductQuestion = {
      id: ref.id,
      productId: product.id,
      productTitle: product.title.slice(0, 160),
      ownerId: authResult.token.uid,
      authorName: rawName.slice(0, 80),
      question: parsed.data.question,
      answer: "",
      answeredAt: "",
      isPublic: true,
      createdAt: new Date().toISOString(),
    };

    await ref.set(payload);
    return NextResponse.json({ question: payload }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "No se pudo publicar la pregunta.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

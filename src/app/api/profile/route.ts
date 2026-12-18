import { NextResponse } from "next/server";
import { z } from "zod";
import { adminDb, requireUser } from "@/lib/firebase/admin";
import { URUGUAY_DEPARTMENTS } from "@/lib/uruguay/shipping";
import type { UserProfile } from "@/types/store";

export const dynamic = "force-dynamic";

const ProfileSchema = z.object({
  name: z.string().trim().min(2, "Ingresá tu nombre completo.").max(120),
  phone: z.string().trim().max(40).default(""),
  documentId: z.string().trim().max(30).default(""),
  department: z
    .string()
    .refine(
      (d) => (URUGUAY_DEPARTMENTS as readonly string[]).includes(d),
      "Departamento no válido."
    )
    .default("Montevideo"),
  locality: z.string().trim().max(100).default(""),
  streetAddress: z.string().trim().max(200).default(""),
  postalCode: z.string().trim().max(20).default(""),
});

export async function GET(req: Request) {
  const authResult = await requireUser(req);
  if (!authResult.ok) {
    return NextResponse.json(
      { error: authResult.error },
      { status: authResult.status }
    );
  }

  try {
    const uid = authResult.token.uid;
    const snap = await adminDb.collection("profiles").doc(uid).get();
    if (!snap.exists) {
      const emptyProfile: UserProfile = {
        ownerId: uid,
        email: authResult.token.email || "",
        name: authResult.token.name || "",
        phone: "",
        documentId: "",
        department: "Montevideo",
        locality: "",
        streetAddress: "",
        postalCode: "",
        updatedAt: new Date().toISOString(),
      };
      return NextResponse.json({ profile: emptyProfile });
    }
    return NextResponse.json({ profile: snap.data() as UserProfile });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "No se pudo cargar tu perfil.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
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

  const parsed = ProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Datos inválidos." },
      { status: 400 }
    );
  }

  try {
    const uid = authResult.token.uid;
    const profile: UserProfile = {
      ownerId: uid,
      email: authResult.token.email || "",
      name: parsed.data.name,
      phone: parsed.data.phone,
      documentId: parsed.data.documentId,
      department: parsed.data.department,
      locality: parsed.data.locality,
      streetAddress: parsed.data.streetAddress,
      postalCode: parsed.data.postalCode,
      updatedAt: new Date().toISOString(),
    };
    await adminDb.collection("profiles").doc(uid).set(profile);
    return NextResponse.json({ profile });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "No se pudo guardar tu perfil.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

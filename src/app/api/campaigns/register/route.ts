import { NextResponse } from "next/server";
import { z } from "zod";
import { adminDb } from "@/lib/firebase/admin";
import { URUGUAY_DEPARTMENTS } from "@/lib/uruguay/shipping";
import type { CampaignRegistration, SiteCampaign } from "@/types/store";

export const dynamic = "force-dynamic";

const RegisterCampaignSchema = z.object({
  campaignId: z.string().trim().min(1, "Campaña inválida.").max(120),
  name: z.string().trim().min(2, "Ingresá tu nombre completo.").max(120),
  email: z.string().trim().email("Ingresá un email válido.").max(160),
  phone: z.string().trim().max(40).optional().default(""),
  instagram: z.string().trim().max(80).optional().default(""),
  department: z
    .string()
    .refine(
      (d) => (URUGUAY_DEPARTMENTS as readonly string[]).includes(d),
      "Departamento no válido."
    )
    .default("Montevideo"),
  notes: z.string().trim().max(300).optional().default(""),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Cuerpo JSON inválido." },
      { status: 400 }
    );
  }

  const parsed = RegisterCampaignSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: parsed.error.issues[0]?.message || "Datos inválidos.",
      },
      { status: 400 }
    );
  }

  const input = parsed.data;
  try {
    const campSnap = await adminDb
      .collection("site_campaigns")
      .doc(input.campaignId)
      .get();

    if (!campSnap.exists) {
      return NextResponse.json(
        { ok: false, message: "La campaña o sorteo no existe." },
        { status: 404 }
      );
    }

    const campaign = campSnap.data() as SiteCampaign;
    if (!campaign.isActive || !campaign.allowRegistration) {
      return NextResponse.json(
        {
          ok: false,
          message: "Las inscripciones para esta campaña no están abiertas.",
        },
        { status: 400 }
      );
    }

    if (campaign.requirePhone && input.phone.trim().length < 6) {
      return NextResponse.json(
        {
          ok: false,
          message: "Ingresá tu celular de contacto para participar.",
        },
        { status: 400 }
      );
    }

    if (campaign.requireInstagram && input.instagram.trim().length < 2) {
      return NextResponse.json(
        {
          ok: false,
          message: "Ingresá tu usuario de Instagram (ej: @tuusuario).",
        },
        { status: 400 }
      );
    }

    const normalizedEmail = input.email.toLowerCase();
    const safeEmailKey = normalizedEmail.replace(/[^a-z0-9._-]/g, "_");
    const docId = `${campaign.id}__${safeEmailKey}`;
    const docRef = adminDb.collection("campaign_registrations").doc(docId);

    const existing = await docRef.get();
    if (existing.exists) {
      return NextResponse.json({
        ok: true,
        alreadyRegistered: true,
        message: "Ya estabas inscripto/a con este email. ¡Mucha suerte!",
      });
    }

    const reg: CampaignRegistration = {
      id: docId,
      campaignId: campaign.id,
      name: input.name,
      email: normalizedEmail,
      phone: input.phone,
      instagram: input.instagram.replace(/^@?/, (m) =>
        input.instagram.trim() ? "@" : m
      ),
      department: input.department,
      notes: input.notes,
      isWinner: false,
      createdAt: new Date().toISOString(),
    };

    await docRef.set(reg);
    return NextResponse.json(
      {
        ok: true,
        message: "¡Registro confirmado! Ya estás participando en GOLTEX.uy.",
      },
      { status: 201 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "No pudimos completar tu registro.";
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}

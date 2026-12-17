import { NextResponse } from "next/server";
import { z } from "zod";
import type { PickupPoint } from "@/types/store";

export const dynamic = "force-dynamic";

const PickupQuerySchema = z.object({
  department: z.string().trim().min(2).max(60).default("Montevideo"),
  zone: z.string().trim().max(120).optional().default(""),
});

interface PlacesSearchResponse {
  places?: Array<{
    id?: string;
    displayName?: { text?: string };
    formattedAddress?: string;
    location?: { latitude?: number; longitude?: number };
    regularOpeningHours?: { openNow?: boolean };
  }>;
  error?: { message?: string };
}

export async function POST(req: Request) {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Falta configurar GOOGLE_MAPS_API_KEY en el servidor." },
      { status: 500 }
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

  const parsed = PickupQuerySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Ingresá un departamento o barrio válido." },
      { status: 400 }
    );
  }

  const { department, zone } = parsed.data;
  const textQuery = zone
    ? `Abitab o agencia DAC cerca de ${zone}, ${department}, Uruguay`
    : `Abitab o agencia DAC en ${department}, Uruguay`;

  try {
    const resp = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask":
          "places.id,places.displayName,places.formattedAddress,places.location,places.regularOpeningHours.openNow",
      },
      body: JSON.stringify({
        textQuery,
        regionCode: "UY",
        languageCode: "es",
        pageSize: 8,
      }),
    });

    const data = (await resp.json().catch(() => ({}))) as PlacesSearchResponse;

    if (!resp.ok) {
      return NextResponse.json(
        {
          error:
            data?.error?.message ||
            `No se pudieron obtener puntos de retiro (HTTP ${resp.status}).`,
        },
        { status: resp.status }
      );
    }

    const pickupPoints: PickupPoint[] = (data.places ?? []).flatMap((p) => {
      const lat = p.location?.latitude;
      const lng = p.location?.longitude;
      if (
        !p.id ||
        typeof lat !== "number" ||
        typeof lng !== "number" ||
        !Number.isFinite(lat) ||
        !Number.isFinite(lng)
      ) {
        return [];
      }
      return [
        {
          placeId: p.id,
          name: p.displayName?.text || "Punto de retiro autorizado",
          address: p.formattedAddress || `${department}, Uruguay`,
          lat,
          lng,
          openNow:
            typeof p.regularOpeningHours?.openNow === "boolean"
              ? p.regularOpeningHours.openNow
              : null,
        },
      ];
    });

    return NextResponse.json({ pickupPoints });
  } catch {
    return NextResponse.json(
      { error: "No pudimos conectarnos con el servicio de ubicaciones." },
      { status: 502 }
    );
  }
}

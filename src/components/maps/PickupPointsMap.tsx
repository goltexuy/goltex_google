"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map,
  Pin,
  useMap,
} from "@vis.gl/react-google-maps";
import { AlertCircle, CheckCircle2, MapPin, Search } from "lucide-react";
import type { PickupPoint } from "@/types/store";
import { URUGUAY_DEPARTMENTS } from "@/lib/uruguay/shipping";

const DEPARTMENT_CENTERS: Record<string, { lat: number; lng: number }> = {
  Montevideo: { lat: -34.9011, lng: -56.1645 },
  Canelones: { lat: -34.5228, lng: -56.2778 },
  Maldonado: { lat: -34.9089, lng: -54.95 },
  Colonia: { lat: -34.4626, lng: -57.8397 },
  Salto: { lat: -31.3833, lng: -57.9667 },
  Paysandú: { lat: -32.3214, lng: -58.0756 },
  Rivera: { lat: -30.9053, lng: -55.5508 },
  Tacuarembó: { lat: -31.7169, lng: -55.9811 },
  Rocha: { lat: -34.4833, lng: -54.3333 },
  "San José": { lat: -34.3375, lng: -56.7136 },
  Soriano: { lat: -33.2524, lng: -58.0305 },
  Lavalleja: { lat: -34.3759, lng: -55.2377 },
  "Cerro Largo": { lat: -32.3667, lng: -54.1667 },
  Artigas: { lat: -30.4, lng: -56.4667 },
  Durazno: { lat: -33.3806, lng: -56.5236 },
  Florida: { lat: -34.0956, lng: -56.2142 },
  Flores: { lat: -33.5165, lng: -56.8996 },
  "Río Negro": { lat: -33.1324, lng: -58.2956 },
  "Treinta y Tres": { lat: -33.2333, lng: -54.3833 },
};

function MapCameraController({
  center,
}: {
  center: { lat: number; lng: number };
}) {
  const map = useMap();

  useEffect(() => {
    if (!map) return;
    map.panTo(center);
  }, [map, center.lat, center.lng]);

  return null;
}

interface PickupPointsMapProps {
  department: string;
  selectedPoint: PickupPoint | null;
  onSelectPoint: (point: PickupPoint) => void;
}

export function PickupPointsMap({
  department,
  selectedPoint,
  onSelectPoint,
}: PickupPointsMapProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";
  const mapId = process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID || "DEMO_MAP_ID";

  const [activeDept, setActiveDept] = useState(department);
  const [zoneQuery, setZoneQuery] = useState("");
  const [points, setPoints] = useState<PickupPoint[]>([]);
  const [activeMarker, setActiveMarker] = useState<PickupPoint | null>(null);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const lastPayloadRef = useRef<string>("");
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setActiveDept(department);
  }, [department]);

  useEffect(() => {
    const win = window as unknown as { gm_authFailure?: () => void };
    const previous = win.gm_authFailure;
    win.gm_authFailure = () => {
      setAuthError(
        "No pudimos autenticar el mapa interactivo en este dominio (gm_authFailure). Verificá las restricciones de clave de Google Maps."
      );
    };
    return () => {
      if (previous) {
        win.gm_authFailure = previous;
      } else {
        delete win.gm_authFailure;
      }
    };
  }, []);

  const searchPickupPoints = useCallback(async (dept: string, zone: string, force = false) => {
    const payloadKey = `${dept}::${zone.trim().toLowerCase()}`;
    if (!force && lastPayloadRef.current === payloadKey) return;

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setLoading(true);
    setApiError(null);
    try {
      const res = await fetch("/api/maps/pickup-points", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ department: dept, zone: zone.trim() }),
        signal: controller.signal,
      });
      const data = (await res.json().catch(() => null)) as {
        pickupPoints?: PickupPoint[];
        error?: string;
      } | null;

      if (controller.signal.aborted) return;

      if (!res.ok) {
        lastPayloadRef.current = payloadKey;
        setApiError(
          data?.error ||
            `No pudimos consultar puntos de retiro (HTTP ${res.status}).`
        );
        return;
      }

      lastPayloadRef.current = payloadKey;
      const found = data?.pickupPoints ?? [];
      setPoints(found);
      setActiveMarker(found.length > 0 ? found[0] : null);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setApiError(
        "No pudimos conectarnos para buscar puntos de retiro en Uruguay."
      );
    } finally {
      if (abortControllerRef.current === controller) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void searchPickupPoints(activeDept, zoneQuery);
    }, 320);
    return () => clearTimeout(timer);
  }, [activeDept, zoneQuery, searchPickupPoints]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const targetCenter = useMemo(() => {
    if (activeMarker) {
      return { lat: activeMarker.lat, lng: activeMarker.lng };
    }
    if (points[0]) {
      return { lat: points[0].lat, lng: points[0].lng };
    }
    return DEPARTMENT_CENTERS[activeDept] ?? DEPARTMENT_CENTERS.Montevideo;
  }, [activeMarker, points, activeDept]);

  return (
    <div className="space-y-3 rounded-2xl border border-black/[0.07] bg-[#F8FAFC] p-3.5 sm:p-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <select
          value={activeDept}
          onChange={(e) => {
            lastPayloadRef.current = "";
            setActiveDept(e.target.value);
          }}
          className="h-10 rounded-xl border border-neutral-300 bg-white px-3 text-sm font-medium text-[#0B0D11] outline-none transition focus:border-[#0077C2]"
          aria-label="Departamento para puntos de retiro"
        >
          {URUGUAY_DEPARTMENTS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <div className="flex flex-1 gap-2">
          <input
            type="text"
            value={zoneQuery}
            onChange={(e) => setZoneQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                void searchPickupPoints(activeDept, zoneQuery, true);
              }
            }}
            placeholder="Barrio o zona (ej. Pocitos, Centro, Tres Cruces)..."
            className="h-10 flex-1 rounded-xl border border-neutral-300 bg-white px-3.5 text-sm text-[#0B0D11] outline-none transition focus:border-[#0077C2]"
          />
          <button
            type="button"
            onClick={() => void searchPickupPoints(activeDept, zoneQuery, true)}
            className="press inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#0B0D11] px-4 text-sm font-semibold text-white transition hover:bg-neutral-800"
          >
            <Search className="size-4 text-[#24B3F0]" />
            <span>Buscar</span>
          </button>
        </div>
      </div>

      {(!apiKey || authError || apiError) && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-600" />
          <div>
            <p className="font-semibold">Aviso de Google Maps</p>
            <p className="mt-0.5">
              {authError ||
                apiError ||
                "Falta configurar NEXT_PUBLIC_GOOGLE_MAPS_API_KEY para mostrar el mapa."}
            </p>
          </div>
        </div>
      )}

      {apiKey && !authError && (
        <APIProvider apiKey={apiKey} language="es" region="UY">
          <div className="h-[340px] w-full overflow-hidden rounded-xl border border-black/[0.08] bg-white">
            <Map
              defaultCenter={
                DEPARTMENT_CENTERS[department] ?? DEPARTMENT_CENTERS.Montevideo
              }
              defaultZoom={13}
              mapId={mapId}
              internalUsageAttributionIds={["gmp_git_agentskills_v1"]}
              gestureHandling="greedy"
              style={{ width: "100%", height: "100%" }}
            >
              <MapCameraController center={targetCenter} />
              {points.map((pt) => {
                const isSelected = selectedPoint?.placeId === pt.placeId;
                return (
                  <AdvancedMarker
                    key={pt.placeId}
                    position={{ lat: pt.lat, lng: pt.lng }}
                    title={pt.name}
                    onClick={() => setActiveMarker(pt)}
                  >
                    <Pin
                      background={isSelected ? "#0B0D11" : "#008CD6"}
                      glyphColor={isSelected ? "#24B3F0" : "#FFFFFF"}
                      borderColor={isSelected ? "#24B3F0" : "#0064A6"}
                    />
                  </AdvancedMarker>
                );
              })}

              {activeMarker && (
                <InfoWindow
                  position={{ lat: activeMarker.lat, lng: activeMarker.lng }}
                  onCloseClick={() => setActiveMarker(null)}
                >
                  <div className="max-w-[225px] p-1 text-[#0B0D11]">
                    <p className="text-sm font-bold">{activeMarker.name}</p>
                    <p className="mt-0.5 text-xs text-neutral-600">
                      {activeMarker.address}
                    </p>
                    {activeMarker.openNow !== null &&
                      activeMarker.openNow !== undefined && (
                        <p
                          className={`mt-1 text-xs font-semibold ${
                            activeMarker.openNow
                              ? "text-[#0E9F6E]"
                              : "text-amber-700"
                          }`}
                        >
                          {activeMarker.openNow ? "Abierto ahora" : "Cerrado ahora"}
                        </p>
                      )}
                    <button
                      type="button"
                      onClick={() => onSelectPoint(activeMarker)}
                      className="mt-2 w-full rounded-lg bg-[#0B0D11] px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-neutral-800"
                    >
                      Elegir este punto
                    </button>
                  </div>
                </InfoWindow>
              )}
            </Map>
          </div>
        </APIProvider>
      )}

      {loading && (
        <p className="text-xs font-medium text-neutral-600">
          Buscando sucursales reales en {activeDept}...
        </p>
      )}

      {!loading && points.length === 0 && !apiError && !authError && (
        <p className="text-xs text-neutral-500">
          No encontramos puntos de retiro con esa búsqueda en {activeDept}. Probá otro barrio o localidad.
        </p>
      )}

      {!loading && points.length > 0 && (
        <div className="grid max-h-[210px] gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
          {points.map((pt) => {
            const isSelected = selectedPoint?.placeId === pt.placeId;
            return (
              <button
                key={pt.placeId}
                type="button"
                onClick={() => {
                  setActiveMarker(pt);
                  onSelectPoint(pt);
                }}
                className={`flex items-start gap-2.5 rounded-xl border p-2.5 text-left transition ${
                  isSelected
                    ? "border-[#0B0D11] bg-[#0B0D11] text-white shadow-sm"
                    : "border-black/[0.08] bg-white text-[#0B0D11] hover:border-[#0077C2]"
                }`}
              >
                {isSelected ? (
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#24B3F0]" />
                ) : (
                  <MapPin className="mt-0.5 size-4 shrink-0 text-[#0077C2]" />
                )}
                <div className="min-w-0 flex-1">
                  <p
                    className={`truncate text-xs font-semibold ${
                      isSelected ? "text-white" : "text-[#0B0D11]"
                    }`}
                  >
                    {pt.name}
                  </p>
                  <p
                    className={`line-clamp-2 text-[11px] ${
                      isSelected ? "text-neutral-300" : "text-neutral-600"
                    }`}
                  >
                    {pt.address}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

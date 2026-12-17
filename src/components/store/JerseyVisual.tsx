"use client";

import React, { useState } from "react";
import type { JerseyVisualSpec } from "@/types/store";

function sanitizeHexColor(val: string | undefined, fallback: string): string {
  if (!val) return fallback;
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(val.trim())
    ? val.trim()
    : fallback;
}

export interface JerseyVisualTarget {
  id: string;
  title: string;
  team?: string;
  images?: string[];
  visualSpec?: JerseyVisualSpec;
}

interface JerseyVisualProps {
  product: JerseyVisualTarget;
  imageUrl?: string;
  className?: string;
  imgClassName?: string;
  customName?: string;
  customNumber?: string;
  showBackPreview?: boolean;
  priority?: boolean;
}

export function JerseyVisual({
  product,
  imageUrl,
  className = "",
  imgClassName = "p-4",
  customName,
  customNumber,
  showBackPreview = false,
  priority = false,
}: JerseyVisualProps) {
  const resolvedUrl = (imageUrl ?? product.images?.[0] ?? "").trim();
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const hasPhoto = Boolean(resolvedUrl) && failedUrl !== resolvedUrl && !showBackPreview;

  if (hasPhoto) {
    return (
      <div
        className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-[#F3F5F8] ${className}`}
      >
        <img
          src={resolvedUrl}
          alt={product.title}
          loading={priority ? "eager" : "lazy"}
          onError={() => setFailedUrl(resolvedUrl)}
          className={`h-full w-full object-contain transition duration-500 ease-out group-hover:scale-[1.04] ${imgClassName}`}
        />
      </div>
    );
  }

  const spec = product.visualSpec;
  const primaryColor = sanitizeHexColor(spec?.primaryColor, "#0284C7");
  const secondaryColor = sanitizeHexColor(spec?.secondaryColor, "#FFFFFF");
  const accentColor = sanitizeHexColor(spec?.accentColor, "#24B3F0");
  const pattern = spec?.pattern || "solid";
  const crestLabel = (spec?.crestLabel || product.team || "GOL")
    .replace(/[^A-Za-z0-9]/g, "")
    .slice(0, 4)
    .toUpperCase();
  const stars = spec?.stars ?? 0;

  const upperPrimary = primaryColor.toUpperCase();
  const isLightPrimary =
    upperPrimary === "#FFFFFF" ||
    upperPrimary === "#F8FAFC" ||
    upperPrimary === "#FAFAFA";
  const backTextColor = isLightPrimary ? "#0B0D11" : "#FFFFFF";
  const clipId = `goltex-jersey-${product.id.replace(/[^a-zA-Z0-9_-]/g, "")}-${
    showBackPreview ? "back" : "front"
  }`;

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-[#F3F5F8] p-4 ${className}`}
      role="img"
      aria-label={product.title}
    >
      <svg
        viewBox="0 0 320 260"
        className="h-full w-full max-w-[260px] drop-shadow-[0_12px_18px_rgba(11,13,17,0.12)] transition duration-500 ease-out group-hover:scale-[1.04]"
      >
        <defs>
          <clipPath id={clipId}>
            <path d="M108 26 L132 22 C143 36 177 36 188 22 L212 26 L282 76 L254 126 L224 108 L224 238 L96 238 L96 108 L66 126 L38 76 Z" />
          </clipPath>
          <linearGradient id={`sheen-${clipId}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.18" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.14" />
          </linearGradient>
        </defs>

        <g clipPath={`url(#${clipId})`}>
          <rect x="30" y="18" width="260" height="228" fill={primaryColor} />

          {pattern === "vertical-stripes" && (
            <g>
              <rect x="96" y="18" width="18" height="228" fill={secondaryColor} />
              <rect x="132" y="18" width="18" height="228" fill={secondaryColor} />
              <rect x="168" y="18" width="18" height="228" fill={secondaryColor} />
              <rect x="204" y="18" width="18" height="228" fill={secondaryColor} />
            </g>
          )}

          {pattern === "hoops" && (
            <g>
              <rect x="30" y="62" width="260" height="24" fill={secondaryColor} />
              <rect x="30" y="110" width="260" height="24" fill={secondaryColor} />
              <rect x="30" y="158" width="260" height="24" fill={secondaryColor} />
              <rect x="30" y="206" width="260" height="24" fill={secondaryColor} />
            </g>
          )}

          {pattern === "sash" && (
            <polygon points="90,20 135,20 240,242 195,242" fill={secondaryColor} />
          )}

          <path
            d="M108 26 L52 66"
            stroke={accentColor}
            strokeWidth="4"
            strokeOpacity="0.85"
          />
          <path
            d="M212 26 L268 66"
            stroke={accentColor}
            strokeWidth="4"
            strokeOpacity="0.85"
          />

          <path d="M40 74 L68 124" stroke={secondaryColor} strokeWidth="9" />
          <path d="M45 72 L73 122" stroke={accentColor} strokeWidth="3" />
          <path d="M280 74 L252 124" stroke={secondaryColor} strokeWidth="9" />
          <path d="M275 72 L247 122" stroke={accentColor} strokeWidth="3" />

          <rect x="30" y="18" width="260" height="228" fill={`url(#sheen-${clipId})`} />
        </g>

        <path
          d="M108 26 L132 22 C143 36 177 36 188 22 L212 26 L282 76 L254 126 L224 108 L224 238 L96 238 L96 108 L66 126 L38 76 Z"
          fill="none"
          stroke="rgba(11,13,17,0.14)"
          strokeWidth="1.5"
        />

        <path
          d="M130 22 C143 44 177 44 190 22"
          fill="none"
          stroke={secondaryColor}
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          d="M133 23 C145 40 175 40 187 23"
          fill="none"
          stroke={accentColor}
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {showBackPreview ? (
          <g textAnchor="middle">
            <text
              x="160"
              y="92"
              fill={backTextColor}
              fontSize="16"
              fontWeight="700"
              letterSpacing="2"
              fontFamily="var(--font-display), sans-serif"
            >
              {(customName || product.team?.split(" ")[0] || "GOLTEX")
                .slice(0, 12)
                .toUpperCase()}
            </text>
            <text
              x="160"
              y="174"
              fill={backTextColor}
              fontSize="74"
              fontWeight="700"
              fontFamily="var(--font-display), sans-serif"
            >
              {customNumber || "10"}
            </text>
          </g>
        ) : (
          <g>
            <g transform="translate(182, 74)">
              {stars > 0 && (
                <text
                  x="13"
                  y="-4"
                  textAnchor="middle"
                  fill={accentColor}
                  fontSize="8"
                  letterSpacing="1"
                >
                  {"★".repeat(Math.min(stars, 5))}
                </text>
              )}
              <path
                d="M13 0 L25 4 L23 19 C22 25 17 29 13 31 C9 29 4 25 3 19 L1 4 Z"
                fill={secondaryColor}
                stroke={accentColor}
                strokeWidth="1.8"
              />
              <text
                x="13"
                y="18"
                textAnchor="middle"
                fill="#0B0D11"
                fontSize="6.5"
                fontWeight="800"
                fontFamily="var(--font-sans), sans-serif"
              >
                {crestLabel}
              </text>
            </g>
            <rect x="116" y="84" width="16" height="3" rx="1.5" fill={accentColor} />
            <rect
              x="116"
              y="89"
              width="11"
              height="2.5"
              rx="1.2"
              fill={secondaryColor}
              opacity="0.85"
            />
          </g>
        )}
      </svg>
    </div>
  );
}

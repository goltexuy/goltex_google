"use client";

import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface DualBarDatum {
  label: string;
  primary: number;
  secondary: number;
  primaryLabel?: string;
  secondaryLabel?: string;
}

export function DualBarSvgChart({
  title,
  description,
  data,
  primaryLegend,
  secondaryLegend,
  primaryColor = "#0077C2",
  secondaryColor = "#0E9F6E",
  formatValue,
}: {
  title: string;
  description: string;
  data: DualBarDatum[];
  primaryLegend: string;
  secondaryLegend: string;
  primaryColor?: string;
  secondaryColor?: string;
  formatValue: (val: number) => string;
}) {
  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="py-8 text-center text-xs text-neutral-500">
            Sin datos suficientes para graficar en este período.
          </p>
        </CardContent>
      </Card>
    );
  }

  const maxVal = Math.max(
    1,
    ...data.flatMap((d) => [Math.max(0, d.primary), Math.max(0, d.secondary)])
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-semibold text-neutral-600">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="size-2.5 rounded-sm"
                style={{ backgroundColor: primaryColor }}
              />
              {primaryLegend}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="size-2.5 rounded-sm"
                style={{ backgroundColor: secondaryColor }}
              />
              {secondaryLegend}
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3.5">
        {data.map((row) => {
          const w1 = Math.max(2, Math.round((Math.max(0, row.primary) / maxVal) * 100));
          const w2 = Math.max(
            row.secondary > 0 ? 2 : 0,
            Math.round((Math.max(0, row.secondary) / maxVal) * 100)
          );
          return (
            <div key={row.label} className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate font-semibold text-[#0B0D11]">
                  {row.label}
                </span>
                <span className="shrink-0 font-mono text-[11px] text-neutral-600 tabular">
                  {formatValue(row.primary)} / {formatValue(row.secondary)}
                </span>
              </div>
              <div className="space-y-1">
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F3F5F8]">
                  <svg className="h-full w-full" preserveAspectRatio="none" aria-hidden="true">
                    <rect
                      x="0"
                      y="0"
                      width={`${w1}%`}
                      height="100%"
                      rx="4"
                      fill={primaryColor}
                    />
                  </svg>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#F3F5F8]">
                  <svg className="h-full w-full" preserveAspectRatio="none" aria-hidden="true">
                    <rect
                      x="0"
                      y="0"
                      width={`${w2}%`}
                      height="100%"
                      rx="4"
                      fill={secondaryColor}
                    />
                  </svg>
                </div>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

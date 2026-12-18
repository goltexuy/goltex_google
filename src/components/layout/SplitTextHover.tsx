"use client";

import React from "react";

interface SplitTextHoverProps {
  text: string;
  className?: string;
  staggerMs?: number;
}

export function SplitTextHover({
  text,
  className = "",
  staggerMs = 14,
}: SplitTextHoverProps) {
  const chars = Array.from(text);

  return (
    <span className={`relative inline-flex overflow-hidden leading-[1.15] ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex">
        {chars.map((char, index) => (
          <span
            key={`top-${index}`}
            className="nav-split-char whitespace-pre"
            style={{ transitionDelay: `${index * staggerMs}ms` }}
          >
            {char === " " ? "\u00A0" : char}
          </span>
        ))}
      </span>
      <span
        aria-hidden="true"
        className="nav-split-layer-bottom absolute inset-0 inline-flex translate-y-[105%]"
      >
        {chars.map((char, index) => (
          <span
            key={`bot-${index}`}
            className="nav-split-char whitespace-pre"
            style={{ transitionDelay: `${index * staggerMs}ms` }}
          >
            {char === " " ? "\u00A0" : char}
          </span>
        ))}
      </span>
    </span>
  );
}

interface NavCurveUnderlineProps {
  className?: string;
  strokeWidth?: number;
}

export function NavCurveUnderline({
  className = "",
  strokeWidth = 4,
}: NavCurveUnderlineProps) {
  return (
    <svg
      viewBox="0 0 412 26"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`nav-svg-underline pointer-events-none ${className}`}
    >
      <path
        d="M0 2h73.539c5.858 0 11.47 2.35 15.58 6.525l8.565 8.7a21.863 21.863 0 0 0 15.58 6.525h72.678c6.045 0 11.82-2.503 15.954-6.914l6.485-6.922A21.865 21.865 0 0 1 224.336 3h76.752a21.864 21.864 0 0 1 16.806 7.88l4.362 5.24A21.864 21.864 0 0 0 339.063 24H412"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </svg>
  );
}

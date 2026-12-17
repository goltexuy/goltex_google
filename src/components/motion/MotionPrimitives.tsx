"use client";

import React from "react";
import { AnimatePresence, m } from "motion/react";
import { EASE_OUT, REVEAL_VIEWPORT, SPRING_SNAPPY } from "@/lib/motion";

export function Reveal({
  children,
  className,
  delay = 0,
  y = 18,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <m.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={REVEAL_VIEWPORT}
      transition={{ duration: 0.45, delay, ease: EASE_OUT }}
      className={className}
    >
      {children}
    </m.div>
  );
}

export function StaggerList({
  children,
  className,
  stagger = 0.045,
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
}) {
  return (
    <m.div
      initial="hidden"
      whileInView="visible"
      viewport={REVEAL_VIEWPORT}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
          },
        },
      }}
      className={className}
    >
      {children}
    </m.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <m.div
      variants={{
        hidden: { opacity: 0, y: 14 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.36, ease: EASE_OUT },
        },
      }}
      className={className}
    >
      {children}
    </m.div>
  );
}

export function AnimatedCountBadge({
  count,
  className = "",
}: {
  count: number;
  className?: string;
}) {
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      {count > 0 && (
        <m.span
          key={count}
          initial={{ scale: 0.65, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.65, opacity: 0 }}
          transition={SPRING_SNAPPY}
          className={`inline-grid min-w-[20px] place-items-center rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none tabular ${className}`}
        >
          {count}
        </m.span>
      )}
    </AnimatePresence>
  );
}

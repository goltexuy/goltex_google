/**
 * Tokens de animación compartidos para Motion (LazyMotion strict) en GOLTEX.uy.
 */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const;
export const EASE_DRAWER = [0.32, 0.72, 0, 1] as const;

export const SPRING_SNAPPY = {
  type: "spring",
  stiffness: 420,
  damping: 32,
  mass: 0.8,
} as const;

export const SPRING_GENTLE = {
  type: "spring",
  stiffness: 280,
  damping: 26,
  mass: 0.9,
} as const;

export const REVEAL_VIEWPORT = {
  once: true,
  amount: "some" as const,
} as const;

export const cssEase = (curve: readonly number[]) =>
  `cubic-bezier(${curve.join(", ")})`;

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

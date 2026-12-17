import type { PaymentMethod, ShippingMethod } from "@/types/store";

export const URUGUAY_DEPARTMENTS = [
  "Montevideo",
  "Canelones",
  "Maldonado",
  "Colonia",
  "Salto",
  "Paysandú",
  "Rivera",
  "Tacuarembó",
  "Rocha",
  "San José",
  "Soriano",
  "Lavalleja",
  "Cerro Largo",
  "Artigas",
  "Durazno",
  "Florida",
  "Flores",
  "Río Negro",
  "Treinta y Tres",
] as const;

export const FREE_SHIPPING_THRESHOLD = 3900;

export interface CouponDefinition {
  code: string;
  percent: number;
  minSubtotal: number;
  label: string;
}

export const COUPON_CATALOG: Record<string, CouponDefinition> = {
  GOLTEX10: {
    code: "GOLTEX10",
    percent: 10,
    minSubtotal: 0,
    label: "10% OFF en toda la tienda GOLTEX.uy",
  },
  DEPORTE10: {
    code: "DEPORTE10",
    percent: 10,
    minSubtotal: 0,
    label: "10% OFF en toda la tienda",
  },
  CELESTE15: {
    code: "CELESTE15",
    percent: 15,
    minSubtotal: 4500,
    label: "15% OFF desde $U 4.500",
  },
};

export const COUPON_LIST: CouponDefinition[] = [
  COUPON_CATALOG.GOLTEX10,
  COUPON_CATALOG.CELESTE15,
];

export function formatUYU(amount: number): string {
  const rounded = Math.round(Number.isFinite(amount) ? amount : 0);
  return `$U ${rounded.toLocaleString("es-UY")}`;
}

export function formatInstallment(price: number, installments = 12): string {
  const safeCount = Math.max(1, Math.min(12, Math.round(installments)));
  const perMonth = Math.round(price / safeCount);
  return `${safeCount}x ${formatUYU(perMonth)} sin recargo`;
}

export interface ShippingQuote {
  method: ShippingMethod;
  label: string;
  eta: string;
  cost: number;
  isFree: boolean;
  badge?: string;
}

export function getShippingQuotes(
  department: string,
  subtotalAfterDiscount: number
): ShippingQuote[] {
  const isMetro = department === "Montevideo" || department === "Canelones";
  const qualifiesFree = subtotalAfterDiscount >= FREE_SHIPPING_THRESHOLD;

  const fullFlexCost = qualifiesFree ? 0 : isMetro ? 190 : 290;
  const agenciaCost = qualifiesFree ? 0 : isMetro ? 210 : 260;

  return [
    {
      method: "full_flex",
      label: isMetro
        ? "Cadetería Express en el día (Montevideo / Canelones)"
        : "Despacho Express 24–48 hs",
      eta: isMetro
        ? "Entrega hoy o mañana en tu puerta"
        : "Entrega prioritaria en 24 a 48 hs hábiles",
      cost: fullFlexCost,
      isFree: fullFlexCost === 0,
      badge: "INMEDIATA",
    },
    {
      method: "agencia_interior",
      label: `DAC, Mirtrans o Correo Uruguayo (${department})`,
      eta: isMetro
        ? "Entrega en 24 hs con seguimiento"
        : "Entrega en 48 a 72 hs hábiles con seguimiento",
      cost: agenciaCost,
      isFree: agenciaCost === 0,
    },
    {
      method: "retiro_sucursal",
      label: "Retiro sin costo en Montevideo / Puntos Abitab y DAC",
      eta: "Coordinamos punto y horario por WhatsApp / @goltex.uy",
      cost: 0,
      isFree: true,
      badge: "SIN COSTO",
    },
  ];
}

export function calculateCouponDiscount(
  couponInput: string,
  subtotal: number
): { appliedCode: string; discountAmount: number; error?: string } {
  const normalized = couponInput.trim().toUpperCase();
  if (!normalized) {
    return { appliedCode: "", discountAmount: 0 };
  }
  const coupon = COUPON_CATALOG[normalized];
  if (!coupon) {
    return {
      appliedCode: "",
      discountAmount: 0,
      error: "Cupón no válido. Probá con GOLTEX10 o CELESTE15.",
    };
  }
  if (subtotal < coupon.minSubtotal) {
    return {
      appliedCode: "",
      discountAmount: 0,
      error: `El cupón ${coupon.code} aplica desde ${formatUYU(coupon.minSubtotal)}.`,
    };
  }
  const discountAmount = Math.round((subtotal * coupon.percent) / 100);
  return { appliedCode: coupon.code, discountAmount };
}

export function computeShippingCostServer(
  method: ShippingMethod,
  department: string,
  subtotalAfterDiscount: number
): number {
  const quotes = getShippingQuotes(department, subtotalAfterDiscount);
  return quotes.find((q) => q.method === method)?.cost ?? quotes[0].cost;
}

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  debito: "Transferencia bancaria o débito (BROU / Visa / Master)",
  credito: "Tarjeta de crédito (hasta 12 cuotas sin recargo)",
  mercado_pago: "Mercado Pago (saldo o tarjetas)",
  abitab_redpagos: "Efectivo a coordinar (Abitab / RedPagos / retiro)",
};

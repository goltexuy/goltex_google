export type ProductCategory =
  | "futbol-uruguayo"
  | "selecciones"
  | "clubes-europeos"
  | "retro";

export type ProductStatus = "active" | "archived";

export type JerseySize = "S" | "M" | "L" | "XL" | "XXL";

export type JerseyVersion = "Hincha (Stadium)" | "Jugador (Authentic)";

export interface JerseyVisualSpec {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  pattern: string;
  crestLabel: string;
  stars?: number;
}

export interface ProductVariant {
  size: string;
  stock: number;
  sku: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: ProductCategory;
  subcategory: string;
  brand: string;
  team?: string;
  season?: string;
  version?: JerseyVersion;
  visualSpec?: JerseyVisualSpec;
  price: number;
  originalPrice: number | null;
  discountPercent: number;
  installments: number;
  isFullShipping: boolean;
  freeShipping: boolean;
  condition: "nuevo";
  status: ProductStatus;
  featured: boolean;
  soldCount: number;
  rating: number;
  reviewCount: number;
  images: string[];
  variants: ProductVariant[];
  specs: ProductSpec[];
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  productId: string;
  slug: string;
  title: string;
  category: ProductCategory;
  image: string;
  size: string;
  quantity: number;
  unitPrice: number;
}

export interface PickupPoint {
  placeId: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  openNow?: boolean | null;
}

export type ShippingMethod = "full_flex" | "agencia_interior" | "retiro_sucursal";

export type PaymentMethod =
  | "credito"
  | "mercado_pago"
  | "debito"
  | "abitab_redpagos";

export type OrderStatus =
  | "confirmada"
  | "preparando"
  | "despachado"
  | "en_camino"
  | "entregado";

export interface TrackingEvent {
  stage: number;
  title: string;
  location: string;
  detail: string;
  occurredAt: string;
}

export interface OrderItemSnapshot {
  productId: string;
  slug: string;
  title: string;
  category: ProductCategory;
  image: string;
  size: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  orderCode: string;
  ownerId: string;
  buyerEmail: string;
  buyerName: string;
  buyerPhone: string;
  items: OrderItemSnapshot[];
  shippingMethod: ShippingMethod;
  shippingDepartment: string;
  shippingAddress: string;
  shippingPostalCode: string;
  pickupPoint: PickupPoint | null;
  paymentMethod: PaymentMethod;
  installments: number;
  couponCode: string;
  subtotal: number;
  discountAmount: number;
  shippingCost: number;
  total: number;
  status: OrderStatus;
  trackingStage: number;
  trackingEvents: TrackingEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductQuestion {
  id: string;
  productId: string;
  productTitle: string;
  ownerId: string;
  authorName: string;
  question: string;
  answer: string;
  answeredAt: string;
  isPublic: boolean;
  createdAt: string;
}

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  "futbol-uruguayo": "Fútbol Uruguayo",
  selecciones: "Selecciones",
  "clubes-europeos": "Clubes Europeos",
  retro: "Retro y Colección",
};

export const ALL_JERSEY_SIZES: readonly JerseySize[] = [
  "S",
  "M",
  "L",
  "XL",
  "XXL",
] as const;

export const SIZE_GUIDE_ROWS = [
  { size: "S", chest: "49 cm", length: "70 cm", height: "1,65 - 1,73 m" },
  { size: "M", chest: "52 cm", length: "73 cm", height: "1,73 - 1,80 m" },
  { size: "L", chest: "55 cm", length: "76 cm", height: "1,80 - 1,87 m" },
  { size: "XL", chest: "59 cm", length: "79 cm", height: "1,87 - 1,94 m" },
  { size: "XXL", chest: "63 cm", length: "82 cm", height: "+1,94 m" },
] as const;

export const STATUS_LABELS: Record<OrderStatus, string> = {
  confirmada: "Compra confirmada",
  preparando: "Preparando en Centro GOLTEX.uy",
  despachado: "Despachado",
  en_camino: "En camino",
  entregado: "Entregado",
};

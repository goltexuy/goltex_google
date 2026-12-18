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
  costPrice?: number;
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
  customName?: string;
  customNumber?: string;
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
  customName?: string;
  customNumber?: string;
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

export interface UserProfile {
  ownerId: string;
  email: string;
  name: string;
  phone: string;
  documentId: string;
  department: string;
  locality: string;
  streetAddress: string;
  postalCode: string;
  updatedAt: string;
}

export interface HeroBanner {
  id: string;
  kicker: string;
  headline: string;
  subheadline: string;
  ctaLabel: string;
  filterCategory: string;
  targetUrl: string;
  imageUrl: string;
  accentColor: string;
  sortOrder: number;
  isActive: boolean;
  startsAt: string | null;
  endsAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type CampaignType = "modal" | "alert" | "raffle";

export interface SiteCampaign {
  id: string;
  type: CampaignType;
  badge: string;
  title: string;
  subtitle: string;
  bodyText: string;
  imageUrl: string;
  ctaLabel: string;
  ctaUrl: string;
  accentColor: string;
  isActive: boolean;
  showOnce: boolean;
  allowRegistration: boolean;
  requireInstagram: boolean;
  requirePhone: boolean;
  prizeSummary: string;
  startsAt: string | null;
  endsAt: string | null;
  createdAt: string;
  updatedAt: string;
  registrationsCount?: number;
}

export interface CampaignRegistration {
  id: string;
  campaignId: string;
  name: string;
  email: string;
  phone: string;
  instagram: string;
  department: string;
  notes: string;
  isWinner: boolean;
  createdAt: string;
}

export interface ManualSaleItem {
  productId: string | null;
  productTitle: string;
  team: string;
  size: string;
  quantity: number;
  unitPrice: number;
  unitCost: number;
  customLabel?: string;
}

export interface ManualSale {
  id: string;
  saleCode: string;
  saleDate: string;
  salesChannel: string;
  paymentMethod: string;
  status: string;
  buyerName: string;
  buyerPhone: string;
  buyerEmail: string;
  buyerDepartment: string;
  buyerAddress: string;
  buyerInstagram: string;
  buyerFacebook: string;
  buyerTiktok: string;
  buyerNotes: string;
  shippingCost: number;
  discountAmount: number;
  subtotal: number;
  totalRevenue: number;
  totalCost: number;
  netProfit: number;
  items: ManualSaleItem[];
  createdAt: string;
  updatedAt: string;
}

export interface OwnerArticle {
  id: string;
  name: string;
  price: number;
  costPrice: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SocialMetric {
  id: string;
  platform: string;
  periodLabel: string;
  recordedAt: string;
  followers: number;
  reach: number;
  interactions: number;
  inquiries: number;
  adSpend: number;
  notes: string;
  createdAt: string;
}

export interface InstagramPostRecord {
  id: string;
  publishedAt: string;
  tipoMedia: string;
  captionSummary: string;
  alcance: number;
  vistas: number;
  visitasPerfil: number;
  guardados: number;
  interacciones: number;
  seguidoresNuevos: number;
}

export interface InstagramDailyRecord {
  id: string;
  dateLabel: string;
  accountsReached: number;
  views: number;
  profileVisits: number;
  contentInteractions: number;
  follows: number;
  unfollows: number;
  activeFollowers: number;
}

export interface InstagramAccountSnapshot {
  periodLabel: string;
  followers: number;
  reach: number;
  nonFollowerReach: number;
  views: number;
  profileVisits: number;
  interactions: number;
  updatedAt: string;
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

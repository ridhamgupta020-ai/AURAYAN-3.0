export type AppRole = 'customer' | 'admin' | 'super_admin' | 'operations';

export type FulfillmentStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'packed'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'return_requested'
  | 'returned';

export type PaymentStatus = 'unpaid' | 'pending_collection' | 'collected' | 'refunded';

export type ProductKey =
  | 'noir'
  | 'oud_royale'
  | 'amber_elixir'
  | 'emerald'
  | 'rose_imperiale'
  | 'midnight';

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  volumeMl: number;
  label: string;
  priceCents: number;
  compareAtCents?: number;
  stockOnHand: number;
  reorderThreshold: number;
  isDefault?: boolean;
}

export interface FragranceNote {
  layer: 'top' | 'heart' | 'base';
  name: string;
  origin: string;
}

export interface Collection {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  accentHex: string;
  environmentTheme: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  title: string;
  body: string;
  createdAt: string;
  verifiedPurchase: boolean;
}

export interface Product {
  id: string;
  slug: string;
  collectionSlug: string;
  collectionName: string;
  name: string;
  subtitle: string;
  concentration: string;
  family: 'Woody' | 'Oud' | 'Amber' | 'Green' | 'Floral' | 'Fresh';
  intensity: 'Moderate' | 'Bold' | 'Intense' | 'Extrait';
  longevity: string;
  sillage: string;
  season: string[];
  mood: string[];
  description: string;
  story: string;
  imageUrl: string;
  environmentImageUrl: string;
  /** Vertical percentage (0-100) matching the exact seam beneath the perfume cap in the studio photo. */
  capSplitPercent: number;
  /** Horizontal center percentage (0-100) of the atomizer neck in the studio photo. */
  neckCenterPercent: number;
  accentHex: string;
  bottleHex: string;
  liquidHex: string;
  capHex: string;
  environmentHex: string;
  productKey: ProductKey;
  isFeatured: boolean;
  isDemoAsset: boolean;
  ratingAvg: number;
  reviewCount: number;
  notes: FragranceNote[];
  variants: ProductVariant[];
  reviews: ProductReview[];
}

export interface CartItem {
  variantId: string;
  productId: string;
  slug: string;
  productName: string;
  variantLabel: string;
  sku: string;
  unitPriceCents: number;
  quantity: number;
  imageUrl: string;
  accentHex: string;
}

export interface Address {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface OrderItemSnapshot {
  productId: string;
  variantId: string;
  productName: string;
  variantLabel: string;
  sku: string;
  unitPriceCents: number;
  quantity: number;
  lineTotalCents: number;
}

export interface OrderStatusEvent {
  status: FulfillmentStatus;
  note: string;
  timestamp: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerEmail: string;
  idempotencyKey: string;
  paymentMethod: 'cash_on_delivery';
  paymentStatus: PaymentStatus;
  fulfillmentStatus: FulfillmentStatus;
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  totalCents: number;
  couponCode?: string;
  shippingAddress: Omit<Address, 'id' | 'isDefault'>;
  customerNote?: string;
  cancellationReason?: string;
  returnReason?: string;
  carrierName?: string;
  trackingReference?: string;
  items: OrderItemSnapshot[];
  history: OrderStatusEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface Coupon {
  code: string;
  description: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minSubtotalCents: number;
  isActive: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: 'order' | 'collection' | 'account';
  read: boolean;
  createdAt: string;
  orderNumber?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  role: AppRole;
  isAuthenticated: boolean;
  authMode: 'supabase' | 'preview';
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'open' | 'in_review' | 'resolved';
  createdAt: string;
}

export interface JournalEntry {
  slug: string;
  title: string;
  kicker: string;
  date: string;
  readTime: string;
  excerpt: string;
  body: string[];
  accentHex: string;
  imageUrl?: string;
}

export interface WebsiteSettings {
  storeName: string;
  tagline: string;
  codEnabled: boolean;
  freeShippingThresholdCents: number;
  flatShippingCents: number;
  demoBannerVisible: boolean;
  contactEmail: string;
  atelierCity: string;
}

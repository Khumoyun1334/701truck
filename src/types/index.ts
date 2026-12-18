export type CategoryId =
  | 'nonkabob'
  | 'lavash'
  | 'shaurma'
  | 'burger'
  | 'hotdog'
  | 'coffee';

export interface Category {
  id: CategoryId;
  name: string;
  /** Short line shown under the category title in the menu. */
  tagline: string;
  /** Representative photo used for the category tile on the homepage. */
  image: string;
  /** Extra search terms (Uzbek/Russian/English spellings). */
  keywords: string;
}

export type ProductTag = 'popular' | 'new' | 'spicy' | 'hot' | 'cold' | 'offer';

/** A size/option with its own price, e.g. Katta / Kichkina for coffee. */
export interface ProductVariant {
  id: string;
  label: string;
  price: number;
}

export interface Product {
  id: string;
  categoryId: CategoryId;
  name: string;
  description: string;
  longDescription: string;
  /** Price in UZS (so'm). For products with variants this is the lowest variant price. */
  price: number;
  /** Optional sizes. When present, the customer must pick one; the first is the default. */
  variants?: ProductVariant[];
  /** true = sample price, not from the restaurant's real menu (shown with a "Demo narx" badge). */
  priceIsDemo: boolean;
  /** Optional previous price — when set, the product appears in "Maxsus takliflar". */
  oldPrice?: number;
  image: string;
  /** e.g. "45 sm" — optional, only shown when known */
  portion?: string;
  tags: ProductTag[];
  available: boolean;
}

export interface CartLine {
  productId: string;
  variantId?: string;
  quantity: number;
}

export type PaymentMethod = 'cash';

export interface OrderItem {
  productId: string;
  variantId?: string;
  variantLabel?: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface CustomerInfo {
  fullName: string;
  phone: string;
}

/** Status values a real backend could return later. The demo only ever uses `demo`. */
export type OrderStatus = 'demo' | 'received' | 'preparing' | 'ready' | 'completed' | 'cancelled';

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface Order {
  id: string;
  createdAt: string; // ISO
  customer: CustomerInfo;
  items: OrderItem[];
  subtotal: number;
  total: number;
  pickupTime: string; // ISO or 'asap'
  pickupLabel: string;
  paymentMethod: PaymentMethod;
  notes: string;
  /** Point the customer picked on the map (optional). */
  location?: GeoPoint | null;
  /** Delivery address details typed by the customer. */
  address?: string;
  status: OrderStatus;
  /** true for every order created by the frontend-only demo service */
  isDemo: boolean;
}

export interface CreateOrderInput {
  customer: CustomerInfo;
  items: OrderItem[];
  pickupTime: string;
  pickupLabel: string;
  notes: string;
  paymentMethod: PaymentMethod;
  location?: GeoPoint | null;
  address?: string;
}

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { CartLine, OrderItem, Product } from '../types';
import { getProduct } from '../data/products';

export const MAX_QTY = 20;

/** One cart line per product + size, e.g. "coffee-cappuccino:katta". */
export const lineKey = (productId: string, variantId?: string) => (variantId ? `${productId}:${variantId}` : productId);
const keyOf = (l: CartLine) => lineKey(l.productId, l.variantId);

/** Resolves the variant for a product; falls back to the first one when the id is missing or no longer exists. */
export function resolveVariant(product: Product, variantId?: string) {
  if (!product.variants?.length) return undefined;
  return product.variants.find((v) => v.id === variantId) ?? product.variants[0];
}

export const unitPrice = (product: Product, variantId?: string) => resolveVariant(product, variantId)?.price ?? product.price;

interface CartState {
  lines: CartLine[];
  note: string;
  add: (productId: string, quantity?: number, variantId?: string) => void;
  /** key from lineKey(); quantity <= 0 removes the line */
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  setNote: (note: string) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      note: '',
      add: (productId, quantity = 1, variantId) =>
        set((s) => {
          const product = getProduct(productId);
          if (!product) return s;
          const vId = resolveVariant(product, variantId)?.id;
          const key = lineKey(productId, vId);
          const existing = s.lines.find((l) => keyOf(l) === key);
          if (existing) {
            return {
              lines: s.lines.map((l) => (keyOf(l) === key ? { ...l, quantity: Math.min(MAX_QTY, l.quantity + quantity) } : l)),
            };
          }
          return { lines: [...s.lines, { productId, variantId: vId, quantity: Math.min(MAX_QTY, quantity) }] };
        }),
      setQuantity: (key, quantity) =>
        set((s) => ({
          lines:
            quantity <= 0
              ? s.lines.filter((l) => keyOf(l) !== key)
              : s.lines.map((l) => (keyOf(l) === key ? { ...l, quantity: Math.min(MAX_QTY, quantity) } : l)),
        })),
      remove: (key) => set((s) => ({ lines: s.lines.filter((l) => keyOf(l) !== key) })),
      setNote: (note) => set({ note: note.slice(0, 300) }),
      clear: () => set({ lines: [], note: '' }),
    }),
    {
      name: '701truck:cart',
      version: 2,
      storage: createJSONStorage(() => localStorage),
      // v1 lines had no variantId; `merge` below drops anything that no longer matches the menu.
      migrate: (persisted) => persisted as CartState,
      // Drop lines whose product (or size) was removed from the data file since the cart was saved.
      merge: (persisted, current) => {
        const p = persisted as Partial<CartState> | undefined;
        const lines = (p?.lines ?? []).filter((l) => {
          const product = getProduct(l.productId);
          if (!product?.available) return false;
          if (product.variants?.length) return product.variants.some((v) => v.id === l.variantId);
          return !l.variantId;
        });
        return { ...current, note: p?.note ?? '', lines };
      },
    },
  ),
);

export type CartItem = OrderItem & { key: string; lineTotal: number };

/** Cart lines joined with product data (names and prices always come from the live data file). */
export function useCartDetails() {
  const lines = useCartStore((s) => s.lines);
  const items: CartItem[] = [];
  for (const l of lines) {
    const p = getProduct(l.productId);
    if (!p) continue;
    const v = resolveVariant(p, l.variantId);
    const price = v?.price ?? p.price;
    items.push({
      key: keyOf(l),
      productId: p.id,
      variantId: v?.id,
      variantLabel: v?.label,
      name: p.name,
      price,
      image: p.image,
      quantity: l.quantity,
      lineTotal: price * l.quantity,
    });
  }
  const count = items.reduce((n, i) => n + i.quantity, 0);
  const subtotal = items.reduce((n, i) => n + i.lineTotal, 0);
  // No delivery or service fee is added in the app. Total equals subtotal.
  return { items, count, subtotal, total: subtotal };
}

export const useCartCount = () => useCartStore((s) => s.lines.reduce((n, l) => n + l.quantity, 0));

export const useLineQuantity = (productId: string, variantId?: string) =>
  useCartStore((s) => s.lines.find((l) => keyOf(l) === lineKey(productId, variantId))?.quantity ?? 0);

/** Quantity of a product across all its sizes. */
export const useProductQuantity = (productId: string) =>
  useCartStore((s) => s.lines.filter((l) => l.productId === productId).reduce((n, l) => n + l.quantity, 0));

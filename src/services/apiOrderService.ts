import type { CreateOrderInput, Order, OrderItem, OrderStatus } from '../types';
import type { OrderService } from './orderService';
import { addToHistory, clearHistory, readHistory, writeHistory } from './orderHistory';
import { getWebApp } from '../lib/telegram';

const API = (import.meta.env.VITE_ORDER_API_URL || './api/orders').replace(/\/orders$/, '');
const ENDPOINT = `${API}/orders`;
const SERVER_STATUSES: OrderStatus[] = ['received', 'preparing', 'ready', 'completed', 'cancelled'];

/** Pulls the restaurant's latest statuses for this user's orders and stores them locally. */
async function refreshStatuses(orders: Order[]): Promise<Order[]> {
  const initData = getWebApp()?.initData;
  if (!initData || !orders.some((o) => !o.isDemo)) return orders;
  try {
    const res = await fetch(`${API}/my-orders`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ initData }),
    });
    if (!res.ok) return orders;
    const { statuses } = (await res.json()) as { statuses?: Record<string, OrderStatus> };
    if (!statuses) return orders;
    let changed = false;
    const next = orders.map((o) => {
      const st = statuses[o.id];
      if (!o.isDemo && st && SERVER_STATUSES.includes(st) && st !== o.status) {
        changed = true;
        return { ...o, status: st };
      }
      return o;
    });
    if (changed) writeHistory(next);
    return next;
  } catch {
    return orders; // offline: show the last known statuses
  }
}

interface ApiResponse {
  order?: { id: string; createdAt: string; items: Omit<OrderItem, 'image'>[]; subtotal: number; total: number };
  error?: string;
}

/**
 * Real order service: sends the order to /api/orders, which verifies the Telegram user,
 * recomputes prices and forwards the order to the restaurant's Telegram chat.
 * The order is shown as sent only after the server confirms delivery to the restaurant.
 */
export const apiOrderService: OrderService = {
  isDemo: false,

  async createOrder(input: CreateOrderInput) {
    const initData = getWebApp()?.initData ?? '';
    let res: Response;
    try {
      res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          initData,
          customer: input.customer,
          items: input.items.map(({ productId, variantId, quantity }) => ({ productId, variantId, quantity })),
          pickupTime: input.pickupTime,
          pickupLabel: input.pickupLabel,
          notes: input.notes,
          paymentMethod: input.paymentMethod,
          location: input.location ?? null,
      address: input.address ?? '',
        }),
      });
    } catch {
      throw new Error("Internet aloqasi yo'q. Qayta urinib ko'ring.");
    }
    const data = (await res.json().catch(() => ({}))) as ApiResponse;
    if (!res.ok || !data.order) throw new Error(data.error || "Buyurtmani yuborib bo'lmadi. Qayta urinib ko'ring.");

    // Server prices are authoritative; keep the photos from the local data for display.
    const images = new Map(input.items.map((i) => [`${i.productId}:${i.variantId ?? ''}`, i.image]));
    const order: Order = {
      id: data.order.id,
      createdAt: data.order.createdAt,
      customer: input.customer,
      items: data.order.items.map((i) => ({ ...i, image: images.get(`${i.productId}:${i.variantId ?? ''}`) ?? '' })),
      subtotal: data.order.subtotal,
      total: data.order.total,
      pickupTime: input.pickupTime,
      pickupLabel: input.pickupLabel,
      paymentMethod: input.paymentMethod,
      notes: input.notes,
      location: input.location ?? null,
      address: input.address ?? '',
      status: 'received',
      isDemo: false,
    };
    addToHistory(order);
    return order;
  },

  async listOrders() {
    return refreshStatuses(readHistory());
  },

  async getOrder(id: string) {
    return readHistory().find((o) => o.id === id) ?? null;
  },

  async clearHistory() {
    clearHistory();
  },
};

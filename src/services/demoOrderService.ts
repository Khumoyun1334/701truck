import type { CreateOrderInput, Order } from '../types';
import type { OrderService } from './orderService';
import { addToHistory, clearHistory, readHistory } from './orderHistory';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** "DEMO-701-4F7K2" — clearly marked so it can never be mistaken for a real order number. */
function generateDemoId() {
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let s = '';
  const rnd = crypto.getRandomValues(new Uint32Array(5));
  for (const n of rnd) s += alphabet[n % alphabet.length];
  return `DEMO-701-${s}`;
}

/** Frontend-only order service. Orders are saved in localStorage and are NOT sent to the restaurant. */
export const demoOrderService: OrderService = {
  isDemo: true,

  async createOrder(input: CreateOrderInput) {
    if (!input.items.length) throw new Error("Savat bo'sh");
    await wait(900); // simulate network latency so loading states are visible
    const subtotal = input.items.reduce((n, i) => n + i.price * i.quantity, 0);
    const order: Order = {
      id: generateDemoId(),
      createdAt: new Date().toISOString(),
      customer: input.customer,
      items: input.items,
      subtotal,
      total: subtotal,
      pickupTime: input.pickupTime,
      pickupLabel: input.pickupLabel,
      paymentMethod: input.paymentMethod,
      notes: input.notes,
      location: input.location ?? null,
      address: input.address ?? '',
      status: 'demo',
      isDemo: true,
    };
    addToHistory(order);
    return order;
  },

  async listOrders() {
    return readHistory();
  },

  async getOrder(id: string) {
    return readHistory().find((o) => o.id === id) ?? null;
  },

  async clearHistory() {
    clearHistory();
  },
};

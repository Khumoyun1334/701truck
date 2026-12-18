import type { CreateOrderInput, Order } from '../types';

/**
 * Contract between the UI and whatever stores orders.
 * Today: `demoOrderService` (localStorage, nothing leaves the device).
 * Later: implement this interface with HTTP calls to the real backend and switch it in `services/index.ts`.
 */
export interface OrderService {
  /** true when orders are NOT transmitted to the restaurant */
  readonly isDemo: boolean;
  createOrder(input: CreateOrderInput): Promise<Order>;
  listOrders(): Promise<Order[]>;
  getOrder(id: string): Promise<Order | null>;
  clearHistory(): Promise<void>;
}

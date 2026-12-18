import { demoOrderService } from './demoOrderService';
import type { OrderService } from './orderService';

/** Swap this for a real implementation (e.g. `apiOrderService`) when the backend is ready. */
export const orderService: OrderService = demoOrderService;
export type { OrderService };

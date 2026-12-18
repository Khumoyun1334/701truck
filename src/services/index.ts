import { apiOrderService } from './apiOrderService';
import { demoOrderService } from './demoOrderService';
import { isTelegram } from '../lib/telegram';
import type { OrderService } from './orderService';

/**
 * Inside Telegram → real orders (sent to the restaurant via /api/orders).
 * In a normal browser (preview mode) → demo orders, because the server only accepts verified Telegram users.
 * Set VITE_ORDER_MODE=demo to force demo mode everywhere.
 */
const forceDemo = import.meta.env.VITE_ORDER_MODE === 'demo';
export const orderService: OrderService = !forceDemo && isTelegram() ? apiOrderService : demoOrderService;
export type { OrderService };

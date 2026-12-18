import type { Order } from '../types';

/** Order history kept on this device (there is no order database yet). Shared by both order services. */
const KEY = '701truck:orders';
const LEGACY_KEY = '701truck:demo-orders';

function parse(raw: string | null): Order[] {
  try {
    const v = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? (v as Order[]) : [];
  } catch {
    return [];
  }
}

export function readHistory(): Order[] {
  const legacy = localStorage.getItem(LEGACY_KEY);
  if (legacy !== null) {
    const merged = [...parse(localStorage.getItem(KEY)), ...parse(legacy)];
    localStorage.removeItem(LEGACY_KEY);
    writeHistory(merged);
    return merged;
  }
  return parse(localStorage.getItem(KEY));
}

export function writeHistory(orders: Order[]) {
  localStorage.setItem(KEY, JSON.stringify(orders.slice(0, 50)));
}

export const addToHistory = (order: Order) => writeHistory([order, ...readHistory()]);
export const clearHistory = () => localStorage.removeItem(KEY);

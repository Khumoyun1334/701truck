import { create } from 'zustand';
import type { CreateOrderInput, Order } from '../types';
import { orderService } from '../services';

interface OrderState {
  orders: Order[];
  loaded: boolean;
  submitting: boolean;
  error: string | null;
  load: () => Promise<void>;
  placeOrder: (input: CreateOrderInput) => Promise<Order>;
  clearHistory: () => Promise<void>;
}

/** UI-side cache of orders. All persistence goes through `orderService`. */
export const useOrderStore = create<OrderState>()((set) => ({
  orders: [],
  loaded: false,
  submitting: false,
  error: null,
  load: async () => {
    const orders = await orderService.listOrders();
    set({ orders, loaded: true });
  },
  placeOrder: async (input) => {
    set({ submitting: true, error: null });
    try {
      const order = await orderService.createOrder(input);
      set((s) => ({ orders: [order, ...s.orders], submitting: false }));
      return order;
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Noma'lum xatolik";
      set({ submitting: false, error: msg });
      throw e;
    }
  },
  clearHistory: async () => {
    await orderService.clearHistory();
    set({ orders: [] });
  },
}));

import { createHmac, timingSafeEqual, randomInt } from 'node:crypto';
import { MENU } from './_menu.js';

/** Pure helpers for api/orders.ts — kept separate so they can be tested without Vercel. */

export interface TgUser {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
}

/**
 * Validates Telegram Mini App initData (https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app).
 * Returns the Telegram user when the signature is valid and not older than maxAgeSec, otherwise null.
 */
export function verifyInitData(initData: string, botToken: string, maxAgeSec = 24 * 3600, now = Date.now()): TgUser | null {
  if (!initData || typeof initData !== 'string') return null;
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash || !/^[0-9a-f]{64}$/.test(hash)) return null;
  params.delete('hash');

  const dataCheckString = [...params.entries()]
    .map(([k, v]) => `${k}=${v}`)
    .sort()
    .join('\n');
  const secret = createHmac('sha256', 'WebAppData').update(botToken).digest();
  const expected = createHmac('sha256', secret).update(dataCheckString).digest('hex');
  if (!timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(hash, 'hex'))) return null;

  const authDate = Number(params.get('auth_date'));
  if (!Number.isFinite(authDate) || now / 1000 - authDate > maxAgeSec) return null;

  try {
    const user = JSON.parse(params.get('user') ?? 'null') as TgUser | null;
    return user && typeof user.id === 'number' ? user : null;
  } catch {
    return null;
  }
}

export interface OrderRequest {
  initData: string;
  customer: { fullName: string; phone: string };
  items: { productId: string; variantId?: string; quantity: number }[];
  pickupTime: string;
  pickupLabel: string;
  notes?: string;
  paymentMethod: 'cash';
  /** Point the customer picked on the map (optional). */
  location?: { lat: number; lng: number } | null;
  /** Delivery address details (house, entrance, floor…). */
  address?: string;
}

export interface PricedItem {
  productId: string;
  variantId?: string;
  variantLabel?: string;
  name: string;
  price: number;
  quantity: number;
}

export class BadRequest extends Error {}

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/** Validates the request and recomputes every price from the server-side menu. Throws BadRequest. */
export function priceOrder(body: unknown) {
  if (!body || typeof body !== 'object') throw new BadRequest("Noto'g'ri so'rov");
  const b = body as Partial<OrderRequest>;

  const fullName = str(b.customer?.fullName, 80);
  const phone = str(b.customer?.phone, 20);
  if (fullName.length < 2) throw new BadRequest('Ism kiritilmagan');
  if (phone.replace(/\D/g, '').length !== 12 || !phone.replace(/\D/g, '').startsWith('998')) {
    throw new BadRequest("Telefon raqami noto'g'ri");
  }
  if (b.paymentMethod !== 'cash') throw new BadRequest("Faqat naqd to'lov mavjud");
  const pickupTime = str(b.pickupTime, 40);
  const pickupLabel = str(b.pickupLabel, 80);
  if (!pickupTime || !pickupLabel) throw new BadRequest('Yetkazib berish vaqti tanlanmagan');
  const notes = str(b.notes, 300);
  const address = str(b.address, 160);

  if (!Array.isArray(b.items) || b.items.length === 0) throw new BadRequest("Savat bo'sh");
  if (b.items.length > 40) throw new BadRequest("Juda ko'p mahsulot");

  const items: PricedItem[] = b.items.map((raw) => {
    const entry = MENU[String(raw?.productId)];
    if (!entry || !entry.available) throw new BadRequest('Mahsulot menyuda topilmadi');
    const quantity = Number(raw.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) throw new BadRequest("Miqdor noto'g'ri");
    if (entry.variants) {
      const v = raw.variantId ? entry.variants[raw.variantId] : undefined;
      if (!v) throw new BadRequest('Hajm tanlanmagan');
      return { productId: raw.productId, variantId: raw.variantId, variantLabel: v.label, name: entry.name, price: v.price, quantity };
    }
    return { productId: raw.productId, name: entry.name, price: entry.price, quantity };
  });

  if (b.location == null) throw new BadRequest('Yetkazib berish manzili belgilanmagan');
  let location: { lat: number; lng: number };
  {
    const lat = Number(b.location.lat);
    const lng = Number(b.location.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      throw new BadRequest("Joylashuv noto'g'ri");
    }
    location = { lat: Math.round(lat * 1e6) / 1e6, lng: Math.round(lng * 1e6) / 1e6 };
  }

  const total = items.reduce((n, i) => n + i.price * i.quantity, 0);
  return { customer: { fullName, phone }, items, total, pickupTime, pickupLabel, notes, location, address };
}

export function generateOrderId() {
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let s = '';
  for (let i = 0; i < 5; i++) s += alphabet[randomInt(alphabet.length)];
  return `701-${s}`;
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const fmt = (n: number) => `${n.toLocaleString('ru-RU').replace(/\s/g, ' ')} so'm`;

export type PricedOrder = ReturnType<typeof priceOrder>;

/** Order lifecycle. "received" = new order. */
export type Status = 'received' | 'preparing' | 'ready' | 'completed' | 'cancelled';
export const STATUSES: Status[] = ['received', 'preparing', 'ready', 'completed', 'cancelled'];

export const statusText: Record<Status, string> = {
  received: '🆕 Yangi',
  preparing: '👨‍🍳 Tayyorlanmoqda',
  ready: '🚚 Yetkazilmoqda',
  completed: '📦 Yetkazildi',
  cancelled: '❌ Bekor qilindi',
};

/** What the restaurant can do next from each status. */
export const nextActions: Record<Status, Status[]> = {
  received: ['preparing', 'cancelled'],
  preparing: ['ready', 'cancelled'],
  ready: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
};

const actionLabel: Record<Status, string> = {
  received: 'Yangi',
  preparing: '👨‍🍳 Tayyorlanmoqda',
  ready: '🚚 Yetkazishga chiqdi',
  completed: '📦 Yetkazildi',
  cancelled: '❌ Bekor qilish',
};

export const adminKeyboard = (id: string, status: Status) => {
  const actions = nextActions[status];
  return actions.length ? [actions.map((s) => ({ text: actionLabel[s], callback_data: `st:${id}:${s}` }))] : [];
};

export const mapsLink = (loc: { lat: number; lng: number }) => `https://maps.google.com/?q=${loc.lat},${loc.lng}`;

/** Everything needed to re-render the admin message later, stored in Redis. */
export interface StoredOrder {
  id: string;
  createdAt: string;
  status: Status;
  customerTgId: number;
  order: PricedOrder;
  user: TgUser;
  adminMessages: { chatId: number | string; messageId: number }[];
  history: { status: Status; at: string; by?: string }[];
}

/** Order text for the admin bot (Telegram HTML parse mode). */
export function adminMessage(id: string, order: PricedOrder, user: TgUser, status: Status = 'received') {
  const tgName = [user.first_name, user.last_name].filter(Boolean).join(' ') || 'mijoz';
  const lines = order.items.map(
    (i) => `• ${i.quantity} × ${esc(i.name)}${i.variantLabel ? ` (${esc(i.variantLabel)})` : ''} — ${fmt(i.price * i.quantity)}`,
  );
  return [
    `<b>Buyurtma #${id}</b> · ${statusText[status]}`,
    '',
    ...lines,
    '',
    `<b>Jami: ${fmt(order.total)}</b> · naqd pul · yetkazish bepul`,
    `🕒 Yetkazish: <b>${esc(order.pickupLabel)}</b>`,
    '',
    `👤 ${esc(order.customer.fullName)}`,
    `📞 ${esc(order.customer.phone)}`,
    `💬 <a href="tg://user?id=${user.id}">${esc(tgName)}</a>${user.username ? ` (@${esc(user.username)})` : ''}`,
    ...(order.notes ? [`📝 ${esc(order.notes)}`] : []),
    '',
    ...(order.address ? [`🏠 ${esc(order.address)}`] : []),
    `📍 <a href="${mapsLink(order.location)}">Manzil — Google Maps'da ochish</a>`,
  ].join('\n');
}

/** Confirmation sent to the customer by the customer bot (best effort). */
export function customerMessage(id: string, order: PricedOrder) {
  return [
    `✅ <b>Buyurtmangiz #${id} qabul qilindi</b>`,
    '',
    ...order.items.map((i) => `• ${i.quantity} × ${esc(i.name)}${i.variantLabel ? ` (${esc(i.variantLabel)})` : ''}`),
    '',
    `Jami: <b>${fmt(order.total)}</b>`,
    `Yetkazish: ${esc(order.pickupLabel)}`,
    `Yetkazib berish: bepul`,
    `To'lov: naqd pul, yetkazib berilganda.`,
  ].join('\n');
}

/** Message the customer bot sends when the restaurant changes the status. null = don't notify. */
export function customerStatusMessage(id: string, status: Status): string | null {
  switch (status) {
    case 'preparing':
      return `👨‍🍳 Buyurtmangiz #${id} tayyorlanmoqda.`;
    case 'ready':
      return `🚚 Buyurtmangiz #${id} tayyor va yetkazilmoqda! To'lov naqd pul orqali.`;
    case 'completed':
      return `📦 Buyurtmangiz #${id} yetkazildi. Yoqimli ishtaha! 701 TRUCK'ni tanlaganingiz uchun rahmat.`;
    case 'cancelled':
      return `❌ Buyurtmangiz #${id} bekor qilindi. Savollar bo'lsa, restoran bilan bog'laning.`;
    default:
      return null;
  }
}

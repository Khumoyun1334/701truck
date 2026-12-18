import { BadRequest, adminKeyboard, adminMessage, customerMessage, generateOrderId, priceOrder, verifyInitData, type PricedOrder, type StoredOrder } from './_lib.js';
import { env, sendHtml } from './_telegram.js';
import { saveOrder, storeEnabled } from './_store.js';

/**
 * POST /api/orders — called by the customer Mini App.
 *
 * 1. Verifies the Telegram initData signature with the CUSTOMER bot token.
 * 2. Recomputes all prices from api/_menu.ts — browser prices are ignored.
 * 3. Saves the order in Redis (if connected) and sends it to the ADMIN bot chat(s) with status buttons.
 * 4. Sends a confirmation to the customer through the customer bot.
 * The order counts as sent only when Telegram accepted the message to at least one admin chat.
 */

export const json = (status: number, data: unknown) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8' } });

export async function POST(request: Request) {
  const customerToken = env.customerToken();
  const adminToken = env.adminToken() || customerToken; // one-bot setup still works
  const adminChats = env.adminChats();
  if (!customerToken || adminChats.length === 0) {
    return json(503, { error: "Buyurtma qabul qilish hali sozlanmagan. Iltimos, restoranga qo'ng'iroq qiling." });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json(400, { error: "Noto'g'ri so'rov" });
  }

  const user = verifyInitData((body as { initData?: string })?.initData ?? '', customerToken);
  if (!user) return json(401, { error: "Telegram ma'lumotlari tasdiqlanmadi. Ilovani bot orqali qayta oching." });

  let order: PricedOrder;
  try {
    order = priceOrder(body);
  } catch (e) {
    if (e instanceof BadRequest) return json(400, { error: e.message });
    throw e;
  }

  const id = generateOrderId();
  const createdAt = new Date().toISOString();
  const withButtons = storeEnabled();
  const text = adminMessage(id, order, user, 'received');
  const keyboard = withButtons ? adminKeyboard(id, 'received') : undefined;

  const results = await Promise.all(adminChats.map((chat) => sendHtml(adminToken, chat, text, keyboard)));
  const delivered = results.filter((r) => r.ok && r.result).map((r) => ({ chatId: r.result!.chat.id, messageId: r.result!.message_id }));
  if (delivered.length === 0) {
    console.error('[orders] Telegram rejected the admin message', results.map((r) => r.description));
    return json(502, { error: "Buyurtmani restoranga yuborib bo'lmadi. Birozdan so'ng qayta urinib ko'ring." });
  }

  if (withButtons) {
    const stored: StoredOrder = {
      id,
      createdAt,
      status: 'received',
      customerTgId: user.id,
      order,
      user,
      adminMessages: delivered,
      history: [{ status: 'received', at: createdAt }],
    };
    try {
      await saveOrder(stored);
    } catch (e) {
      // The restaurant already has the order; status buttons will report it as not found.
      console.error('[orders] Redis save failed', e);
    }
  }

  // Best effort: fails if the customer never pressed Start in the customer bot.
  await sendHtml(customerToken, user.id, customerMessage(id, order)).catch(() => undefined);

  return json(200, { order: { id, createdAt, items: order.items, subtotal: order.total, total: order.total, status: 'received' } });
}

export function GET() {
  return json(405, { error: 'Use POST' });
}

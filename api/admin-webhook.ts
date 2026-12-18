import { adminKeyboard, adminMessage, customerStatusMessage, nextActions, STATUSES, statusText, type Status } from './_lib.js';
import { env, sendHtml, tg } from './_telegram.js';
import { getOrder, storeEnabled, updateOrder } from './_store.js';

/**
 * POST /api/admin-webhook — Telegram sends the ADMIN bot's updates here (set up via /api/setup).
 * - Status buttons under each order: only chats/users listed in ADMIN_CHAT_ID may press them.
 * - /start or /id: replies with the chat id, to make setup easy.
 */

interface Update {
  message?: { chat: { id: number; type: string; title?: string }; from?: { id: number }; text?: string };
  callback_query?: {
    id: string;
    from: { id: number; first_name?: string; username?: string };
    data?: string;
    message?: { chat: { id: number }; message_id: number };
  };
}

const ok = () => new Response('ok');

export async function POST(request: Request) {
  const token = env.adminToken();
  const secret = env.webhookSecret();
  if (!token || !secret || request.headers.get('x-telegram-bot-api-secret-token') !== secret) {
    return new Response('forbidden', { status: 403 });
  }
  const update = (await request.json().catch(() => ({}))) as Update;
  const admins = env.adminChats();

  if (update.message?.text && /^\/(start|id)\b/.test(update.message.text)) {
    const chat = update.message.chat;
    const allowed = admins.includes(String(chat.id));
    const sent = await sendHtml(
      token,
      chat.id,
      [
        `🚚 <b>701 TRUCK — admin bot</b>`,
        '',
        `Bu chat ID: <code>${chat.id}</code>`,
        allowed
          ? '✅ Bu chat buyurtmalarni qabul qiladi.'
          : "Buyurtmalar shu yerga kelishi uchun bu raqamni Vercel'dagi ADMIN_CHAT_ID ga yozing va qayta joylang.",
      ].join('\n'),
    );
    if (!sent.ok) console.error('[admin-webhook] /start reply failed', sent.description);
    return ok();
  }

  const cb = update.callback_query;
  if (!cb?.data) return ok();
  const answer = (text: string, alert = false) => tg(token, 'answerCallbackQuery', { callback_query_id: cb.id, text, show_alert: alert });

  const [, id, next] = cb.data.split(':') as [string, string, Status];
  const chatId = cb.message?.chat.id;
  if (!cb.data.startsWith('st:') || !id || !STATUSES.includes(next)) return ok();
  if (!admins.includes(String(chatId)) && !admins.includes(String(cb.from.id))) {
    await answer("Sizda ruxsat yo'q", true);
    return ok();
  }
  if (!storeEnabled()) {
    await answer("Baza ulanmagan — holatni saqlab bo'lmaydi", true);
    return ok();
  }

  const order = await getOrder(id);
  if (!order) {
    await answer('Buyurtma topilmadi (muddati o\'tgan bo\'lishi mumkin)', true);
    return ok();
  }
  if (!nextActions[order.status].includes(next)) {
    await answer(`Holat allaqachon: ${statusText[order.status]}`);
  } else {
    const by = cb.from.username ? `@${cb.from.username}` : cb.from.first_name;
    order.status = next;
    order.history.push({ status: next, at: new Date().toISOString(), by });
    await updateOrder(order);
    await answer(statusText[next]);
    const msg = customerStatusMessage(id, next);
    const customerToken = env.customerToken();
    if (msg && customerToken) await sendHtml(customerToken, order.customerTgId, msg).catch(() => undefined);
  }

  // Refresh every admin copy so all staff see the same status and buttons.
  const text = adminMessage(order.id, order.order, order.user, order.status);
  const markup = { inline_keyboard: adminKeyboard(order.id, order.status) };
  await Promise.all(
    order.adminMessages.map((m) =>
      tg(token, 'editMessageText', {
        chat_id: m.chatId,
        message_id: m.messageId,
        text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
        reply_markup: markup,
      }),
    ),
  );
  return ok();
}

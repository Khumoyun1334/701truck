import { env, tg } from './_telegram.js';

/**
 * POST /api/customer-webhook — updates of the CUSTOMER bot (set up via /api/setup).
 * Replies to any message with a welcome text and a button that opens the Mini App.
 * MINI_APP_URL overrides the app address (default: this deployment's origin).
 */

interface Update {
  message?: { chat: { id: number; type: string }; from?: { first_name?: string }; text?: string };
}

export async function POST(request: Request) {
  const token = env.customerToken();
  const secret = env.webhookSecret();
  if (!token || !secret || request.headers.get('x-telegram-bot-api-secret-token') !== secret) {
    return new Response('forbidden', { status: 403 });
  }
  const update = (await request.json().catch(() => ({}))) as Update;
  const msg = update.message;
  if (!msg || msg.chat.type !== 'private') return new Response('ok');

  const appUrl = (process.env.MINI_APP_URL || new URL(request.url).origin + '/').trim();
  const name = msg.from?.first_name ? `, ${msg.from.first_name}` : '';
  const sent = await tg(token, 'sendMessage', {
    chat_id: msg.chat.id,
    parse_mode: 'HTML',
    text: [
      `👋 Assalomu alaykum${name}!`,
      '',
      `<b>701 TRUCK — Coffee & Fast Food</b> 🚚`,
      '24/7 ochiq · yetkazib berish · naqd to\'lov',
      '',
      "Menyuni ochib, buyurtma bering. Buyurtma holati haqida shu yerga xabar yuboramiz.",
    ].join('\n'),
    reply_markup: { inline_keyboard: [[{ text: '🍔 Menyuni ochish', web_app: { url: appUrl } }]] },
  });
  if (!sent.ok) console.error('[customer-webhook] reply failed', sent.description);
  return new Response('ok');
}

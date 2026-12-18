/** Small Telegram Bot API helpers shared by the functions. */

export interface InlineButton {
  text: string;
  callback_data: string;
}

export async function tg<T = unknown>(token: string, method: string, params: Record<string, unknown>) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = (await res.json().catch(() => ({}))) as { ok?: boolean; result?: T; description?: string };
  return { ok: res.ok && data.ok === true, result: data.result, description: data.description };
}

export const sendHtml = (token: string, chatId: string | number, text: string, keyboard?: InlineButton[][]) =>
  tg<{ message_id: number; chat: { id: number } }>(token, 'sendMessage', {
    chat_id: chatId,
    text,
    parse_mode: 'HTML',
    disable_web_page_preview: true,
    ...(keyboard ? { reply_markup: { inline_keyboard: keyboard } } : {}),
  });

/** Env lookups, with the older single-bot names still accepted. */
export const env = {
  customerToken: () => process.env.CUSTOMER_BOT_TOKEN || process.env.BOT_TOKEN || '',
  adminToken: () => process.env.ADMIN_BOT_TOKEN || '',
  adminChats: () =>
    (process.env.ADMIN_CHAT_ID || process.env.ORDERS_CHAT_ID || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  webhookSecret: () => process.env.ADMIN_WEBHOOK_SECRET || '',
};

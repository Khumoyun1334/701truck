import { env, tg } from './_telegram.js';
import { storeEnabled } from './_store.js';

/**
 * GET /api/setup?key=<ADMIN_WEBHOOK_SECRET>
 * Connects the admin bot to /api/admin-webhook and reports what is configured. Safe to open again.
 */
export async function GET(request: Request) {
  try {
    return await run(request);
  } catch (e) {
    console.error('[setup]', e);
    return new Response(JSON.stringify({ ok: false, error: e instanceof Error ? `${e.name}: ${e.message}` : String(e) }, null, 2), {
      status: 500,
      headers: { 'content-type': 'application/json; charset=utf-8' },
    });
  }
}

async function run(request: Request) {
  const url = new URL(request.url);
  const secret = env.webhookSecret();
  const out = (data: unknown, status = 200) =>
    new Response(JSON.stringify(data, null, 2), { status, headers: { 'content-type': 'application/json; charset=utf-8' } });

  if (!secret || url.searchParams.get('key') !== secret) {
    return out({ ok: false, error: "key noto'g'ri yoki ADMIN_WEBHOOK_SECRET sozlanmagan" }, 403);
  }
  const adminToken = env.adminToken();
  const checks = {
    CUSTOMER_BOT_TOKEN: !!env.customerToken(),
    ADMIN_BOT_TOKEN: !!adminToken,
    ADMIN_CHAT_ID: env.adminChats().length > 0,
    redis: storeEnabled(),
  };
  if (!adminToken) return out({ ok: false, checks, error: 'ADMIN_BOT_TOKEN sozlanmagan' }, 400);

  // ?check=1 — only report the webhook state, change nothing.
  if (url.searchParams.has('check')) {
    const [me, info] = await Promise.all([
      tg<{ username: string }>(adminToken, 'getMe', {}),
      tg<Record<string, unknown>>(adminToken, 'getWebhookInfo', {}),
    ]);
    const i = info.result ?? {};
    return out({
      adminBot: me.result ? `@${me.result.username}` : me.description,
      webhookUrl: i.url || null,
      pendingUpdates: i.pending_update_count ?? null,
      lastError: i.last_error_message ?? null,
      lastErrorAt: typeof i.last_error_date === 'number' ? new Date(i.last_error_date * 1000).toISOString() : null,
      checks,
    });
  }

  // The customer bot must not point at the admin webhook (happens if the tokens were swapped once).
  const customerToken = env.customerToken();
  let customerBot: string | null = null;
  let customerWebhookRemoved = false;
  if (customerToken && customerToken !== adminToken) {
    const [cme, cinfo] = await Promise.all([
      tg<{ username: string }>(customerToken, 'getMe', {}),
      tg<{ url?: string }>(customerToken, 'getWebhookInfo', {}),
    ]);
    customerBot = cme.result ? `@${cme.result.username}` : cme.description ?? null;
    if (cinfo.result?.url?.endsWith('/api/admin-webhook')) {
      customerWebhookRemoved = (await tg(customerToken, 'deleteWebhook', { drop_pending_updates: true })).ok;
    }
  }

  const hook = await tg(adminToken, 'setWebhook', {
    url: `${url.origin}/api/admin-webhook`,
    secret_token: secret,
    allowed_updates: ['message', 'callback_query'],
    drop_pending_updates: true,
  });
  const me = await tg<{ username: string }>(adminToken, 'getMe', {});
  return out({
    ok: hook.ok,
    adminBot: me.result ? `@${me.result.username}` : me.description,
    customerBot,
    ...(customerWebhookRemoved ? { customerWebhookRemoved } : {}),
    ...(customerToken === adminToken ? { warning: 'CUSTOMER_BOT_TOKEN va ADMIN_BOT_TOKEN bir xil — ikki xil bot bo\'lishi kerak' } : {}),
    webhook: hook.ok ? `${url.origin}/api/admin-webhook` : hook.description,
    checks,
    next: hook.ok
      ? "Admin botga /start yozing — u chat ID'ingizni yuboradi. Uni ADMIN_CHAT_ID ga yozing."
      : "Telegram tokenni rad etdi. ADMIN_BOT_TOKEN to'g'ri nusxalanganini tekshiring (bo'sh joy, qo'shtirnoqsiz).",
  });
}

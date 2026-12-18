/** Tests the API functions with fake bot tokens, a mocked Telegram API and an in-memory Redis. Run: npm run test:api */
import { createServer } from 'vite';
import { createHmac } from 'node:crypto';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const vite = await createServer({ root, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const load = (p) => vite.ssrLoadModule(p);

const CUSTOMER = '111:CUSTOMER_FAKE';
const ADMIN = '222:ADMIN_FAKE';
Object.assign(process.env, {
  CUSTOMER_BOT_TOKEN: CUSTOMER, ADMIN_BOT_TOKEN: ADMIN, ADMIN_CHAT_ID: '500, -100600', ADMIN_WEBHOOK_SECRET: 'hooksecret',
  KV_REST_API_URL: 'https://redis.test', KV_REST_API_TOKEN: 'r',
});

// ── mocks ──
const kv = new Map(); const lists = new Map();
function redisCmd([c, ...a]) {
  switch (c) {
    case 'SET': kv.set(a[0], a[1]); return 'OK';
    case 'GET': return kv.get(a[0]) ?? null;
    case 'MGET': return a.map((k) => kv.get(k) ?? null);
    case 'LPUSH': lists.set(a[0], [a[1], ...(lists.get(a[0]) ?? [])]); return 1;
    case 'LRANGE': return (lists.get(a[0]) ?? []).slice(a[1], a[2] + 1);
    case 'LTRIM': case 'EXPIRE': return 1;
  }
  throw new Error('cmd ' + c);
}
let tgCalls = []; let tgFail = false; let msgId = 1;
globalThis.fetch = async (url, init) => {
  url = String(url); const body = JSON.parse(init.body);
  if (url.startsWith('https://redis.test')) {
    const out = url.endsWith('/pipeline') ? body.map((c) => ({ result: redisCmd(c) })) : { result: redisCmd(body) };
    return new Response(JSON.stringify(out));
  }
  const [, token, method] = url.match(/bot([^/]+)\/(\w+)$/);
  const bot = token === ADMIN ? 'admin' : token === CUSTOMER ? 'customer' : '?';
  tgCalls.push({ bot, method, body });
  if (tgFail && method === 'sendMessage') return new Response(JSON.stringify({ ok: false, description: 'chat not found' }), { status: 400 });
  return new Response(JSON.stringify({ ok: true, result: { message_id: msgId++, chat: { id: Number(body.chat_id) }, username: 'test_admin_bot' } }));
};

function signInit(token, user, authDate = Math.floor(Date.now() / 1000)) {
  const p = new URLSearchParams({ auth_date: String(authDate), query_id: 'AAE1', user: JSON.stringify(user) });
  const dcs = [...p.entries()].map(([k, v]) => `${k}=${v}`).sort().join('\n');
  const secret = createHmac('sha256', 'WebAppData').update(token).digest();
  p.set('hash', createHmac('sha256', secret).update(dcs).digest('hex'));
  return p.toString();
}
const user = { id: 777, first_name: 'Ali', last_name: 'Valiyev', username: 'ali_v' };
const base = () => ({
  initData: signInit(CUSTOMER, user),
  customer: { fullName: 'Ali Valiyev', phone: '+998 90 123 45 67' },
  items: [{ productId: 'big-burger', quantity: 2, price: 1 }, { productId: 'cappuccino', variantId: 'katta', quantity: 1 }],
  pickupTime: 'asap', pickupLabel: 'Iloji boricha tez (~20 daqiqa)', notes: 'Piyozsiz <b>!</b>', paymentMethod: 'cash',
  location: { lat: 41.3111, lng: 69.2797 }, address: 'Chilonzor 9, 12-uy, 3-podyezd',
});
const req = (body, headers = {}) => new Request('http://x/api', { method: 'POST', headers, body: typeof body === 'string' ? body : JSON.stringify(body) });
const res = async (r) => ({ status: r.status, data: await r.json().catch(() => null) });

let fails = 0;
const check = (name, cond, extra = '') => { console.log(`${cond ? '✓' : '✗'} ${name}${extra ? ' — ' + extra : ''}`); if (!cond) fails++; };

const { POST: orders } = await load('/api/orders.ts');
const { POST: webhook } = await load('/api/admin-webhook.ts');
const { POST: myOrders } = await load('/api/my-orders.ts');
const { GET: setup } = await load('/api/setup.ts');
const { MENU } = await load('/api/_menu.ts');

// 1. valid order
tgCalls = [];
let r = await res(await orders(req(base())));
const id = r.data?.order?.id;
const expected = MENU['big-burger'].price * 2 + MENU.cappuccino.variants.katta.price;
check('order accepted', r.status === 200 && /^701-/.test(id), `${r.status} ${id}`);
check('server price used', r.data.order.total === expected, `${r.data.order.total} = ${expected}`);
const adminMsgs = tgCalls.filter((c) => c.bot === 'admin' && c.method === 'sendMessage');
check('sent by ADMIN bot to both admin chats', adminMsgs.length === 2 && adminMsgs.map((m) => m.body.chat_id).join() === '500,-100600');
check('customer confirmation by CUSTOMER bot', tgCalls.some((c) => c.bot === 'customer' && c.body.chat_id === 777));
const m = adminMsgs[0].body;
check('maps link in message', m.text.includes('https://maps.google.com/?q=41.3111,69.2797'));
check('address in message', m.text.includes('🏠 Chilonzor 9, 12-uy, 3-podyezd'));
check('HTML escaped', m.text.includes('&lt;b&gt;'));
check('buttons: preparing + cancel', JSON.stringify(m.reply_markup.inline_keyboard[0].map((b) => b.callback_data)) === JSON.stringify([`st:${id}:preparing`, `st:${id}:cancelled`]));
console.log('\n----- admin message -----\n' + m.text + '\n-------------------------\n');

// 2. customer sees status
const statusOf = async () => (await res(await myOrders(req({ initData: signInit(CUSTOMER, user) })))).data.statuses[id];
check('my-orders: received', (await statusOf()) === 'received');

// 3. admin presses buttons
const press = (data, fromId = 500, chatId = 500, secret = 'hooksecret') =>
  webhook(req({ callback_query: { id: 'cb1', from: { id: fromId, first_name: 'Admin' }, data, message: { chat: { id: chatId }, message_id: 1 } } },
    { 'x-telegram-bot-api-secret-token': secret }));
check('webhook rejects bad secret', (await press(`st:${id}:preparing`, 500, 500, 'wrong')).status === 403);
tgCalls = []; await press(`st:${id}:preparing`, 999, 999);
check('stranger cannot change status', (await statusOf()) === 'received' && tgCalls.some((c) => c.method === 'answerCallbackQuery' && c.body.show_alert));
tgCalls = []; await press(`st:${id}:preparing`);
check('→ preparing', (await statusOf()) === 'preparing');
check('both admin messages edited', tgCalls.filter((c) => c.method === 'editMessageText').length === 2);
check('customer notified (preparing)', tgCalls.some((c) => c.bot === 'customer' && c.body.chat_id === 777 && c.body.text.includes('tayyorlanmoqda')));
await press(`st:${id}:completed`);
check('invalid jump preparing→completed ignored', (await statusOf()) === 'preparing');
tgCalls = []; await press(`st:${id}:ready`);
check('→ ready, customer told it is on the way', (await statusOf()) === 'ready' && tgCalls.some((c) => c.bot === 'customer' && c.body.text.includes('yetkazilmoqda')));
tgCalls = []; await press(`st:${id}:completed`);
const edit = tgCalls.find((c) => c.method === 'editMessageText');
check('→ completed, buttons removed', (await statusOf()) === 'completed' && edit.body.reply_markup.inline_keyboard.length === 0);

// 4. /start gives chat id
tgCalls = [];
await webhook(req({ message: { chat: { id: 4242, type: 'private' }, text: '/start' } }, { 'x-telegram-bot-api-secret-token': 'hooksecret' }));
check('/start replies with chat id', tgCalls[0]?.body.text.includes('<code>4242</code>'));

// 5. setup
tgCalls = [];
r = await res(await setup(new Request('https://701truck.vercel.app/api/setup?key=hooksecret')));
const sw = tgCalls.find((c) => c.method === 'setWebhook' && c.bot === 'admin');
check('setup sets admin webhook', r.status === 200 && sw?.bot === 'admin' && sw.body.url === 'https://701truck.vercel.app/api/admin-webhook' && sw.body.secret_token === 'hooksecret');
check('setup needs key', (await setup(new Request('https://x/api/setup?key=no'))).status === 403);

// 5b. customer bot /start
const { POST: customerHook } = await load('/api/customer-webhook.ts');
tgCalls = [];
await customerHook(new Request('https://701truck.vercel.app/api/customer-webhook', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': 'hooksecret' },
  body: JSON.stringify({ message: { chat: { id: 777, type: 'private' }, from: { first_name: 'Ali' }, text: '/start' } }) }));
const welcome = tgCalls[0];
check('customer /start → welcome with Mini App button', welcome?.bot === 'customer' && welcome.body.reply_markup.inline_keyboard[0][0].web_app.url === 'https://701truck.vercel.app/');
check('setup sets customer webhook', sw && tgCalls !== null && (await (async () => { tgCalls = []; await setup(new Request('https://701truck.vercel.app/api/setup?key=hooksecret')); return tgCalls.some((c) => c.bot === 'customer' && c.method === 'setWebhook' && c.body.url.endsWith('/api/customer-webhook')) && tgCalls.some((c) => c.bot === 'customer' && c.method === 'setChatMenuButton' && c.body.menu_button.web_app.url === 'https://701truck.vercel.app/'); })()));

// 6. rejections
const code = async (b) => (await orders(req(b))).status;
check('bad signature 401', (await code({ ...base(), initData: base().initData.replace(/hash=./, 'hash=0') })) === 401);
check('signed by admin token 401', (await code({ ...base(), initData: signInit(ADMIN, user) })) === 401);
check('expired 401', (await code({ ...base(), initData: signInit(CUSTOMER, user, Math.floor(Date.now() / 1000) - 2 * 86400) })) === 401);
check('missing variant 400', (await code({ ...base(), items: [{ productId: 'cappuccino', quantity: 1 }] })) === 400);
check('unknown product 400', (await code({ ...base(), items: [{ productId: 'pizza', quantity: 1 }] })) === 400);
check('qty 50 400', (await code({ ...base(), items: [{ productId: 'shaurma', quantity: 50 }] })) === 400);
check('bad phone 400', (await code({ ...base(), customer: { fullName: 'Ali', phone: '123' } })) === 400);
check('card payment 400', (await code({ ...base(), paymentMethod: 'card' })) === 400);
check('bad location 400', (await code({ ...base(), location: { lat: 200, lng: 0 } })) === 400);
check('no location → 400', (await code({ ...base(), location: null })) === 400);
check('bad json 400', (await code('{oops')) === 400);
tgFail = true;
check('Telegram down → 502', (await code(base())) === 502);
tgFail = false;
delete process.env.ADMIN_CHAT_ID;
check('not configured → 503', (await code(base())) === 503);

await vite.close();
console.log(fails ? `\n${fails} FAILED` : '\nAll passed');
process.exit(fails ? 1 : 0);

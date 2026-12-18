import { verifyInitData } from './_lib.js';
import { env } from './_telegram.js';
import { statusesForUser, storeEnabled } from './_store.js';
import { json } from './orders.js';

/** POST /api/my-orders { initData } → { statuses: { [orderId]: status } } for the verified Telegram user. */
export async function POST(request: Request) {
  const token = env.customerToken();
  if (!token || !storeEnabled()) return json(200, { statuses: {} });
  const body = (await request.json().catch(() => ({}))) as { initData?: string };
  const user = verifyInitData(body.initData ?? '', token);
  if (!user) return json(401, { error: 'unauthorized' });
  try {
    return json(200, { statuses: await statusesForUser(user.id) });
  } catch (e) {
    console.error('[my-orders]', e);
    return json(200, { statuses: {} });
  }
}

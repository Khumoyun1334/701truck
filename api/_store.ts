import { redis, redisConfigured, redisPipeline } from './_redis.js';
import type { Status, StoredOrder } from './_lib.js';

/** Order storage in Upstash Redis. Orders are kept for 60 days. */
const TTL = 60 * 24 * 3600;
const orderKey = (id: string) => `701:order:${id}`;
const userKey = (tgId: number) => `701:user:${tgId}:orders`;

export const storeEnabled = redisConfigured;

export async function saveOrder(o: StoredOrder) {
  await redisPipeline([
    ['SET', orderKey(o.id), JSON.stringify(o), 'EX', TTL],
    ['LPUSH', userKey(o.customerTgId), o.id],
    ['LTRIM', userKey(o.customerTgId), 0, 49],
    ['EXPIRE', userKey(o.customerTgId), TTL],
  ]);
}

export async function getOrder(id: string): Promise<StoredOrder | null> {
  const raw = await redis<string | null>(['GET', orderKey(id)]);
  return raw ? (JSON.parse(raw) as StoredOrder) : null;
}

export async function updateOrder(o: StoredOrder) {
  await redis(['SET', orderKey(o.id), JSON.stringify(o), 'KEEPTTL']);
}

/** Current statuses of a customer's orders: { id: status }. */
export async function statusesForUser(tgId: number): Promise<Record<string, Status>> {
  const ids = await redis<string[]>(['LRANGE', userKey(tgId), 0, 49]);
  if (!ids.length) return {};
  const raws = await redis<(string | null)[]>(['MGET', ...ids.map(orderKey)]);
  const out: Record<string, Status> = {};
  raws.forEach((raw, i) => {
    if (raw) out[ids[i]] = (JSON.parse(raw) as StoredOrder).status;
  });
  return out;
}

/**
 * Minimal Upstash Redis REST client (no dependency).
 * Vercel's Upstash integration sets KV_REST_API_URL / KV_REST_API_TOKEN;
 * UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN also work.
 */
type Cmd = (string | number)[];

function config() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ''), token } : null;
}

export const redisConfigured = () => config() !== null;

async function call<T>(path: string, body: unknown): Promise<T> {
  const c = config();
  if (!c) throw new Error('Redis is not configured');
  const res = await fetch(`${c.url}${path}`, {
    method: 'POST',
    headers: { authorization: `Bearer ${c.token}`, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Redis HTTP ${res.status}`);
  return (await res.json()) as T;
}

export async function redis<T = unknown>(cmd: Cmd): Promise<T> {
  const r = await call<{ result?: T; error?: string }>('', cmd);
  if (r.error) throw new Error(r.error);
  return r.result as T;
}

export async function redisPipeline<T = unknown>(cmds: Cmd[]): Promise<T[]> {
  const r = await call<{ result?: T; error?: string }[]>('/pipeline', cmds);
  return r.map((x) => {
    if (x.error) throw new Error(x.error);
    return x.result as T;
  });
}

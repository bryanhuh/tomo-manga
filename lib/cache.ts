import { Redis } from "@upstash/redis";

let redis: Redis | null = null;

function getRedis(): Redis | null {
  if (!process.env.UPSTASH_REDIS_REST_URL) return null;
  if (!redis) {
    redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL!,
      token: process.env.UPSTASH_REDIS_REST_TOKEN!,
    });
  }
  return redis;
}

export async function cached<T>(
  fn: () => Promise<T>,
  key: string,
  ttlSeconds: number
): Promise<T> {
  const r = getRedis();
  if (r) {
    const hit = await r.get<T>(key);
    if (hit !== null) return hit;
  }
  const value = await fn();
  if (r) await r.set(key, value, { ex: ttlSeconds });
  return value;
}

export async function invalidate(pattern: string) {
  const r = getRedis();
  if (!r) return;
  const keys = await r.keys(pattern);
  if (keys.length) await r.del(...keys);
}

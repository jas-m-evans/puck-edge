/**
 * Thin cache wrapper using Upstash Redis.
 * Falls back gracefully to no-cache if Redis is not configured.
 *
 * In development (USE_MOCK_PROVIDER=true), caching is bypassed entirely.
 */

let redis: import('@upstash/redis').Redis | null = null

async function getRedis() {
  if (redis) return redis

  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN

  if (!url || !token) return null

  const { Redis } = await import('@upstash/redis')
  redis = new Redis({ url, token })
  return redis
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  const client = await getRedis()
  if (!client) return null
  try {
    return await client.get<T>(key)
  } catch {
    return null
  }
}

export async function cacheSet<T>(key: string, value: T, ttlSeconds = 86400): Promise<void> {
  const client = await getRedis()
  if (!client) return
  try {
    await client.set(key, value, { ex: ttlSeconds })
  } catch {
    // Non-critical — log in production monitoring
  }
}

export function scheduleCacheKey(start: string, end: string): string {
  return `schedule:${start}:${end}`
}

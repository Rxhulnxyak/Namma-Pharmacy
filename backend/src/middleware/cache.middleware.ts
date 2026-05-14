import { Request, Response, NextFunction } from 'express';

// Try to import Redis - gracefully fail if not configured
let redis: any = null;

try {
  if (
    process.env.UPSTASH_REDIS_REST_URL &&
    process.env.UPSTASH_REDIS_REST_TOKEN &&
    process.env.UPSTASH_REDIS_REST_URL !==
      'your_upstash_url_here'
  ) {
    const { Redis } = require('@upstash/redis');
    redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.UPSTASH_REDIS_REST_TOKEN,
    });
    console.log('✅ Redis cache connected');
  } else {
    console.log(
      '⚠️  Redis not configured - ' +
      'cache disabled, running without cache'
    );
  }
} catch (err) {
  console.log('⚠️  Redis unavailable - cache disabled');
}

// ── CACHE MIDDLEWARE ───────────────────────────────

export const cache = (
  ttlSeconds: number = 60,
  keyGenerator?: (req: Request) => string
) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    // Only cache GET requests
    if (req.method !== 'GET') return next();

    // If Redis not available skip cache
    if (!redis) return next();

    const key = keyGenerator
      ? keyGenerator(req)
      : `cache:${req.originalUrl}`;

    try {
      const cached = await redis.get(key);
      if (cached) {
        res.setHeader('X-Cache', 'HIT');
        return res.json(cached);
      }
    } catch (err) {
      // Cache miss or error - continue normally
    }

    // Intercept response to cache it
    const originalJson = res.json.bind(res);
    res.json = (data: any) => {
      // Only cache successful responses
      if (res.statusCode === 200 && data?.success) {
        if (redis) {
          redis.setex(key, ttlSeconds, data)
            .catch(() => {});
        }
      }
      res.setHeader('X-Cache', 'MISS');
      return originalJson(data);
    };

    next();
  };
};

// ── INVALIDATE CACHE ───────────────────────────────

export const invalidateCache = async (
  patterns: string[]
): Promise<void> => {
  if (!redis) return;
  for (const pattern of patterns) {
    try {
      await redis.del(pattern);
    } catch {}
  }
};

// ── USER CACHE KEY HELPER ──────────────────────────

export const userCacheKey = (
  req: Request,
  prefix: string
): string => {
  const userId = (req as any).user?._id || 'guest';
  return `cache:${prefix}:${userId}`;
};

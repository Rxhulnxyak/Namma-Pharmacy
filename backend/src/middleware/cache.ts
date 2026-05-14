import { Request, Response, NextFunction } from 'express';
import { redisClient, isRedisAvailable } from '../config/redis';
import crypto from 'crypto';
import { logger } from '../utils/logger';

/**
 * Simple hash for request query/body to use in cache key
 */
const hash = (data: any) => {
  return crypto.createHash('md5').update(JSON.stringify(data)).digest('hex');
};

/**
 * Enterprise Caching Middleware
 * - Cache key = pharmacy:{prefix || path}:{hash(query)}
 * - Sets X-Cache: HIT/MISS headers
 * - Graceful degradation if Redis is unavailable
 */
export const cache = (ttlSeconds: number, keyPrefix?: string) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!isRedisAvailable()) {
      return next();
    }

    // Only cache GET requests
    if (req.method !== 'GET') {
      return next();
    }

    const userObj = (req as any).user;
    const userId = userObj?._id?.toString() || userObj?.id || userObj?.userId || 'guest';
    const key = `pharmacy:${keyPrefix || req.path}:${userId}:${hash(req.query)}`;

    logger.debug(`[CacheMiddleware] Checking key: ${key} (User: ${userId})`);

    try {
      const cachedResponse = await redisClient.get(key);

      if (cachedResponse) {
        res.setHeader('X-Cache', 'HIT');
        logger.debug(`Cache HIT: ${key}`);
        return res.json(JSON.parse(cachedResponse));
      }

      // Intercept res.json to store the result
      const originalJson = res.json.bind(res);
      res.json = (body: any) => {
        if (res.statusCode === 200) {
          redisClient.setex(key, ttlSeconds, JSON.stringify(body))
            .catch((err) => logger.error('Redis Set Error:', err));
        }
        res.setHeader('X-Cache', 'MISS');
        return originalJson(body);
      };

      next();
    } catch (error: any) {
      logger.error('Cache Middleware Error:', error.message);
      next();
    }
  };
};

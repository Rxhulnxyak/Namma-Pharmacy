import { Request, Response, NextFunction } from 'express';
import { redisClient, isRedisAvailable } from '../config/redis';
import { logger } from './logger';

/**
 * Invalidates all keys matching a prefix pattern
 */
export const invalidateByPrefix = async (prefix: string) => {
  if (!isRedisAvailable()) return;
  
  try {
    const keys = await redisClient.keys(`pharmacy:${prefix}:*`);
    if (keys.length > 0) {
      await redisClient.del(...keys);
      logger.info(`🗑️ Invalidated ${keys.length} keys for prefix: ${prefix}`);
    }
  } catch (error: any) {
    logger.error('Invalidate Prefix Error:', error.message);
  }
};

/**
 * Invalidates a specific key
 */
export const invalidateByKey = async (key: string) => {
  if (!isRedisAvailable()) return;
  try {
    await redisClient.del(`pharmacy:${key}`);
  } catch (error: any) {
    logger.error('Invalidate Key Error:', error.message);
  }
};

/**
 * Middleware to auto-invalidate cache prefixes on successful write
 */
export const invalidateOnWrite = (prefixes: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const originalJson = res.json.bind(res);

    res.json = (body: any) => {
      // Only invalidate if the request was successful
      if (res.statusCode >= 200 && res.statusCode < 300) {
        prefixes.forEach(prefix => {
          invalidateByPrefix(prefix).catch(err => logger.error(err));
        });
      }
      return originalJson(body);
    };

    next();
  };
};

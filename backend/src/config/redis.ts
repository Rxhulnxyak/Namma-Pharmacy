import Redis from 'ioredis';
import { logger } from '../utils/logger';

const redisHost = process.env.REDIS_HOST || 'localhost';
const redisPort = parseInt(process.env.REDIS_PORT || '6379');
const redisPassword = process.env.REDIS_PASSWORD;
const isUpstash = process.env.REDIS_URL?.includes('upstash') || false;

/**
 * Enterprise Redis Client
 * - Supports Upstash/TLS
 * - Exponential backoff retry strategy
 * - Graceful degradation (doesn't crash on error)
 */
export const redisClient = process.env.REDIS_URL 
  ? new Redis(process.env.REDIS_URL, {
      tls: process.env.REDIS_URL.includes('rediss://') || isUpstash ? { rejectUnauthorized: false } : undefined,
      maxRetriesPerRequest: 5,
      retryStrategy: (times: number) => {
        if (times > 5) {
          logger.error(`❌ Redis connection failed after ${times} attempts. Stopping retries.`);
          return null;
        }
        return Math.min(times * 100, 3000);
      },
      reconnectOnError: (err) => {
        const targetError = 'READONLY';
        if (err.message.includes(targetError)) return true;
        return false;
      }
    })
  : new Redis({
      host: redisHost,
      port: redisPort,
      password: redisPassword,
      maxRetriesPerRequest: 5,
      retryStrategy: (times: number) => {
        if (times > 5) return null;
        return Math.min(times * 100, 3000);
      },
    });

redisClient.on('connect', () => {
  logger.info('🚀 Redis connected');
});

redisClient.on('error', (error: any) => {
  logger.error('⚠️ Redis Error:', error.message);
});

export const isRedisAvailable = () => redisClient.status === 'ready';

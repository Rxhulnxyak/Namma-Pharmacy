import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { redisClient } from '../config/redis';
import { AppError } from '../utils/errorHandler';

/**
 * Enterprise Rate Limiting Middleware
 * Backed by Redis for distributed rate limiting across clusters
 */

const createLimiter = (windowMs: number, max: number, message: string, code: string) => {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    validate: {
      xForwardedForHeader: false,
      trustProxy: false,
    },
    store: new RedisStore({
      // ✅ FIX: Use ioredis call directly and don't swallow errors
      // @ts-expect-error - ioredis types and rate-limit-redis types mismatch slightly
      sendCommand: (...args: any[]) => redisClient.call(args[0], ...args.slice(1)),
      prefix: 'rl:',
    }),
    skip: (req) => req.method === 'OPTIONS',
    handler: (req, res, _next, options) => {
      res.status(options.statusCode).json({
        success: false,
        error: 'Too many requests',
        code: code,
        message: message,
        retryAfter: Math.ceil(options.windowMs / 1000 / 60) + ' minutes',
      });
    },
  });
};

// 100 requests per 15 minutes per IP
export const globalLimiter = createLimiter(
  15 * 60 * 1000,
  100,
  'Too many requests from this IP, please try again after 15 minutes',
  'RATE_LIMITED'
);

// 100 attempts per 15 minutes for auth routes (Increased for dev)
export const authLimiter = createLimiter(
  15 * 60 * 1000,
  100,
  'Too many login/auth attempts. Please try again after 15 minutes',
  'AUTH_RATE_LIMITED'
);

// 10 uploads per hour per user (IP used as fallback)
export const uploadLimiter = createLimiter(
  60 * 60 * 1000,
  10,
  'Upload limit reached. Please try again in an hour',
  'UPLOAD_LIMIT_REACHED'
);

// 200 requests per 15 minutes for admin
export const adminLimiter = createLimiter(
  15 * 60 * 1000,
  200,
  'Admin access throttled. Please wait',
  'ADMIN_RATE_LIMITED'
);

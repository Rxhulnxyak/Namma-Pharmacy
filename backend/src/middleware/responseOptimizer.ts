import { Request, Response, NextFunction } from 'express';

/**
 * Enterprise Response Optimization Middleware
 * - Manages Cache-Control and ETag headers
 */
export const responseOptimizer = (req: Request, res: Response, next: NextFunction) => {
  // 1. Enable ETags for GET requests
  if (req.method === 'GET') {
    res.set('ETag', 'strong');
  }

  // 2. Set Cache-Control based on route type
  const url = req.originalUrl;

  if (url.includes('/api/medicines') || url.includes('/api/categories')) {
    // Static-ish data: Cache for 5 minutes
    res.set('Cache-Control', 'public, max-age=300');
  } else if (url.includes('/api/user')) {
    // User sensitive data: No cache
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  } else if (url.includes('/api/admin')) {
    // Admin data: No cache
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  } else {
    // Default: Short cache or revalidate
    res.set('Cache-Control', 'no-cache');
  }

  next();
};

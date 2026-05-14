import compression from 'compression';
import { Request, Response } from 'express';

/**
 * Enterprise Response Compression Middleware
 * - Uses Gzip/Deflate for text-based responses
 * - Balances CPU usage vs bundle size (Level 6)
 */
export const compressionMiddleware = compression({
  level: 6,
  threshold: 1024, // Only compress responses > 1KB
  filter: (req: Request, res: Response) => {
    if (req.headers['x-no-compression']) {
      return false;
    }
    // Default filter logic (includes json, text, etc.)
    return compression.filter(req, res);
  },
});

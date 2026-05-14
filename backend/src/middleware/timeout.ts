import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errorHandler';

/**
 * Enterprise Request Timeout Middleware
 * - Enforces time limits on requests to prevent hanging processes
 */
export const timeoutMiddleware = (seconds: number) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const timeoutId = setTimeout(() => {
      if (!res.headersSent) {
        // Log timeout
        console.error(`⏰ Request Timeout: ${req.method} ${req.originalUrl}`);
        
        res.status(408).json({
          success: false,
          error: 'Request timeout',
          code: 'TIMEOUT',
          message: `The server took too long to respond (Limit: ${seconds}s).`
        });
        
        // Note: We can't easily kill the actual processing thread in JS,
        // but we can ensure the connection is closed and subsequent errors are ignored.
      }
    }, seconds * 1000);

    // Clear timeout when response is finished or connection closed
    res.on('finish', () => clearTimeout(timeoutId));
    res.on('close', () => clearTimeout(timeoutId));

    next();
  };
};

/**
 * Specific timeout for file uploads
 */
export const uploadTimeout = timeoutMiddleware(120);

/**
 * Global API timeout
 */
export const globalTimeout = timeoutMiddleware(30);

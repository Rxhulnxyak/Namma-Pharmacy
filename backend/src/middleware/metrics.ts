import { Request, Response, NextFunction } from 'express';
import logger from '../utils/logger';

interface RouteMetrics {
  count: number;
  totalTime: number;
  errors: number;
}

const metrics: Record<string, RouteMetrics> = {};

/**
 * Performance Tracking Middleware
 * - Tracks request counts, latencies, and error rates per route
 * - Logs slow requests (> 1s)
 */
export const metricsMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  const route = `${req.method} ${req.route?.path || req.path}`;

  if (!metrics[route]) {
    metrics[route] = { count: 0, totalTime: 0, errors: 0 };
  }

  res.on('finish', () => {
    const duration = Date.now() - start;
    
    metrics[route].count++;
    metrics[route].totalTime += duration;

    if (res.statusCode >= 400) {
      metrics[route].errors++;
    }

    // Heavy logging for slow requests
    if (duration > 1000) {
      logger.warn('Slow request detected', {
        requestId: req.id,
        route,
        duration,
        statusCode: res.statusCode,
        userId: (req as any).user?._id,
      });
    }
  });

  next();
};

/**
 * Aggregated Metrics getter
 */
export const getMetrics = () => {
  const report: any[] = [];
  
  for (const [route, data] of Object.entries(metrics)) {
    report.push({
      route,
      requestCount: data.count,
      avgResponseTime: (data.totalTime / data.count).toFixed(2) + 'ms',
      errorRate: ((data.errors / data.count) * 100).toFixed(2) + '%',
      totalErrors: data.errors
    });
  }

  return report;
};

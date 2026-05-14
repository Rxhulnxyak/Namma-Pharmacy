import { Schema } from 'mongoose';
import logger from '../utils/logger';

/**
 * Mongoose Query Logging Plugin
 * - Logs slow queries (> 100ms)
 * - Logs failed queries
 */
export const queryLogger = (schema: Schema) => {
  // Add a pre-hook for all query types
  schema.pre(['find', 'findOne', 'findOneAndUpdate', 'countDocuments', 'aggregate'] as any, function (next) {
    (this as any)._startTime = Date.now();
    next();
  });

  // Add a post-hook
  schema.post(['find', 'findOne', 'findOneAndUpdate', 'countDocuments', 'aggregate'] as any, function (res: any, next: any) {
    const start = (this as any)._startTime;
    if (start) {
      const duration = Date.now() - start;
      if (duration > 100) {
        logger.warn('Slow MongoDB Query', {
          duration: `${duration}ms`,
          collection: this.collection?.name || (this as any)._collection?.name,
          op: (this as any).op,
          filter: (this as any)._conditions,
        });
      }
    }
    next();
  });

  // Track errors
  schema.post(['find', 'findOne', 'findOneAndUpdate', 'countDocuments', 'aggregate'] as any, function (error: any, res: any, next: any) {
    if (error) {
      logger.error('MongoDB Query Failed', {
        errorMessage: error.message,
        collection: (this as any).collection?.name,
        op: (this as any).op,
      });
    }
    next(error);
  });
};

import { orderQueue, emailQueue, addJob } from './queueManager';
import Product from '../models/Product.model';
import { logger } from '../utils/logger';

/**
 * Enterprise Job Scheduler
 * Handles recurring and cleanup tasks
 */
export const initScheduler = () => {
  logger.info('⏰ Initializing Job Scheduler...');

  // 1. Auto-cancel stale pending orders (Every day at 2 AM)
  orderQueue.add('AUTO_CANCEL_PENDING', {}, {
    repeat: { cron: '0 2 * * *' },
    jobId: 'daily-stale-cleanup'
  });

  // 2. Check low stock medicines (Every 6 hours)
  const stockCheckJob = async () => {
    const lowStock = await Product.find({ 
      isActive: true, 
      stockQuantity: { $lt: 10 } 
    }).limit(10);

    for (const item of lowStock) {
      await addJob(emailQueue, 'LOW_STOCK_ALERT', {
        to: process.env.PHARMACY_EMAIL || 'admin@nexus.com',
        data: { name: item.name, stock: item.stockQuantity }
      });
    }
  };

  // Run initial check and schedule
  setInterval(stockCheckJob, 6 * 60 * 60 * 1000);

  // 3. Clean completed jobs (Every hour)
  const cleanQueues = async () => {
    const queues = [orderQueue, emailQueue];
    for (const q of queues) {
      await q.clean(24 * 60 * 60 * 1000, 'completed');
    }
  };
  
  setInterval(cleanQueues, 3600000);
};

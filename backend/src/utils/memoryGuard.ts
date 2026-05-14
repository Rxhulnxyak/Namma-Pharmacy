import { logger } from './logger';

/**
 * Enterprise Memory Guard
 * - Checks memory usage every 30 seconds
 * - Logs warning at 512MB
 * - Triggers graceful restart at 768MB
 */
export const startMemoryGuard = (thresholdWarningMB = 512, thresholdCriticalMB = 768) => {
  logger.info(`💾 Memory guard active (Limits: ${thresholdWarningMB}MB / ${thresholdCriticalMB}MB)`);

  setInterval(() => {
    const mem = process.memoryUsage();
    const heapUsedMB = Math.round(mem.heapUsed / 1024 / 1024);
    const heapTotalMB = Math.round(mem.heapTotal / 1024 / 1024);
    const rssMB = Math.round(mem.rss / 1024 / 1024);

    if (heapUsedMB > thresholdCriticalMB) {
      logger.error(`💥 CRITICAL MEMORY LEAK: ${heapUsedMB}MB used! Triggering worker restart...`);
      logger.error(`Stats: RSS: ${rssMB}MB, Total Heap: ${heapTotalMB}MB`);
      
      // Trigger graceful restart of THIS worker
      process.emit('SIGTERM');
      
      // Force exit if shutdown hangs
      setTimeout(() => process.exit(1), 10000);
    } 
    else if (heapUsedMB > thresholdWarningMB) {
      logger.warn(`⚠️ Memory Warning: ${heapUsedMB}MB used / ${thresholdWarningMB}MB threshold`);
      logger.warn(`Stats: RSS: ${rssMB}MB, Total Heap: ${heapTotalMB}MB`);
    }
  }, 30000); // Check every 30 seconds
};

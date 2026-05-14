import { logger } from './logger';

/**
 * Enterprise Exception Guards
 * - Caught uncaught exceptions and triggers graceful shutdown
 * - Logs unhandled rejections without killing the process
 */
export const setupErrorGuards = () => {
  process.on('uncaughtException', (error: Error) => {
    logger.error('💥 UNCAUGHT EXCEPTION! Shutting down...');
    logger.error(error.stack || error.message);
    
    // Attempt graceful shutdown if possible, but force exit if it fails
    // Note: The global shutdown handler is registered in index/server.ts
    // We emit a SIGTERM to trigger it
    process.emit('SIGTERM');
    
    // Ensure we exit even if shutdown handler hangs
    setTimeout(() => {
      logger.error('Force exiting after uncaught exception timeout.');
      process.exit(1);
    }, 5000);
  });

  process.on('unhandledRejection', (reason: any, promise: Promise<any>) => {
    logger.warn('⚠️ UNHANDLED REJECTION at:', promise);
    logger.warn('Reason:', reason?.stack || reason?.message || reason);
    // Do NOT exit on unhandled rejection in production as per user requirement
  });

  logger.info('🛡️ Exception guards active');
};

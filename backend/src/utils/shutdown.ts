import { Server } from 'http';
import mongoose from 'mongoose';
import { redisClient } from '../config/redis';
import { logger } from './logger';

/**
 * Enterprise Graceful Shutdown Handler
 * - Stops accepting new connections
 * - Waits for active requests (max 30s)
 * - Closes DB & Redis connections cleanly
 */
export const handleGracefulShutdown = (server: Server, serviceName: string = 'Server') => {
  const shutdown = async (signal: string) => {
    logger.info(`🛑 ${signal} received. Starting graceful shutdown of ${serviceName}...`);

    // 1. Stop accepting new requests
    server.close(() => {
      logger.info('🏁 HTTP server closed.');
    });

    // 2. Set a timeout to force exit if requests take too long
    const forceExitTimeout = setTimeout(() => {
      logger.error('⚠️ Could not close connections in time, forceful exit.');
      process.exit(1);
    }, 30000);

    try {
      // 3. Close MongoDB
      if (mongoose.connection.readyState !== 0) {
        await mongoose.connection.close();
        logger.info('🔌 MongoDB connection closed.');
      }

      // 4. Close Redis
      await redisClient.quit();
      logger.info('🔌 Redis connection closed.');

      clearTimeout(forceExitTimeout);
      logger.info('✅ Graceful shutdown completed.');
      process.exit(0);
    } catch (err: any) {
      logger.error(`❌ Error during shutdown: ${err.message}`);
      process.exit(1);
    }
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGUSR2', () => shutdown('SIGUSR2')); // Nodemon restart
};

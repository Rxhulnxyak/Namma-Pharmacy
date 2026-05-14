import mongoose from 'mongoose';
import { logger } from '../utils/logger';
import queryTimeoutPlugin from '../middleware/dbTimeout';
import { queryLogger } from '../plugins/queryLogger';

// Apply global plugins
mongoose.plugin(queryTimeoutPlugin);
mongoose.plugin(queryLogger);

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  logger.error('❌ MONGODB_URI is not defined in environment variables');
  process.exit(1);
}

const connectionOptions: mongoose.ConnectOptions = {
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
  maxPoolSize: 10,
  minPoolSize: 2,
};

let retryCount = 0;
const MAX_RETRY_DELAY = 60000;

/**
 * Enterprise MongoDB Connection Manager
 * - Robust connection options
 * - Exponential backoff auto-reconnect
 * - Latency heartbeat monitoring
 */
export const connectDB = async (): Promise<void> => {
  try {
    await mongoose.connect(MONGODB_URI, connectionOptions);
    retryCount = 0; // Reset on success
  } catch (error: any) {
    const delay = Math.min(Math.pow(2, retryCount) * 1000, MAX_RETRY_DELAY);
    const jitter = Math.random() * 1000;
    const finalDelay = delay + jitter;

    logger.error(`❌ MongoDB connection failed: ${error.message}`);
    logger.info(`🔄 Retrying in ${Math.round(finalDelay / 1000)}s... (Attempt ${retryCount + 1})`);
    
    retryCount++;
    await new Promise((resolve) => setTimeout(resolve, finalDelay));
    return connectDB();
  }
};

// Monitor Connection Events
mongoose.connection.on('connected', () => {
  logger.info('🚀 MongoDB connected successfully');
});

mongoose.connection.on('error', (err) => {
  logger.error('⚠️ MongoDB Error:', err.message);
});

mongoose.connection.on('disconnected', () => {
  logger.warn('⚠️ MongoDB disconnected');
});

mongoose.connection.on('reconnected', () => {
  logger.info('♻️ MongoDB reconnected');
});

// Heartbeat Monitoring
setInterval(async () => {
  if (mongoose.connection.readyState === 1) {
    const start = Date.now();
    try {
      await mongoose.connection.db?.admin().ping();
      const latency = Date.now() - start;
      if (latency > 200) {
        logger.warn(`🐢 High DB Latency: ${latency}ms`);
      }
    } catch (err: any) {
      logger.error('❌ DB Heartbeat failed:', err.message);
    }
  }
}, 30000);

export const disconnectDB = async () => {
  await mongoose.connection.close();
  logger.info('🔌 MongoDB disconnected cleanly');
};

export const getConnectionStatus = () => ({
  status: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  poolSize: mongoose.connection.getClient().options.maxPoolSize,
});

export default connectDB;

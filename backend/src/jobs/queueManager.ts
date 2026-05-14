import Queue from 'bull';
import { redisClient } from '../config/redis';
import { logger } from '../utils/logger';

// Job Options
export const defaultJobOptions: Queue.JobOptions = {
  attempts: 3,
  backoff: {
    type: 'exponential',
    delay: 2000,
  },
  removeOnComplete: 100,
  removeOnFail: 50,
};

import Redis from 'ioredis';

// Redis Config for Bull (Ensures TLS and stability for Upstash)
const getRedisClient = () => {
  const isUpstash = process.env.REDIS_URL?.includes('upstash') || false;
  
  return process.env.REDIS_URL 
    ? new Redis(process.env.REDIS_URL, {
        maxRetriesPerRequest: 5,
        enableReadyCheck: false,
        tls: isUpstash ? { rejectUnauthorized: false } : undefined,
        retryStrategy: (times: number) => (times > 5 ? null : Math.min(times * 100, 3000)),
      })
    : new Redis({
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
        password: process.env.REDIS_PASSWORD,
        maxRetriesPerRequest: 5,
        enableReadyCheck: false,
        retryStrategy: (times: number) => (times > 5 ? null : Math.min(times * 100, 3000)),
      });
};

const client = getRedisClient();
const subscriber = getRedisClient();

const queueOptions = {
  createClient: (type: string) => {
    switch (type) {
      case 'client': return client;
      case 'subscriber': return subscriber;
      default: return getRedisClient();
    }
  }
};

// Initialize Queues
export const emailQueue = new Queue('email-queue', queueOptions as any);
export const notificationQueue = new Queue('notification-queue', queueOptions as any);
export const orderQueue = new Queue('order-queue', queueOptions as any);
export const prescriptionQueue = new Queue('prescription-queue', queueOptions as any);

/**
 * Add job to any queue with type-safety and error logging
 */
export const addJob = async (queue: Queue.Queue, type: string, data: any, options: Queue.JobOptions = {}) => {
  try {
    const job = await queue.add(type, data, { ...defaultJobOptions, ...options });
    logger.info(`📝 Job added: ${queue.name} | Type: ${type} | ID: ${job.id}`);
    return job;
  } catch (error: any) {
    logger.error(`❌ Failed to add job to ${queue.name}: ${error.message}`);
    throw error;
  }
};

// Log queue errors
[emailQueue, notificationQueue, orderQueue, prescriptionQueue].forEach(q => {
  q.on('error', (error) => {
    logger.error(`🚨 Queue Error (${q.name}): ${error.message}`);
  });
  
  q.on('failed', (job, error) => {
    logger.error(`❌ Job Failed (${q.name}) | ID: ${job.id} | Type: ${job.name} | Error: ${error.message}`);
  });
});

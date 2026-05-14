import dotenv from 'dotenv';
dotenv.config();

import { startCluster } from './cluster';
import { setupErrorGuards } from './utils/errorGuard';
import { startMemoryGuard } from './utils/memoryGuard';
import { handleGracefulShutdown } from './utils/shutdown';
import { connectDB } from './config/database';
import { addIndexes } from './migrations/addIndexes';
import { startServer } from './server';
import { seedPharmacySettings } from './utils/seedSettings';
import { logger } from './utils/logger';
import { processEmailJobs } from './jobs/processors/emailProcessor';
import { processNotificationJobs } from './jobs/processors/notificationProcessor';
import { processOrderJobs } from './jobs/processors/orderProcessor';
import { initScheduler } from './jobs/scheduler';

/**
 * Enterprise Application Entry Point
 * 1. Setup global guards
 * 2. Start cluster (Master process)
 * 3. Each worker initializes services and starts Express
 */

// 1. Setup global guards for master and workers
setupErrorGuards();

const workerTask = async () => {
  try {
    // a. Connect to Database
    await connectDB();
    
    // b. Run background migrations
    await addIndexes();
    await seedPharmacySettings();

    // c. Start the Express server
    const server = await startServer();
    
    // d. Initialize services
    startMemoryGuard();
    handleGracefulShutdown(server, 'Nexus Pharmacy API');

    // e. Initialize background jobs
    processEmailJobs();
    processNotificationJobs();
    processOrderJobs();
    initScheduler();

    logger.info(`👷 Server fully initialized (PID: ${process.pid})`);
  } catch (error: any) {
    console.error('💥 Initialization failed:', error.message);
    process.exit(1);
  }
};

// 2. Start the cluster only in production
if (process.env.NODE_ENV === 'production') {
  startCluster(workerTask);
} else {
  workerTask();
}

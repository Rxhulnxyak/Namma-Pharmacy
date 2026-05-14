import cluster from 'cluster';
import os from 'os';
import { logger } from './utils/logger';

const numCPUs = os.cpus().length;

/**
 * Enterprise-grade Cluster Mode
 * - Forks workers equal to CPU cores
 * - Tracks worker health
 * - Restarts crashed workers with exponential backoff
 */
export const startCluster = (workerTask: () => void) => {
  if (cluster.isPrimary) {
    console.log(`🚀 Master Process ${process.pid} is running`);
    console.log(`📢 Forking ${numCPUs} workers...\n`);

    // Track restart counts per worker for exponential backoff
    const restartAttempts: Record<number, number> = {};

    const forkWorker = () => {
      const worker = cluster.fork();
      
      worker.on('online', () => {
        console.log(`✅ Worker ${worker.process.pid} is online`);
        restartAttempts[worker.id] = 0; // Reset attempts on successful start
      });
    };

    // Initial fork
    for (let i = 0; i < numCPUs; i++) {
      forkWorker();
    }

    cluster.on('exit', (worker, code, signal) => {
      const pid = worker.process.pid;
      console.error(`❌ Worker ${pid} died (ID: ${worker.id}) | Code: ${code} | Signal: ${signal}`);
      
      const attempts = (restartAttempts[worker.id] || 0) + 1;
      restartAttempts[worker.id] = attempts;

      // Exponential backoff: 1s, 2s, 4s... max 30s
      const delay = Math.min(Math.pow(2, attempts - 1) * 1000, 30000);
      
      console.log(`🔄 Restarting worker in ${delay}ms (Attempt ${attempts})...`);
      
      setTimeout(() => {
        forkWorker();
      }, delay);
    });

  } else {
    // This is a worker process
    workerTask();
  }
};

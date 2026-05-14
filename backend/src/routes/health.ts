import express, { Request, Response } from 'express';
import mongoose from 'mongoose';
import os from 'os';

const router = express.Router();

/**
 * Enterprise Health Diagnostics
 * Returns 503 if DB is disconnected
 */
router.get('/', async (req: Request, res: Response) => {
  const mem = process.memoryUsage();
  const dbConnected = mongoose.connection.readyState === 1;
  const startPing = Date.now();
  
  let latencyMs = -1;
  if (dbConnected) {
    try {
      await mongoose.connection.db?.admin().ping();
      latencyMs = Date.now() - startPing;
    } catch {}
  }

  const status = dbConnected && latencyMs < 500 ? 'ok' : (dbConnected ? 'degraded' : 'down');
  
  res.status(status === 'down' ? 503 : 200).json({
    status,
    timestamp: new Date().toISOString(),
    uptime: Math.round(process.uptime()),
    db: {
      connected: dbConnected,
      latencyMs,
      poolSize: mongoose.connection.getClient().options.maxPoolSize,
    },
    memory: {
      heapUsed: `${Math.round(mem.heapUsed / 1024 / 1024)}MB`,
      heapTotal: `${Math.round(mem.heapTotal / 1024 / 1024)}MB`,
      rss: `${Math.round(mem.rss / 1024 / 1024)}MB`,
    },
    system: {
      load: os.loadavg(),
      freeMem: `${Math.round(os.freemem() / 1024 / 1024 / 1024)}GB`,
    },
    worker: {
      pid: process.pid,
    }
  });
});

export default router;

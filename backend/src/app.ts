import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import hpp from 'hpp';

import { globalLimiter, authLimiter, adminLimiter } from './middleware/rateLimiter';
import { compressionMiddleware } from './middleware/compression';
import { globalTimeout } from './middleware/timeout';
import { responseOptimizer } from './middleware/responseOptimizer';
import { requestId } from './middleware/requestId';
import { metricsMiddleware } from './middleware/metrics';
import { errorHandler } from './middleware/errorHandler';
import logger, { httpLogStream } from './utils/logger';

import { v2 as cloudinary } from 'cloudinary';
import path from 'path';
import fs from 'fs';
import routes from './routes';

const app = express();

// ── HEALTH CHECK (TOP LEVEL TO AVOID REDIRECTS) ──
app.get(['/v1/health', '/api/health', '/health'], (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// DEBUG REQUEST LOGGER
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} - ${req.ip}`);
  next();
});

// Ensure uploads directory exists for local fallback
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// Cloudinary Config
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
if (!cloudName || cloudName === 'your_cloud_name') {
  console.warn('⚠️ Cloudinary not configured - images will not be saved');
} else {
  console.log('✅ Cloudinary configured:', cloudName);
}

// Raw body parser for webhooks (must be before express.json())
app.use('/v1/payments/razorpay/webhook', express.raw({ type: 'application/json' }));

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// 1. Trace ID & Metrics (Must be first)
app.use(requestId);
app.use(metricsMiddleware);

// 2. Security & Optimization
app.use(globalTimeout);
app.use(globalLimiter);
app.use(helmet());
app.use(cors({
  origin: (origin, callback) => {
    // Allow any origin in development or if it's localhost
    if (!origin || origin.startsWith('http://localhost') || origin.startsWith('http://127.0.0.1')) {
      callback(null, true);
    } else {
      callback(null, true); // Still allow for now to avoid blocking physical devices
    }
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Cache-Control', 'Pragma', 'Expires'],
  credentials: true
}));
app.use(mongoSanitize());
app.use(hpp());
app.use(compressionMiddleware);
app.use(responseOptimizer);

// 3. Structured Logging
app.use(morgan('combined', { stream: httpLogStream }));

// Route-specific Rate Limits
app.use('/v1/admin', adminLimiter);

// Routes
app.use('/v1', routes);

import { getConnectionStatus } from './config/database';
import os from 'os';

// Root Route
app.get('/', (req: Request, res: Response) => {
  res.send('Nexus Pharmacy API - v1');
});

// Final Error Handler
app.use(errorHandler);

export default app;

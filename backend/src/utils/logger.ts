import winston from 'winston';
import path from 'path';

const { combine, timestamp, json, colorize, printf, errors } = winston.format;

/**
 * Enterprise Structured Logger
 * - JSON format for files (production)
 * - Colorized text for console (development)
 * - Sensitive data sanitization
 */

// Function to sanitize sensitive data
const sanitize = (info: any) => {
  const sensitiveKeys = ['password', 'token', 'cardNumber', 'cvv', 'secret', 'otp'];
  const data = { ...info };

  const mask = (obj: any) => {
    for (const key in obj) {
      if (sensitiveKeys.includes(key)) {
        obj[key] = '***MASKED***';
      } else if (typeof obj[key] === 'object' && obj[key] !== null) {
        // Simple recursion, be careful with circular refs in real prod
        try {
           mask(obj[key]);
        } catch(e) {}
      }
    }
  };

  mask(data);
  return data;
};

const sanitizeFormat = winston.format((info) => sanitize(info))();

const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: combine(
    errors({ stack: true }),
    timestamp(),
    sanitizeFormat,
    json()
  ),
  defaultMeta: { service: 'nexus-pharmacy-backend' },
  transports: [
    // Console transport for all environments
    new winston.transports.Console({
      format: combine(
        colorize(),
        printf(({ timestamp, level, message, service, stack, requestId, ...meta }) => {
          const reqIdStr = requestId ? `[${requestId}] ` : '';
          return `${timestamp} ${reqIdStr}[${service}] ${level}: ${message} ${stack || ''} ${Object.keys(meta).length ? JSON.stringify(meta) : ''}`;
        })
      ),
    }),
  ],
});

// Production-specific transports
if (process.env.NODE_ENV === 'production' || process.env.ENABLE_FILE_LOGGING === 'true') {
  const logDir = path.join(process.cwd(), 'logs');
  
  logger.add(new winston.transports.File({ 
    filename: path.join(logDir, 'error.log'), 
    level: 'error',
    maxsize: 10485760, // 10MB
    maxFiles: 5,
  }));
  
  logger.add(new winston.transports.File({ 
    filename: path.join(logDir, 'combined.log'),
    maxsize: 10485760, // 10MB
    maxFiles: 5,
  }));
}

/**
 * Morgan-compatible stream for HTTP logging
 */
export const httpLogStream = {
  write: (message: string) => {
    logger.http(message.trim());
  },
};

export { logger };
export default logger;

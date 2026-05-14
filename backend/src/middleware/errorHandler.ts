import { Request, Response, NextFunction } from 'express';
import logger from '../utils/logger';

/**
 * Custom Operational Error Class
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode: number, code: string = 'INTERNAL_ERROR', isOperational: boolean = true) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = isOperational;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Enterprise Global Error Handler
 */
export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  err.statusCode = err.statusCode || 500;
  err.code = err.code || 'INTERNAL_ERROR';

  const requestId = req.id;

  // Log error with context
  if (err.statusCode >= 500) {
    logger.error(err.message, {
      requestId,
      stack: err.stack,
      path: req.path,
      method: req.method,
    });
  } else {
    logger.warn(err.message, { 
      requestId, 
      statusCode: err.statusCode,
      code: err.code 
    });
  }

  // Handle specific MongoDB/Mongoose errors
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      error: {
        message: Object.values(err.errors).map((el: any) => el.message).join(', '),
        code: 'VALIDATION_ERROR',
        requestId
      }
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      error: {
        message: `Invalid ${err.path}: ${err.value}`,
        code: 'CAST_ERROR',
        requestId
      }
    });
  }

  if (err.code === 11000) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Duplicate field value entered',
        code: 'DUPLICATE_ERROR',
        requestId
      }
    });
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      error: { message: 'Invalid token. Please log in again.', code: 'UNAUTHORIZED', requestId }
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      error: { message: 'Token expired. Please log in again.', code: 'TOKEN_EXPIRED', requestId }
    });
  }

  // Final response
  res.status(err.statusCode).json({
    success: false,
    error: {
      message: err.message || 'Something went wrong',
      code: err.code,
      requestId,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    }
  });
};

import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

/**
 * Request Correlation Middleware
 * - Generates/Attaches a unique ID to every request
 * - Enables tracing request lifecycle in logs
 */
export const requestId = (req: Request, res: Response, next: NextFunction) => {
  const id = (req.headers['x-request-id'] as string) || uuidv4();
  
  // Attach to request object for use in controllers/services
  req.id = id;
  
  // Set in response header
  res.setHeader('x-request-id', id);
  
  next();
};

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      id: string;
    }
  }
}

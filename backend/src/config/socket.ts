import { Server } from 'socket.io';
import { Server as HttpServer } from 'http';
import jwt from 'jsonwebtoken';
import { logger } from '../utils/logger';

export let io: Server;

/**
 * Enterprise Socket Server Initialization
 */
export const initSocket = (server: HttpServer) => {
  io = new Server(server, {
    cors: {
      origin: '*', // Adjust to match frontend URL in production
      methods: ['GET', 'POST'],
      credentials: true
    },
    pingTimeout: 60000,
    pingInterval: 25000
  });

  // Auth Middleware
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];

    if (!token) {
      logger.warn(`🔌 Socket auth failed: Token missing | ID: ${socket.id}`);
      return next(new Error('Authentication error: Token missing'));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET || '7VD2PmmBpKiVVdc8IZqKi3L8RXktgI6MDufpzl8p5aZ') as any;
      socket.data.userId = decoded.userId || decoded.id || decoded._id;
      socket.data.role = decoded.role || 'user';
      logger.info(`🔌 Socket auth success: User ${socket.data.userId} | ID: ${socket.id}`);
      next();
    } catch (err: any) {
      logger.error(`🔌 Socket auth failed: Invalid token | ID: ${socket.id} | Error: ${err.message}`);
      next(new Error('Authentication error: Invalid token'));
    }
  });

  return io;
};

export const getIO = () => {
  if (!io) {
    throw new Error('Socket.io not initialized');
  }
  return io;
};

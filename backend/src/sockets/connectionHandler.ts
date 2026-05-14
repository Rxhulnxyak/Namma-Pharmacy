import { Socket } from 'socket.io';
import { logger } from '../utils/logger';
import { getIO } from '../config/socket';
import { setupPrescriptionChatHandlers } from './prescriptionChatHandler';

/**
 * Socket Connection Lifecycle Handler
 */
export const setupSocketHandlers = () => {
  const io = getIO();

  io.on('connection', (socket: Socket) => {
    const { userId, role } = socket.data;

    logger.info(`🔌 Socket connected: ${socket.id} | User: ${userId} | Role: ${role}`);

    // Default Rooms
    socket.join(`user:${userId}`);
    if (role === 'admin') {
      socket.join('admin');
      logger.info(`👑 Admin joined room: admin | User: ${userId}`);
    }

    socket.emit('connected', { 
      userId, 
      rooms: Array.from(socket.rooms) 
    });

    // Event Listeners
    socket.on('admin:join', () => {
      if (role === 'admin') {
        socket.join('admin');
        socket.emit('admin:joined', { success: true });
        logger.info(`👑 Admin manually joined room: admin | User: ${userId}`);
      } else {
        socket.emit('admin:joined', { success: false, message: 'Unauthorized' });
      }
    });

    socket.on('subscribe:order', (data: { orderId: string }) => {
      socket.join(`order:${data.orderId}`);
      logger.info(`🛒 User ${userId} subscribed to order: ${data.orderId}`);
    });

    socket.on('unsubscribe:order', (data: { orderId: string }) => {
      socket.leave(`order:${data.orderId}`);
    });

    socket.on('ping', () => {
      socket.emit('pong', { timestamp: Date.now() });
    });

    socket.on('disconnect', (reason) => {
      logger.info(`🔌 Socket disconnected: ${socket.id} | Reason: ${reason}`);
    });

    setupPrescriptionChatHandlers(io, socket);
  });
};

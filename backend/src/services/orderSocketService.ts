import { getIO } from '../config/socket';

export const emitOrderStatusUpdate = (
  userId: string,
  orderId: string,
  status: string,
  message: string,
  estimatedDelivery?: Date
) => {
  try {
    const io = getIO();
    // Emit to a specific user room
    io.to(`user:${userId}`).emit('order:statusUpdate', {
      orderId,
      status,
      message,
      estimatedDelivery,
      updatedAt: new Date().toISOString(),
    });
    
    // Also emit to the specific order room (for tracking screen)
    io.to(`order:${orderId}`).emit('order:statusUpdate', {
      orderId,
      status,
      message,
      estimatedDelivery,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.warn('Socket emit failed (non-critical):', err);
  }
};

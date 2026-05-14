import { getIO } from '../config/socket';
import { logger } from '../utils/logger';

/**
 * Socket Emitter Service
 * Decoupled utility to emit events from anywhere (controllers, jobs, etc.)
 */
export const socketEmitter = {
  /**
   * Emit order updates to customer and order-specific room
   */
  emitOrderStatusUpdate: (orderId: string, status: string, userId: string, message?: string) => {
    const io = getIO();
    const payload = { 
      orderId, 
      status, 
      message: message || `Order status updated to ${status}`,
      updatedAt: new Date() 
    };

    // Notify customer and order tracking
    io.to(`order:${orderId}`).to(`user:${userId}`).emit('order:status_updated', payload);
    
    // Notify all admins
    io.to('admin').emit('order:updated', payload);
    
    logger.info(`📢 Socket: Order update emitted for ${orderId}`);
  },

  /**
   * Emit prescription updates
   */
  emitPrescriptionUpdate: (prescriptionId: string, status: string, userId: string, notes?: string) => {
    const io = getIO();
    const payload = {
      prescriptionId,
      status,
      adminNotes: notes || '',
      updatedAt: new Date()
    };

    io.to(`user:${userId}`).emit('prescriptionUpdate', payload);
    
    // Notify all admins
    io.to('admin').emit('prescription:updated', payload);
    
    logger.info(`📢 Socket: Prescription update emitted for ${userId}`);
  },

  /**
   * Admin Notifications
   */
  emitAdminNotification: (type: 'NEW_ORDER' | 'NEW_PRESCRIPTION' | 'LOW_STOCK' | 'SYSTEM_ALERT', data: any) => {
    const io = getIO();
    
    if (type === 'NEW_ORDER') {
      io.to('admin').emit('order:new', data);
    } else {
      io.to('admin').emit('adminNotification', { type, data, timestamp: new Date() });
    }
    
    logger.info(`📢 Socket: Admin notification emitted: ${type}`);
  },

  /**
   * Stock Updates for Admins
   */
  emitStockUpdate: (medicineId: string, newStock: number) => {
    const io = getIO();
    io.to('admin').emit('stockUpdate', {
      medicineId,
      stock: newStock,
      updatedAt: new Date()
    });
  }
};

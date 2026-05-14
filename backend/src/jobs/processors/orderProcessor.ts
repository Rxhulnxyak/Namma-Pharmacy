import { orderQueue, emailQueue, notificationQueue, addJob } from '../queueManager';
import Order from '../../models/Order.model';
import Product from '../../models/Product.model';
import { logger } from '../../utils/logger';

/**
 * Enterprise Order Processor
 */
export const processOrderJobs = () => {
  orderQueue.process('PROCESS_ORDER', async (job) => {
    const { orderId } = job.data;
    
    const order = await Order.findById(orderId).populate('user');
    if (!order) throw new Error('Order not found');

    logger.info(`📦 Processing background order: ${orderId}`);

    // Example logic: Final stock check & confirm
    // Trigger downstream jobs
    await addJob(emailQueue, 'ORDER_CONFIRMATION', {
      to: (order.user as any).email,
      data: {
        userName: (order.user as any).name,
        orderId: order.orderId,
        total: order.total
      }
    });

    await addJob(notificationQueue, 'PUSH_NOTIFICATION', {
      userId: order.user._id,
      title: 'Order Confirmed!',
      body: `Your order #${order.orderId} is being prepared.`,
      expoPushToken: (order.user as any).expoPushToken
    });

    return { status: 'completed' };
  });

  orderQueue.process('AUTO_CANCEL_PENDING', async (job) => {
    const staleTime = new Date(Date.now() - 24 * 60 * 60 * 1000); // 24h ago
    
    const staleOrders = await Order.find({
      status: 'placed',
      createdAt: { $lt: staleTime }
    });

    logger.info(`🧹 Auto-cancelling ${staleOrders.length} stale orders`);

    for (const order of staleOrders) {
      order.status = 'cancelled';
      order.cancellationReason = 'System: Payment Timeout';
      await order.save();
      
      // Restore stock
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
      }
    }
  });
};

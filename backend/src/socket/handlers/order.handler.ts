import { Server, Socket } from 'socket.io';
import Order from '../../models/Order.model';
import User from '../../models/User.model';
import { redisClient } from '../../config/redis';

export const registerOrderHandlers = (io: Server, socket: Socket) => {
  const userId = socket.data.userId;

  // User joins their personal room on connect
  socket.join(`user:${userId}`);

  // User starts tracking a specific order
  socket.on('order:track:join', async ({ orderId }) => {
    socket.join(`order:${orderId}`);
    console.log(`User ${userId} tracking order ${orderId}`);

    try {
      // Send current agent location if available
      const order = await Order.findById(orderId).select('deliveryAgent status').lean();
      if (order?.deliveryAgent?.currentLat && order.status === 'out_for_delivery') {
        socket.emit('delivery:location', {
          orderId,
          lat: order.deliveryAgent.currentLat,
          lng: order.deliveryAgent.currentLng,
          agentName: order.deliveryAgent.name,
          lastUpdated: order.deliveryAgent.lastUpdated,
        });
      }
    } catch (e: any) {
      console.error('Track join error', e.message);
    }
  });

  socket.on('order:track:leave', ({ orderId }) => {
    socket.leave(`order:${orderId}`);
  });

  // Delivery agent pushes GPS location update
  socket.on('delivery:location:update', async ({ orderId, lat, lng }) => {
    try {
      // Save to order document
      await Order.findByIdAndUpdate(orderId, {
        'deliveryAgent.currentLat': lat,
        'deliveryAgent.currentLng': lng,
        'deliveryAgent.lastUpdated': new Date(),
      });

      // Cache in Redis for 5 minutes
      if (redisClient.status === 'ready') {
        await redisClient.set(
          `agent:location:${orderId}`,
          JSON.stringify({ lat, lng, timestamp: Date.now() }),
          'EX',
          300
        );
      }

      // Get order user and agent name
      const order = await Order.findById(orderId)
        .select('user deliveryAgent estimatedDelivery')
        .lean();

      if (order) {
        const eta = order.estimatedDelivery
          ? new Date(order.estimatedDelivery).toLocaleTimeString('en-IN', {
              hour: '2-digit', minute: '2-digit'
            })
          : null;

        // Broadcast to user tracking this order
        io.to(`user:${order.user}`).emit('delivery:location', {
          orderId,
          lat,
          lng,
          agentName: order.deliveryAgent?.name || 'Delivery Partner',
          eta,
        });

        // Also broadcast to order room
        io.to(`order:${orderId}`).emit('delivery:location', {
          orderId, lat, lng,
          agentName: order.deliveryAgent?.name || 'Delivery Partner',
          eta,
        });
      }
    } catch (error) {
      console.error('delivery:location:update error:', error);
    }
  });
};

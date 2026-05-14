import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import User from '../models/User.model';
import { redisClient } from '../config/redis';

export let io: Server;

export const initSocket = (server: Server) => {
  io = server;

  io.use(async (socket: Socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization
          ?.replace('Bearer ', '');

      if (!token) {
        // Allow unauthenticated for public tracking
        socket.data.userId = null;
        socket.data.role = 'guest';
        return next();
      }

      const decoded = jwt.verify(
        token,
        process.env.JWT_ACCESS_SECRET || 'secret'
      ) as { userId: string; role: string };

      const user = await User.findById(decoded.userId)
        .select('name email role');

      if (!user) return next(
        new Error('User not found')
      );

      socket.data.userId = decoded.userId;
      socket.data.role = user.role;
      socket.data.name = user.name;
      next();
    } catch (err) {
      // Invalid token - allow as guest
      socket.data.userId = null;
      socket.data.role = 'guest';
      next();
    }
  });

  io.on('connection', (socket: Socket) => {
    console.log(
      `Socket connected: ${socket.id}` +
      ` | Role: ${socket.data.role}` +
      ` | User: ${socket.data.userId || 'guest'}`
    );

    // ── JOIN ROOMS ───────────────────────────────────

    // Admin joins admin room
    socket.on('admin:join', () => {
      if (socket.data.role === 'admin') {
        socket.join('admin');
        socket.emit('admin:joined', {
          success: true,
          message: 'Joined admin room',
        });
        console.log(
          `Admin joined: ${socket.data.name}`
        );
      } else {
        socket.emit('admin:joined', {
          success: false,
          message: 'Not authorized',
        });
      }
    });

    // Customer joins their personal room
    socket.on('user:join', () => {
      if (socket.data.userId) {
        socket.join(`user:${socket.data.userId}`);
        socket.emit('user:joined', { success: true });
        console.log(
          `User joined room: ${socket.data.userId}`
        );
      }
    });

    // Join order tracking room
    socket.on('order:track:join',
      (data: { orderId: string }) => {
        if (data?.orderId) {
          socket.join(`order:${data.orderId}`);
          socket.emit('order:track:joined', {
            orderId: data.orderId,
          });
        }
      }
    );

    // Leave order tracking
    socket.on('order:track:leave',
      (data: { orderId: string }) => {
        if (data?.orderId) {
          socket.leave(`order:${data.orderId}`);
        }
      }
    );

    // ── ADMIN ACTIONS ────────────────────────────────

    // Admin updates order status manually via socket
    socket.on('admin:order:status',
      async (data: {
        orderId: string;
        orderDbId: string;
        status: string;
        note?: string;
        userId: string;
      }) => {
        if (socket.data.role !== 'admin') return;

        // Notify customer
        io.to(`user:${data.userId}`)
          .emit('order:status_updated', {
            orderId: data.orderId,
            orderDbId: data.orderDbId,
            status: data.status,
            note: data.note,
            updatedAt: new Date(),
          });

        // Notify order tracking room
        io.to(`order:${data.orderDbId}`)
          .emit('order:status_updated', {
            orderId: data.orderId,
            status: data.status,
            note: data.note,
            updatedAt: new Date(),
          });

        // Broadcast to all admins
        io.to('admin').emit('order:status_changed', {
          orderId: data.orderId,
          status: data.status,
          updatedBy: socket.data.name,
        });
      }
    );

    // Delivery agent updates GPS location
    socket.on('delivery:location',
      (data: {
        orderId: string;
        lat: number;
        lng: number;
        accuracy?: number;
      }) => {
        if (data?.orderId) {
          io.to(`order:${data.orderId}`)
            .emit('delivery:location', {
              lat: data.lat,
              lng: data.lng,
              accuracy: data.accuracy,
              timestamp: new Date(),
            });

          // Also update admin
          io.to('admin').emit('delivery:location', {
            orderId: data.orderId,
            lat: data.lat,
            lng: data.lng,
            timestamp: new Date(),
          });
        }
      }
    );

    // ── CHAT SYSTEM ──────────────────────────────────

    // Customer sends message to pharmacy
    socket.on('chat:send',
      async (data: {
        orderId: string;
        message: string;
        type: 'text' | 'image';
      }) => {
        if (!socket.data.userId) return;

        const chatMsg = {
          id: Date.now().toString(),
          orderId: data.orderId,
          message: data.message,
          type: data.type || 'text',
          senderId: socket.data.userId,
          senderName: socket.data.name,
          senderType: 'customer',
          timestamp: new Date(),
          read: false,
        };

        // Send to admin (pharmacy owner)
        io.to('admin').emit('chat:message', chatMsg);

        // Send back to customer (confirmation)
        socket.emit('chat:sent', chatMsg);

        // Save to Redis for history (last 50 msgs)
        // key: chat:{orderId}
        try {
          const key = `chat:${data.orderId}`;
          const history = await redisClient.get(key) || '[]';
          let msgs = typeof history === 'string' ? JSON.parse(history) : history;
          if (!Array.isArray(msgs)) msgs = [];
          msgs.push(chatMsg);
          // Keep only last 50 messages
          if (msgs.length > 50) msgs.shift();
          await redisClient.setex(
            key, 86400, JSON.stringify(msgs)
          );
        } catch (err) {
          console.error("Redis chat save error", err);
        }
      }
    );

    // Admin/pharmacy replies to customer
    socket.on('chat:reply',
      async (data: {
        orderId: string;
        userId: string;
        message: string;
      }) => {
        if (socket.data.role !== 'admin') return;

        const chatMsg = {
          id: Date.now().toString(),
          orderId: data.orderId,
          message: data.message,
          type: 'text',
          senderId: 'pharmacy',
          senderName: 'Nexus Pharmacy',
          senderType: 'pharmacy',
          timestamp: new Date(),
          read: false,
        };

        // Send to customer
        io.to(`user:${data.userId}`)
          .emit('chat:message', chatMsg);

        // Confirm to admin
        socket.emit('chat:sent', chatMsg);

        // Save to Redis
        try {
          const key = `chat:${data.orderId}`;
          const history = await redisClient.get(key) || '[]';
          let msgs = typeof history === 'string' ? JSON.parse(history) : history;
          if (!Array.isArray(msgs)) msgs = [];
          msgs.push(chatMsg);
          if (msgs.length > 50) msgs.shift();
          await redisClient.setex(
            key, 86400, JSON.stringify(msgs)
          );
        } catch (err) {
          console.error("Redis chat save error", err);
        }
      }
    );

    // Get chat history for an order
    socket.on('chat:history',
      async (data: { orderId: string }) => {
        try {
          const key = `chat:${data.orderId}`;
          const history = await redisClient.get(key) || '[]';
          let msgs = typeof history === 'string' ? JSON.parse(history) : history;
          if (!Array.isArray(msgs)) msgs = [];
          socket.emit('chat:history', {
            orderId: data.orderId,
            messages: msgs,
          });
        } catch (err) {
          socket.emit('chat:history', {
            orderId: data.orderId,
            messages: [],
          });
        }
      }
    );

    // Mark messages as read
    socket.on('chat:read',
      (data: { orderId: string }) => {
        io.to('admin').emit('chat:read', {
          orderId: data.orderId,
          userId: socket.data.userId,
        });
      }
    );

    // ── DISCONNECT ───────────────────────────────────
    socket.on('disconnect', (reason) => {
      console.log(
        `Socket disconnected: ${socket.id}` +
        ` | Reason: ${reason}`
      );
    });
  });

  return io;
};

// ── EMIT HELPERS (used by controllers) ───────────────

export const emitNewOrder = (order: any) => {
  if (!io) return;
  io.to('admin').emit('order:new', {
    _id: order._id,
    orderId: order.orderId,
    total: order.total,
    itemCount: order.items?.length || 0,
    customerName: order.customerName || 'Customer',
    paymentMethod: order.paymentMethod,
    createdAt: order.createdAt || new Date(),
  });
  console.log('📢 Emitted order:new to admin');
};

export const emitOrderStatusUpdate = (
  order: any,
  newStatus: string,
  note?: string
) => {
  if (!io) return;
  const payload = {
    orderId: order.orderId,
    orderDbId: order._id.toString(),
    status: newStatus,
    note: note || '',
    updatedAt: new Date(),
  };

  // Notify customer
  io.to(`user:${order.userId}`)
    .emit('order:status_updated', payload);

  // Notify order tracking room
  io.to(`order:${order._id.toString()}`)
    .emit('order:status_updated', payload);

  // Notify all admins
  io.to('admin').emit('order:updated', payload);

  // Special events
  if (newStatus === 'delivered') {
    io.to(`user:${order.userId}`)
      .emit('order:delivered', payload);
  }

  console.log(
    `📢 Emitted status update: ${newStatus}` +
    ` for order ${order.orderId}`
  );
};

export const getIO = () => io;

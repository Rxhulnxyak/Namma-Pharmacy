import { io, Socket } from 'socket.io-client';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { SOCKET_URL } from '../config/env';

let socket: Socket | null = null;

export const initSocket = (token?: string) => {
  if (socket?.connected) return socket;
  if (!token) {
    console.warn('⚠️ No token provided for socket initialization');
    return null;
  }

  console.log('📱 Connecting mobile socket to:', SOCKET_URL, `| Token: ${token.substring(0, 5)}...${token.substring(token.length - 5)}`);

  socket = io(SOCKET_URL, {
    auth: { token },
    transports: ['websocket'],
    forceNew: true,
  });

  socket.on('connect', () => {
    console.log('✅ Mobile socket connected:', socket?.id);
    // The backend automatically joins user room on connection
  });

  socket.on('connect_error', (err) => {
    console.error('❌ Mobile socket connection error:', err.message);
  });

  socket.on('error', (err) => {
    console.error('❌ Mobile socket error:', err);
  });

  socket.on('order:statusUpdate', (data) => {
    console.log('📦 Order status updated:', data);
    // You can trigger a local notification here
    Notifications.scheduleNotificationAsync({
      content: {
        title: `Order Update! 📦`,
        body: `Order #${data.orderId} is now ${data.status.replace('_', ' ')}`,
        data: { orderId: data.orderId },
      },
      trigger: null,
    });
  });

  socket.on('disconnect', () => {
    console.log('❌ Mobile socket disconnected');
  });

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

// Join specific order tracking
export const joinOrderTracking = (orderId: string) => {
  if (socket?.connected) {
    console.log('📡 Subscribing to order tracking:', orderId);
    socket.emit('subscribe:order', { orderId });
  } else {
    console.warn('⚠️ Cannot join order tracking: Socket not connected');
  }
};

export const leaveOrderTracking = (orderId: string) => {
  if (socket?.connected) {
    console.log('📡 Unsubscribing from order tracking:', orderId);
    socket.emit('unsubscribe:order', { orderId });
  }
};

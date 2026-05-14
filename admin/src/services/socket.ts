import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;
let reconnectTimer: any = null;

export const initAdminSocket = (token?: string): Socket => {
  if (socket?.connected) return socket;

  const SOCKET_URL =
    import.meta.env.VITE_SOCKET_URL ||
    'http://localhost:5000';

  console.log('Connecting admin socket to:', SOCKET_URL);

  socket = io(SOCKET_URL, {
    auth: { token },
    transports: ['polling', 'websocket'],
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 2000,
    timeout: 10000,
  });

  socket.on('connect', () => {
    console.log('✅ Admin socket connected:', socket?.id);
    // Join admin room immediately on connect
    socket?.emit('admin:join');
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
  });

  socket.on('admin:joined', (data: any) => {
    if (data.success) {
      console.log('✅ Joined admin room');
    } else {
      console.warn('⚠️ Could not join admin room:', data.message);
    }
  });

  socket.on('disconnect', (reason) => {
    console.log('❌ Socket disconnected:', reason);
  });

  socket.on('connect_error', (err) => {
    console.error('Socket error:', err.message);
  });

  socket.on('reconnect', (attempt) => {
    console.log(`🔄 Reconnected after ${attempt} attempts`);
    socket?.emit('admin:join');
  });

  (window as any).adminSocket = socket;
  (window as any).getAdminSocket = () => socket;

  return socket;
};

export const getAdminSocket = () => socket;

export const disconnectAdminSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

// Emit helper
export const emitToSocket = (event: string, data: any) => {
  if (socket?.connected) {
    socket.emit(event, data);
  }
};

import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { AppState, AppStateStatus } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SOCKET_URL } from '../config/env';
import { initSocket } from '../services/socket';

/**
 * Enterprise Socket Hook for React Native
 * - Handles foreground/background lifecycle
 * - Auto-reconnect with exponential backoff
 * - Type-safe events
 */
export const useSocket = (token?: string, orderId?: string) => {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<any>(null);

  useEffect(() => {
    const init = async () => {
      if (!token) return;
      
      const socket = initSocket(token);
      if (!socket) return;

      socketRef.current = socket;

      const socket = socketRef.current;

      socket.on('connect', () => {
        setIsConnected(true);
        console.log('🔌 Socket Connected');
        if (orderId) {
          socket.emit('subscribe:order', { orderId });
        }
      });

      socket.on('disconnect', () => {
        setIsConnected(false);
        console.log('🔌 Socket Disconnected');
      });

      socket.on('orderStatusUpdate', (data) => {
        setLastUpdate(data);
        console.log('🛒 Order Update:', data);
      });

      socket.on('prescriptionUpdate', (data) => {
        setLastUpdate(data);
        console.log('📄 Prescription Update:', data);
      });

      socket.on('connect_error', (err) => {
        console.error('🔌 Socket Auth Error:', err.message);
      });
    };

    init();

    // AppState Handling
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        socketRef.current?.connect();
      } else if (nextAppState === 'background') {
        // Optional: keep alive or disconnect
        // socketRef.current?.disconnect();
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      subscription.remove();
      socketRef.current?.disconnect();
    };
  }, [orderId]);

  const emit = (event: string, data: any) => {
    socketRef.current?.emit(event, data);
  };

  return { isConnected, lastUpdate, emit };
};

import { useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { io, Socket } from 'socket.io-client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDispatch } from 'react-redux';
import { prescriptionApi } from '../store/api/prescriptionApi';

export const usePrescriptionSocket = (prescriptionId: string, userId: string) => {
  const socketRef = useRef<Socket | null>(null);
  const dispatch = useDispatch();

  useEffect(() => {
    let socket: Socket;

    const connect = async () => {
      const token = await AsyncStorage.getItem('token');
      // For Android emulators, use 10.0.2.2, otherwise user's local IP or deployed URL
      const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://10.0.2.2:5000';
      socket = io(API_URL, {
        auth: { token },
        transports: ['websocket'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
      });

      socketRef.current = socket;

      socket.on('connect', () => {
        socket.emit('subscribe:prescription', { prescriptionId });
        socket.emit('join:userRoom', { userId });
      });

      socket.on('prescription:statusUpdate', (data: any) => {
        if (data.prescriptionId === prescriptionId) {
          dispatch(
            prescriptionApi.util.invalidateTags([
              { type: 'Prescription' as any, id: prescriptionId },
            ])
          );
        }
      });

      socket.on('disconnect', (reason) => {
        console.log('Prescription socket disconnected:', reason);
      });
    };

    connect();

    const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active' && socketRef.current?.disconnected) {
        socketRef.current.connect();
      }
    });

    return () => {
      subscription.remove();
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [prescriptionId, userId, dispatch]);

  return socketRef;
};

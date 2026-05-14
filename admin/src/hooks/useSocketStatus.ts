import { useState, useEffect } from 'react';
import { getAdminSocket } from '../services/socket';

export const useSocketStatus = () => {
  const [connected, setConnected] = useState(false);
  const [adminRoomJoined, setAdminRoomJoined] = useState(false);

  useEffect(() => {
    const socket = getAdminSocket();
    if (!socket) return;

    const onConnect = () => setConnected(true);
    const onDisconnect = () => {
      setConnected(false);
      setAdminRoomJoined(false);
    };
    const onAdminJoined = (data: any) => {
      setAdminRoomJoined(data.success);
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('admin:joined', onAdminJoined);

    // Check current state
    setConnected(socket.connected);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('admin:joined', onAdminJoined);
    };
  }, []);

  return { connected, adminRoomJoined };
};

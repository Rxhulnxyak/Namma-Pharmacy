import { useEffect, useCallback, useRef } from 'react';
import { initAdminSocket } from '../services/socket';
import { api } from '../store/api/baseApi';
import { useAppDispatch } from '../store/hooks';

interface UseRealtimeOrdersOptions {
  onNewOrder?: (order: any) => void;
  onStatusUpdate?: (data: any) => void;
  refetchDashboard?: () => void;
}

export const useRealtimeOrders = (options: UseRealtimeOrdersOptions = {}) => {
  const dispatch = useAppDispatch();
  
  // Use a ref for options to avoid re-running effect on every render
  const optionsRef = useRef(options);
  optionsRef.current = options;

  useEffect(() => {
    const socket = initAdminSocket();

    // New order placed by customer
    const handleNewOrder = (order: any) => {
      console.log('🛍️ New order received:', order.orderId);
      optionsRef.current.onNewOrder?.(order);
      
      // Invalidate RTK Query cache to refetch
      dispatch(api.util.invalidateTags(['Orders', 'Dashboard']));

      // Play notification sound
      try {
        const audio = new Audio('https://www.soundjay.com/misc/sounds/bell-ringing-05.mp3');
        audio.volume = 0.5;
        audio.play().catch(() => {});
      } catch {}

      // Browser notification
      if (Notification.permission === 'granted') {
        new Notification('🛍️ New Order!', {
          body: `Order #${order.orderId} - ₹${order.total}`,
          icon: '/favicon.ico',
          tag: order._id,
        });
      }
    };

    // Order status changed
    const handleStatusUpdate = (data: any) => {
      console.log('📦 Order updated:', data.orderId, data.status);
      optionsRef.current.onStatusUpdate?.(data);
      dispatch(api.util.invalidateTags(['Orders']));
    };

    // Order updated (from admin action)
    const handleOrderUpdated = (data: any) => {
      dispatch(api.util.invalidateTags(['Orders', 'Dashboard']));
    };

    socket.on('order:new', handleNewOrder);
    socket.on('order:status_updated', handleStatusUpdate);
    socket.on('order:updated', handleOrderUpdated);

    return () => {
      socket.off('order:new', handleNewOrder);
      socket.off('order:status_updated', handleStatusUpdate);
      socket.off('order:updated', handleOrderUpdated);
    };
  }, [dispatch]);
};

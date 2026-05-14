import { useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { addNotification, selectUnreadCount } from '../store/slices/notificationSlice';
import { registerForPushNotificationsAsync } from '../utils/notificationUtils';
import { useUpdatePushTokenMutation } from '../store/api/notificationApi';
import { initSocket } from '../services/socket';
import { useRouter } from 'expo-router';

export const useNotifications = () => {
  const dispatch = useAppDispatch();
  const { user, token } = useAppSelector((state) => state.auth);
  const unreadCount = useAppSelector(selectUnreadCount);
  const [updatePushToken] = useUpdatePushTokenMutation();
  const router = useRouter();
  
  const notificationListener = useRef<any>();
  const responseListener = useRef<any>();

  useEffect(() => {
    if (!user || !token) return;

    // Register Push is handled globally in App.tsx

    // 2. Listen for Notifications (Foreground)
    notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
      console.log('🔔 Notification Received (Foreground):', notification);
      
      const { title, body, data } = notification.request.content;
      
      dispatch(addNotification({
        _id: notification.request.identifier || Date.now().toString(),
        user: user._id,
        title: title || 'Notification',
        body: body || '',
        type: data?.type || 'promo',
        data: data || {},
        isRead: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }));
    });

    // 3. Listen for Notification Taps (Interaction)
    responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
      console.log('🔗 Notification Tapped:', response);
      const data = response.notification.request.content.data;
      
      if (data?.screen) {
        // Navigation based on data payload
        if (data.screen === 'orders') {
          router.push('/(tabs)/orders');
        } else if (data.screen === 'prescription') {
          router.push('/(tabs)/prescriptions');
        } else {
          router.push(data.screen);
        }
      }
    });

    // 4. Listen for Socket.io Notifications (Real-time Fallback)
    const socket = initSocket(token);
    if (socket) {
      socket.on('notification:new', (notif) => {
        console.log('⚡ Socket Notification Received:', notif);
        dispatch(addNotification(notif));
      });
      
      // Auto-join user room
      socket.emit('user:join');
    }

    return () => {
      if (notificationListener.current) {
        Notifications.removeNotificationSubscription(notificationListener.current);
      }
      if (responseListener.current) {
        Notifications.removeNotificationSubscription(responseListener.current);
      }
      socket?.off('notification:new');
    };
  }, [user?._id, token]);

  return { unreadCount };
};

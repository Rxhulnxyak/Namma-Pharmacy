import axios from 'axios';
import Notification from '../models/Notification.model';
import User from '../models/User.model';
import { redisClient } from '../config/redis';
import { getIO } from '../socket';

/**
 * Service to handle notification creation and delivery (Push, Socket, Redis)
 */
export const createNotification = async (data: {
  userId: string;
  title: string;
  body: string;
  type?: 'order' | 'prescription' | 'promo' | 'health';
  metadata?: any;
}) => {
  try {
    // 1. Save to MongoDB
    const notification = await Notification.create({
      user: data.userId,
      title: data.title,
      body: data.body,
      type: data.type || 'promo',
      data: data.metadata || {},
    });

    // 2. Invalidate Redis Cache for this user
    const cacheKey = `notifications:${data.userId}`;
    await redisClient.del(cacheKey);

    // 3. Emit via Socket.io (Real-time)
    const io = getIO();
    if (io) {
      io.to(`user:${data.userId}`).emit('notification:new', {
        id: notification._id,
        title: notification.title,
        body: notification.body,
        type: notification.type,
        data: notification.data,
        createdAt: notification.createdAt,
        isRead: false,
      });
    }

    // 4. Send Push Notification (Expo)
    const user = await User.findById(data.userId).select('expoPushToken');
    if (user?.expoPushToken) {
      await sendPushNotification(user.expoPushToken, data.title, data.body, data.metadata);
    }

    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
};

/**
 * Send push notification via Expo Push API
 */
export const sendPushNotification = async (
  expoPushToken: string,
  title: string,
  body: string,
  data?: any
) => {
  try {
    if (!expoPushToken || !expoPushToken.startsWith('ExponentPushToken')) {
      return;
    }

    await axios.post('https://exp.host/--/api/v2/push/send', {
      to: expoPushToken,
      title,
      body,
      data: data || {},
      sound: 'default',
      priority: 'high',
      channelId: 'default',
    });
  } catch (error) {
    console.error('Error sending Expo push notification:', error);
  }
};

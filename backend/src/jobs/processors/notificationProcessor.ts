import { Expo, ExpoPushMessage } from 'expo-server-sdk';
import { notificationQueue } from '../queueManager';
import { logger } from '../../utils/logger';

const expo = new Expo();

/**
 * Enterprise Notification Processor
 * Handles Expo Push Notifications
 */
export const processNotificationJobs = () => {
  notificationQueue.process('PUSH_NOTIFICATION', async (job) => {
    const { userId, title, body, data, expoPushToken } = job.data;

    if (!Expo.isExpoPushToken(expoPushToken)) {
      logger.error(`❌ Invalid Expo push token for user ${userId}`);
      return;
    }

    const messages: ExpoPushMessage[] = [{
      to: expoPushToken,
      sound: 'default',
      title,
      body,
      data: data || {},
    }];

    try {
      const chunks = expo.chunkPushNotifications(messages);
      for (const chunk of chunks) {
        await expo.sendPushNotificationsAsync(chunk);
      }
      logger.info(`🔔 Push notification sent to user ${userId}`);
    } catch (error: any) {
      logger.error(`❌ Failed to send push notification: ${error.message}`);
      throw error;
    }
  });

  notificationQueue.process('ORDER_STATUS_CHANGE', async (job) => {
    // Logic to fetch token from DB and call PUSH_NOTIFICATION
    // For now, assume token is passed or fetched here
    logger.info(`🔔 Processing Status Change Notification for order ${job.data.orderId}`);
  });
};

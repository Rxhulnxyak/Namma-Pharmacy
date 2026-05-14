import { Expo, ExpoPushMessage, ExpoPushTicket } from 'expo-server-sdk';
import User from '../models/User.model';
import Notification from '../models/Notification.model';

const expo = new Expo();

export class NotificationService {
  /**
   * Send push notifications to one or more users
   */
  static async sendPushNotification(params: {
    userIds?: string[];
    title: string;
    body: string;
    data?: any;
    saveToDb?: boolean;
    type?: 'order' | 'prescription' | 'promo' | 'health';
  }) {
    const { userIds, title, body, data = {}, saveToDb = true, type = 'promo' } = params;

    try {
      // 1. Fetch users with push tokens
      const query: any = { expoPushToken: { $exists: true, $ne: null } };
      if (userIds && userIds.length > 0) {
        query._id = { $in: userIds };
      }

      const users = await User.find(query).select('_id expoPushToken');
      const messages: ExpoPushMessage[] = [];

      for (const user of users) {
        if (!Expo.isExpoPushToken(user.expoPushToken)) {
          console.error(`Push token ${user.expoPushToken} is not a valid Expo push token`);
          continue;
        }

        messages.push({
          to: user.expoPushToken!,
          sound: 'default',
          title,
          body,
          data: { ...data, type },
        });

        // 2. Save to DB if requested
        if (saveToDb) {
          await Notification.create({
            user: user._id,
            title,
            body,
            type,
            data,
            isRead: false,
          });
        }
      }

      // 3. Send in chunks (Expo recommends 100 max per chunk)
      const chunks = expo.chunkPushNotifications(messages);
      const tickets: ExpoPushTicket[] = [];

      for (const chunk of chunks) {
        try {
          const ticketChunk = await expo.sendPushNotificationsAsync(chunk);
          tickets.push(...ticketChunk);
        } catch (error) {
          console.error('Error sending push notification chunk:', error);
        }
      }

      // Handle receipts/errors if needed (async)
      this.handlePushTickets(tickets);

      return {
        success: true,
        sentCount: messages.length,
        usersFound: users.length,
      };
    } catch (error) {
      console.error('Push Notification Error:', error);
      throw error;
    }
  }

  /**
   * Handle tickets returned from Expo
   */
  private static async handlePushTickets(tickets: ExpoPushTicket[]) {
    // In a production app, you'd want to check these tickets and potentially 
    // remove invalid tokens from your database.
    for (const ticket of tickets) {
      if (ticket.status === 'error') {
        console.error(`Notification ticket error: ${ticket.details?.error}`);
        // If error is DeviceNotRegistered, remove the token
        if (ticket.details?.error === 'DeviceNotRegistered') {
          // logic to find user by token and remove it
        }
      }
    }
  }
}

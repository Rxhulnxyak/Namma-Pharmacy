import { Request, Response } from 'express';
import Notification from '../models/Notification.model';
import User from '../models/User.model';
import { redisClient } from '../config/redis';

export class NotificationController {
  /**
   * Get all notifications for the current user (with Redis caching)
   */
  static async getMyNotifications(req: any, res: Response) {
    try {
      const userId = req.user?._id;
      if (!userId) return res.status(401).json({ message: 'Unauthorized' });

      const cacheKey = `notifications:${userId}`;

      // 1. Try to get from Redis
      const cached = await redisClient.get(cacheKey);
      if (cached) {
        return res.status(200).json({
          success: true,
          data: JSON.parse(cached),
          fromCache: true,
        });
      }

      // 2. Fetch from MongoDB
      const notifications = await Notification.find({ user: userId })
        .sort({ createdAt: -1 })
        .limit(50);

      // 3. Set to Redis (TTL: 60 seconds)
      await redisClient.setex(cacheKey, 60, JSON.stringify(notifications));

      return res.status(200).json({
        success: true,
        data: notifications,
        fromCache: false,
      });
    } catch (error: any) {
      console.error('Error fetching notifications:', error);
      return res.status(500).json({ message: error.message });
    }
  }

  /**
   * Mark all notifications as read
   */
  static async markAsRead(req: any, res: Response) {
    try {
      const userId = req.user?._id;
      if (!userId) return res.status(401).json({ message: 'Unauthorized' });

      // 1. Update in MongoDB
      await Notification.updateMany({ user: userId, isRead: false }, { isRead: true });

      // 2. Invalidate Redis Cache
      await redisClient.del(`notifications:${userId}`);

      return res.status(200).json({
        success: true,
        message: 'All notifications marked as read',
      });
    } catch (error: any) {
      console.error('Error marking notifications read:', error);
      return res.status(500).json({ message: error.message });
    }
  }

  /**
   * Update the user's Expo Push Token
   */
  static async updatePushToken(req: any, res: Response) {
    try {
      const userId = req.user?._id;
      const { token } = req.body;

      if (!userId) return res.status(401).json({ message: 'Unauthorized' });
      if (!token) return res.status(400).json({ message: 'Token is required' });

      // Update in MongoDB
      await User.findByIdAndUpdate(userId, { expoPushToken: token });

      return res.status(200).json({
        success: true,
        message: 'Push token updated successfully',
      });
    } catch (error: any) {
      console.error('Error updating push token:', error);
      return res.status(500).json({ message: error.message });
    }
  }

  /**
   * Delete a single notification
   */
  static async deleteNotification(req: any, res: Response) {
    try {
      const userId = req.user?._id;
      const { id } = req.params;

      await Notification.findOneAndDelete({ _id: id, user: userId });
      
      // Invalidate Redis Cache
      await redisClient.del(`notifications:${userId}`);

      return res.status(200).json({ success: true, message: 'Notification deleted' });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  }

  /**
   * Admin: Send notification to one or all users
   */
  static async sendAdminNotification(req: any, res: Response) {
    try {
      const { title, message, body, userId, type = 'promo', data = {} } = req.body;
      const finalBody = body || message; // support both 'body' and 'message' from prompt

      if (!title || !finalBody) {
        return res.status(400).json({ success: false, message: 'Title and message are required' });
      }

      const { NotificationService } = require('../services/notification.service');
      
      const result = await NotificationService.sendPushNotification({
        userIds: userId ? [userId] : undefined,
        title,
        body: finalBody,
        data,
        type,
      });

      return res.status(200).json({
        success: true,
        message: 'Notification sent successfully',
        ...result,
      });
    } catch (error: any) {
      console.error('Error in sendAdminNotification:', error);
      return res.status(500).json({ success: false, message: error.message });
    }
  }
}

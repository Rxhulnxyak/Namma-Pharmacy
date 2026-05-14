import { Request, Response } from 'express';
import Notification from '../models/Notification.model';
import User from '../models/User.model';
import { redisClient } from '../config/redis';
import { AuthRequest } from '../middleware/auth.middleware';

/**
 * Get all notifications for the current user (with Redis caching)
 */
export const getNotifications = async (req: AuthRequest, res: Response) => {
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
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Mark all notifications as read
 */
export const markAllRead = async (req: AuthRequest, res: Response) => {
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
  } catch (error) {
    console.error('Error marking notifications read:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Update the user's Expo Push Token
 */
export const updatePushToken = async (req: AuthRequest, res: Response) => {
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
  } catch (error) {
    console.error('Error updating push token:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

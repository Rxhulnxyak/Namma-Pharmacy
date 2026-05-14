import { Router } from 'express';
import { NotificationController } from '../controllers/notification.controller';
import { protect } from '../middleware/auth.middleware';

const router = Router();

/**
 * @route   GET /api/notifications
 * @desc    Get user notifications (with Redis cache)
 * @access  Private
 */
router.get('/', protect, NotificationController.getMyNotifications);

/**
 * @route   PATCH /api/notifications/read-all
 * @desc    Mark all as read
 * @access  Private
 */
router.patch('/read-all', protect, NotificationController.markAsRead);

/**
 * @route   POST /api/notifications/token
 * @desc    Update expo push token
 * @access  Private
 */
router.post('/token', protect, NotificationController.updatePushToken);

/**
 * @route   DELETE /api/notifications/:id
 * @desc    Delete single notification
 * @access  Private
 */
router.delete('/:id', protect, NotificationController.deleteNotification);

export default router;

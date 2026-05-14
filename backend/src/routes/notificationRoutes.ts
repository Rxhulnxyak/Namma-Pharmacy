import express from 'express';
import { protect } from '../middleware/auth.middleware';
import { 
  getNotifications, 
  markAllRead, 
  updatePushToken 
} from '../controllers/notificationController';

const router = express.Router();

/**
 * @route   GET /api/notifications
 * @desc    Get user notifications
 * @access  Private
 */
router.get('/', protect, getNotifications);

/**
 * @route   PATCH /api/notifications/read
 * @desc    Mark all as read
 * @access  Private
 */
router.patch('/read', protect, markAllRead);

/**
 * @route   POST /api/notifications/token
 * @desc    Update push token
 * @access  Private
 */
router.post('/token', protect, updatePushToken);

export default router;

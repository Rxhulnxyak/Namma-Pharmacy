import { Router } from 'express';
import authRoutes from './auth.routes';
import productRoutes from './product.routes';
import orderRoutes from './order.routes';
import categoryRoutes from './category.routes';
import prescriptionRoutes from './prescription.routes';
import notificationRoutes from './notification.routes';
import aiRoutes from './ai.routes';
import razorpayRoutes from './razorpay.routes';
import paypalRoutes from './paypal.routes';
import userRoutes from './user.routes';
import settingsRoutes from './settings';
import adminRoutes from './admin.routes';
import pharmacyRoutes from './pharmacy.routes';
import healthRoutes from './health';

const router = Router();

router.get('/health', (req, res) => res.redirect('/v1/health')); // Compatibility redirect
router.use('/health', healthRoutes);
router.use('/settings', settingsRoutes);
router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/orders', orderRoutes);
router.use('/categories', categoryRoutes);
router.use('/prescriptions', prescriptionRoutes);
router.use('/notifications', notificationRoutes);
router.use('/ai', aiRoutes);
router.use('/payments/razorpay', razorpayRoutes);
router.use('/payments/paypal', paypalRoutes);
router.use('/users', userRoutes);
router.use('/admin', adminRoutes);
router.use('/pharmacy', pharmacyRoutes);

// Alias for notification token update (Fix: direct mapping for reliable mobile calls)
import { protect } from '../middleware/auth.middleware';
import { NotificationController } from '../controllers/notification.controller';
router.post('/save-token', protect, NotificationController.updatePushToken); 

export default router;

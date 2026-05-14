import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller';
import { NotificationController } from '../controllers/notification.controller';
import { protect, authorize } from '../middleware/auth.middleware';
import queueRoutes from './admin/queues.routes';
import metricsRoutes from './admin/metrics.routes';

const router = Router();

// All routes need admin auth
router.use(protect);
router.use(authorize('admin'));

// Dashboard
router.get('/dashboard', AdminController.getDashboard);
router.get('/inventory', AdminController.getInventory);
router.get('/analytics', AdminController.getAnalytics);

// Orders
router.get('/orders', AdminController.getOrders);
router.get('/orders/:id', AdminController.getOrderById);
router.put('/orders/:id/status', AdminController.updateOrderStatus);
router.delete('/orders/:id', AdminController.deleteOrder);
router.post('/orders/:id/assign-delivery', AdminController.assignDelivery);

// Products
router.get('/products', AdminController.getProducts);
router.post('/products', AdminController.createProduct);
router.put('/products/:id', AdminController.updateProduct);
router.delete('/products/:id', AdminController.deleteProduct);
router.put('/products/:id/stock', AdminController.updateStock);

// Users
router.get('/users', AdminController.getUsers);

// Queues
router.use('/queues', queueRoutes);

// Notifications
router.post('/notifications/send', NotificationController.sendAdminNotification);

// Metrics
router.use('/metrics', metricsRoutes);

export default router;

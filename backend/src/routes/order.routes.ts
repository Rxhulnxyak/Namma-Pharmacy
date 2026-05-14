import { Router } from 'express';
import { OrderController } from '../controllers/order.controller';
import { protect } from '../middleware/auth.middleware';
import { cache } from '../middleware/cache';
import { invalidateOnWrite } from '../utils/cacheInvalidate';

const router = Router();
router.use(protect);

router.post('/create', invalidateOnWrite(['orders', 'my-orders', 'medicines', 'profile']), OrderController.createOrder);
router.post('/confirm-payment', invalidateOnWrite(['orders', 'my-orders']), OrderController.confirmPayment);
router.get('/my-orders', cache(10, 'my-orders'), OrderController.getMyOrders);
router.get('/user-orders', OrderController.getUserOrders);
router.get('/:id', cache(60, 'order'), OrderController.getOrderById);
router.patch('/:id/cancel', OrderController.cancelOrder);
router.post('/:id/rate', OrderController.rateOrder);
router.get('/:id/reorder', OrderController.reorder);
router.get('/:id/invoice', OrderController.generateInvoice);

export default router;

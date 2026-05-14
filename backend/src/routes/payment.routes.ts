import { Router } from 'express';
import { PaymentController } from '../controllers/payment.controller';
import { protect } from '../middleware/auth.middleware';

const router = Router();

router.use(protect);

router.post('/razorpay/create-order', PaymentController.createRazorpayOrder);
router.post('/razorpay/verify', PaymentController.verifyRazorpayPayment);

export default router;

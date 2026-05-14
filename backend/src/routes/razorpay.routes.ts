import { Router } from 'express';
import { protect } from '../middleware/auth.middleware';
import {
  createRazorpayOrder,
  verifyRazorpayPayment,
  razorpayWebhook
} from '../controllers/razorpay.controller';

const router = Router();

// Regular routes (protected)
router.post('/create-order', protect, createRazorpayOrder);
router.post('/verify', protect, verifyRazorpayPayment);

// Webhook (unprotected, verify signature in controller)
router.post('/webhook', razorpayWebhook);

export default router;

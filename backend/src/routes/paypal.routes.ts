import { Router } from 'express';
import { protect } from '../middleware/auth.middleware';
import {
  createPayPalOrder,
  capturePayPalPayment
} from '../controllers/paypal.controller';

const router = Router();

router.use(protect);

router.post('/create-order', createPayPalOrder);
router.post('/capture', capturePayPalPayment);

export default router;

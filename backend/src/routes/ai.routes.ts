import { Router } from 'express';
import { AIController } from '../controllers/ai.controller';
import { protect } from '../middleware/auth.middleware';
import { cache } from '../middleware/cache.middleware';
import rateLimit from 'express-rate-limit';

const router = Router();

// Rate limit AI endpoints (expensive API calls)
const aiRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 20,             // 20 requests/minute
  message: {
    success: false,
    message: 'Too many AI requests. ' +
      'Please wait a moment.',
  },
});

router.use(aiRateLimit);

// All AI routes require auth
router.use(protect);

// Routes
router.get('/status', AIController.getStatus);
router.post('/chat', AIController.chat);
router.post(
  '/prescription',
  AIController.analyzePrescription
);
router.get(
  '/medicine/:name',
  cache(3600, (req) =>
    `cache:medicine:${req.params.name}`
  ),
  AIController.getMedicineInfo
);
router.post(
  '/interactions',
  AIController.checkInteractions
);
router.post(
  '/symptoms',
  AIController.checkSymptoms
);

export default router;

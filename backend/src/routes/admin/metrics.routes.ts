import express from 'express';
import { getMetrics } from '../../middleware/metrics';
import { protect, authorize } from '../../middleware/auth.middleware';

const router = express.Router();

/**
 * GET /api/admin/metrics
 * Returns live performance stats
 */
router.get('/', protect, authorize('admin'), (req, res) => {
  const metrics = getMetrics();
  res.json({
    success: true,
    data: metrics,
    timestamp: new Date()
  });
});

export default router;

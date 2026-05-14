import { Router } from 'express';
import { emailQueue, notificationQueue, orderQueue, prescriptionQueue } from '../../jobs/queueManager';

const router = Router();

// GET /v1/admin/queues/stats
router.get('/stats', async (req, res) => {
  const getStats = async (q: any) => ({
    waiting: await q.getWaitingCount(),
    active: await q.getActiveCount(),
    completed: await q.getCompletedCount(),
    failed: await q.getFailedCount(),
    delayed: await q.getDelayedCount(),
  });

  res.status(200).json({
    success: true,
    data: {
      email: await getStats(emailQueue),
      notification: await getStats(notificationQueue),
      order: await getStats(orderQueue),
      prescription: await getStats(prescriptionQueue),
    }
  });
});

// POST /v1/admin/queues/:queue/retry-failed
router.post('/:queue/retry-failed', async (req, res) => {
  const { queue } = req.params;
  const targetQueue = [emailQueue, notificationQueue, orderQueue, prescriptionQueue]
    .find(q => q.name === `${queue}-queue`);

  if (!targetQueue) return res.status(404).json({ error: 'Queue not found' });

  const failed = await targetQueue.getFailed();
  await Promise.all(failed.map(job => job.retry()));

  res.status(200).json({ success: true, message: `Retried ${failed.length} jobs` });
});

// DELETE /v1/admin/queues/:queue/clean
router.delete('/:queue/clean', async (req, res) => {
  const { queue } = req.params;
  const targetQueue = [emailQueue, notificationQueue, orderQueue, prescriptionQueue]
    .find(q => q.name === `${queue}-queue`);

  if (!targetQueue) return res.status(404).json({ error: 'Queue not found' });

  await targetQueue.clean(0, 'completed');
  res.status(200).json({ success: true, message: 'Queue cleaned' });
});

export default router;

import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { protect } from '../middleware/auth.middleware';

const router = Router();
router.use(protect);

router.get('/profile', UserController.getProfile);
router.put('/profile', UserController.updateProfile);
router.get('/addresses', UserController.getAddresses);
router.post('/addresses', UserController.addAddress);
router.delete('/addresses/:id', UserController.deleteAddress);
router.put('/push-token', UserController.updatePushToken);

export default router;

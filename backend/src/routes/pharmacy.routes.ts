import { Router } from 'express';
import { PharmacyController } from '../controllers/pharmacy.controller';

const router = Router();

// GET /v1/pharmacy/contact - Returns pharmacy contact details
router.get('/contact', PharmacyController.getContact);

export default router;

import { Router } from 'express';
import {
  protect,
  authorize,
} from '../middleware/auth.middleware';
import { PrescriptionController } from '../controllers/prescription.controller';
import { getMessages, sendMessage } from '../controllers/prescriptionChat.controller';
import multer from 'multer';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
    files: 5,
  },
  fileFilter: (req, file, cb) => {
    console.log('📁 Multer received file:', file.fieldname, file.originalname, file.mimetype);
    const allowed = [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/webp',
      'image/heic',
      'image/heif',
      'application/octet-stream',
    ];
    if (allowed.includes(file.mimetype.toLowerCase())) {
      cb(null, true);
    } else {
      console.warn('⚠️ Multer rejected file type:', file.mimetype);
      cb(null, true); // Accept anyway to let controller handle it
    }
  },
});

const router = Router();

// ── Customer routes ────────────────────────

// Upload prescription photo
router.post(
  '/upload',
  protect,
  upload.array('images', 5),
  PrescriptionController.upload
);

// Get my prescriptions
router.get(
  '/my',
  protect,
  PrescriptionController.getMyPrescriptions
);

// Get single prescription
router.get(
  '/:id',
  protect,
  PrescriptionController.getById
);

// Delete my prescription
router.delete(
  '/:id',
  protect,
  PrescriptionController.deleteMyPrescription
);

// Get chat messages
router.get(
  '/:id/chat',
  protect,
  getMessages
);

// Send chat message
router.post(
  '/:id/chat',
  protect,
  sendMessage
);

// ── Admin routes ───────────────────────────

// Get all prescriptions
router.get(
  '/',
  protect,
  authorize('admin'),
  PrescriptionController.getAllPrescriptions
);

router.get(
  '/admin/all',
  protect,
  authorize('admin'),
  PrescriptionController.getAllPrescriptions
);

// Update status
router.put(
  '/:id/status',
  protect,
  authorize('admin'),
  PrescriptionController.updateStatus
);

router.patch(
  '/:id/status',
  protect,
  authorize('admin'),
  PrescriptionController.updateStatus
);

export default router;

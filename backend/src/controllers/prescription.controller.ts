import { Request, Response } from 'express';
import Prescription
  from '../models/Prescription';
import {
  uploadPrescriptionImage,
  deletePrescriptionImage,
} from '../services/upload.service';
import { socketEmitter } from '../services/socketEmitter';

export class PrescriptionController {

  // ── POST /v1/prescriptions/upload ──────────
  // Customer uploads prescription photo
  static async upload(req: Request, res: Response) {
    try {
      // Auth check — support both id and userId field names
      const userId = (req as any).user?._id || (req as any).user?.id || (req as any).user?.userId;
      const userName = (req as any).user?.name || 'A Customer';

      console.log('📋 [Prescription] Uploading for user:', userId);

      if (!userId) {
        return res.status(401).json({
          success: false,
          error: 'Session expired. Please log in again.',
        });
      }

      const files = req.files as Express.Multer.File[];
      if (!files || files.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'At least one prescription image is required.',
        });
      }

      const {
        patientName = '',
        doctorName = '',
        isUrgent = 'false',
        notes = '',
      } = req.body;

      const uploadResults = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        try {
          const result = await uploadPrescriptionImage(
            file.buffer,
            userId.toString(),
            Date.now().toString(),
            i
          );
          uploadResults.push({
            url: result.url,
            thumbnailUrl: result.thumbnailUrl,
            publicId: result.publicId,
          });
        } catch (uploadErr: any) {
          console.error(`❌ Cloudinary Upload Error [${i}]:`, uploadErr.message);
          return res.status(500).json({
            success: false,
            error: 'Image upload failed. Please try again.',
          });
        }
      }

      // ── Create Prescription Document ──────────
      const prescription = await Prescription.create({
        userId,
        images: uploadResults,
        patientName: patientName.trim(),
        doctorName: doctorName.trim(),
        note: notes.trim(),
        isUrgent: isUrgent === 'true',
        status: 'pending',
        source: 'mobile',
      });

      // Generate a user-friendly tracking ID
      const trackingId = `RX-${prescription._id.toString().slice(-6).toUpperCase()}`;

      // Update with trackingId for persistent reference
      prescription.trackingId = trackingId;
      await prescription.save();

      console.log('✅ Prescription Managed:', trackingId);

      // ── Notify Admin (Socket.io + Push) ───────
      try {
        socketEmitter.emitAdminNotification('NEW_PRESCRIPTION', {
          prescriptionId: prescription._id.toString(),
          trackingId: trackingId,
          userName: userName,
          isUrgent: prescription.isUrgent,
          timestamp: new Date()
        });

        // Potential for Push Notifications here if we have Expo tokens for admins
        // notificationService.sendToAdmins({ title: 'New Prescription', body: `Tracking ID: ${trackingId}` });

      } catch (err: any) {
        console.warn('⚠️ Admin notification failed:', err.message);
      }

      return res.status(201).json({
        success: true,
        message: 'Prescription uploaded successfully',
        data: {
          _id: prescription._id.toString(),
          trackingId: trackingId,
          status: 'pending',
          createdAt: prescription.createdAt,
          images: prescription.images.map(img => ({ url: img.url, publicId: img.publicId }))
        }
      });

    } catch (error: any) {
      console.error('❌ Prescription Controller Upload Error:', error);
      return res.status(500).json({
        success: false,
        error: error.message || 'Internal server error during upload.',
      });
    }
  }

  // ── GET /v1/prescriptions/my ───────────────
  // Customer views their prescriptions
  static async getMyPrescriptions(
    req: Request,
    res: Response
  ) {
    try {
      const userId = (req as any).user._id;
      const { page = 1, limit = 20 } = req.query;
      const skip =
        (Number(page) - 1) * Number(limit);

      const [prescriptions, total] =
        await Promise.all([
          Prescription.find({ userId })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit))
            .lean(),
          Prescription.countDocuments({ userId }),
        ]);

      return res.json({
        success: true,
        data: { prescriptions, total },
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        message: err.message,
      });
    }
  }

  // ── DELETE /v1/prescriptions/:id ──────────
  static async deleteMyPrescription(
    req: Request,
    res: Response
  ) {
    try {
      const userId = (req as any).user._id;
      const { id } = req.params;

      const prescription =
        await Prescription.findOne({
          _id: id,
          userId,
        });

      if (!prescription) {
        return res.status(404).json({
          success: false,
          error: 'Prescription not found or access denied.',
        });
      }

      // ── Delete from Cloudinary ────────────
      // Use the images array to delete all associated photos
      if (prescription.images && prescription.images.length > 0) {
        console.log(`🗑️ Deleting ${prescription.images.length} images for RX: ${prescription._id}`);
        for (const img of prescription.images) {
          if (img.publicId) {
            try {
              await deletePrescriptionImage(img.publicId);
            } catch (err: any) {
              console.warn(`⚠️ Cloudinary delete failed for ${img.publicId}:`, err.message);
            }
          }
        }
      }

      await Prescription.deleteOne({ _id: id });

      return res.json({
        success: true,
        message: 'Prescription deleted successfully',
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        message: err.message,
      });
    }
  }

  // ── ADMIN ROUTES ──────────────────────────

  // GET /v1/prescriptions (admin)
  static async getAllPrescriptions(req: Request, res: Response) {
    try {
      const {
        page = 1,
        limit = 20,
        status,
        urgent,
      } = req.query;

      const filter: any = {};
      if (status && status !== 'all') filter.status = status;
      if (urgent === 'true') filter.isUrgent = true;

      const skip = (Number(page) - 1) * Number(limit);

      const [prescriptions, total, pendingCount, urgentCount] = await Promise.all([
        Prescription.find(filter)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(Number(limit))
          .populate('userId', 'name email phone avatar')
          .lean(),
        Prescription.countDocuments(filter),
        Prescription.countDocuments({ status: 'pending' }),
        Prescription.countDocuments({ isUrgent: true, status: { $ne: 'approved' } }),
      ]);

      return res.json({
        success: true,
        data: {
          prescriptions,
          total,
          pendingCount,
          urgentCount,
          page: Number(page),
          pages: Math.ceil(total / Number(limit)),
        },
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        message: err.message,
      });
    }
  }

  // PUT /v1/prescriptions/:id/status (admin)
  static async updateStatus(req: Request, res: Response) {
    try {
      const adminId = (req as any).user._id;
      const { id } = req.params;
      const {
        status,
        adminNote = '',
        rejectionReason = '',
        suggestedMedicines = []
      } = req.body;

      const validStatuses = [
        'pending',
        'under_review',
        'verified',
        'approved',
        'rejected',
        'expired'
      ];

      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: `Invalid status. Use: ${validStatuses.join(', ')}`,
        });
      }

      const updateData: any = {
        status,
        adminNote,
        reviewedBy: adminId,
        reviewedAt: new Date(),
      };

      if (status === 'rejected') {
        updateData.rejectionReason = rejectionReason;
      }

      if (status === 'approved') {
        updateData.suggestedMedicines = suggestedMedicines;
      }

      const prescription = await Prescription.findByIdAndUpdate(
        id,
        { $set: updateData },
        { new: true }
      ).populate('userId', 'name email phone');

      if (!prescription) {
        return res.status(404).json({
          success: false,
          message: 'Prescription not found',
        });
      }

      // Notify customer
      socketEmitter.emitPrescriptionUpdate(
        prescription.prescriptionId,
        prescription.status,
        (prescription.userId as any)?._id || prescription.userId,
        prescription.adminNote
      );

      return res.json({
        success: true,
        data: prescription,
        message: `Status updated to ${status}`,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        message: err.message,
      });
    }
  }

  // GET /v1/prescriptions/:id (admin/customer)
  static async getById(
    req: Request,
    res: Response
  ) {
    try {
      const userId = (req as any).user._id;
      const role = (req as any).user.role;
      const { id } = req.params;

      const filter: any = { _id: id };
      // Customer can only see own
      if (role !== 'admin') {
        filter.userId = userId;
      }

      const prescription =
        await Prescription.findOne(filter)
          .populate(
            'userId',
            'name email phone'
          )
          .lean();

      if (!prescription) {
        return res.status(404).json({
          success: false,
          message: 'Prescription not found',
        });
      }

      return res.json({
        success: true,
        data: prescription,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        message: err.message,
      });
    }
  }
}

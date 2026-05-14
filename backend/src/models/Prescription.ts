import mongoose, { Document, Schema }
  from 'mongoose';

export interface IPrescription extends Document {
  prescriptionId: string;
  trackingId?: string; // Add this for user-friendly reference
  userId: mongoose.Types.ObjectId;
  images: Array<{
    url: string;
    thumbnailUrl: string;
    publicId: string;
  }>;
  patientName?: string;
  doctorName?: string;
  note: string;
  isUrgent: boolean;
  status:
    | 'pending'
    | 'under_review'
    | 'verified'
    | 'approved'
    | 'rejected'
    | 'expired';
  adminNote: string;
  rejectionReason?: string;
  suggestedMedicines: Array<{
    medicine: mongoose.Types.ObjectId;
    dosage: string;
    quantity: number;
    note: string;
  }>;
  reviewedBy?: mongoose.Types.ObjectId;
  reviewedAt?: Date;
  source: 'mobile' | 'web';
  createdAt: Date;
  updatedAt: Date;
}

const PrescriptionSchema = new Schema(
  {
    prescriptionId: {
      type: String,
      unique: true,
      default: () =>
        'RX' +
        Date.now().toString().slice(-8) +
        Math.random()
          .toString(36)
          .slice(2, 5)
          .toUpperCase(),
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    images: [
      {
        url: { type: String, required: true },
        thumbnailUrl: { type: String, default: '' },
        publicId: { type: String, default: '' },
      },
    ],
    trackingId: {
      type: String,
      unique: true,
      sparse: true, // Allow it to be set later or be null for old records
    },
    patientName: { type: String, default: '' },
    doctorName: { type: String, default: '' },
    isUrgent: { type: Boolean, default: false },
    // Optional note from customer
    note: {
      type: String,
      default: '',
      maxlength: 500,
    },
    status: {
      type: String,
      enum: [
        'pending',
        'under_review',
        'verified',
        'approved',
        'rejected',
        'expired',
      ],
      default: 'pending',
    },
    adminNote: {
      type: String,
      default: '',
    },
    rejectionReason: {
      type: String,
      default: '',
    },
    suggestedMedicines: [{
      medicine: { type: Schema.Types.ObjectId, ref: 'Product' },
      dosage: { type: String, default: '' },
      quantity: { type: Number, default: 1 },
      note: { type: String, default: '' }
    }],
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    source: {
      type: String,
      enum: ['mobile', 'web'],
      default: 'mobile',
    },
  },
  { timestamps: true }
);

PrescriptionSchema.index({ isUrgent: 1, status: 1, createdAt: -1 });

PrescriptionSchema.index({
  userId: 1,
  createdAt: -1,
});
PrescriptionSchema.index({ status: 1 });

export default
  mongoose.models.Prescription as
    mongoose.Model<IPrescription> ||
  mongoose.model<IPrescription>(
    'Prescription',
    PrescriptionSchema
  );

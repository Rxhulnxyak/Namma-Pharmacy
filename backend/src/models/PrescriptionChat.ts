import mongoose, { Schema, Document } from 'mongoose';

export interface IPrescriptionChat extends Document {
  prescriptionId: mongoose.Types.ObjectId;
  sender: mongoose.Types.ObjectId;
  senderRole: 'user' | 'admin';
  content: string;
  imageUrl?: string;
  messageType: 'text' | 'image' | 'system';
  readBy: { user: mongoose.Types.ObjectId; readAt: Date }[];
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const PrescriptionChatSchema = new Schema(
  {
    prescriptionId: { type: Schema.Types.ObjectId, ref: 'Prescription', required: true, index: true },
    sender: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    senderRole: { type: String, enum: ['user', 'admin'], required: true },
    content: { type: String, trim: true, maxlength: 2000, default: '' },
    imageUrl: { type: String },
    messageType: { type: String, enum: ['text', 'image', 'system'], default: 'text' },
    readBy: [
      {
        user: { type: Schema.Types.ObjectId, ref: 'User' },
        readAt: { type: Date, default: Date.now },
      },
    ],
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

PrescriptionChatSchema.index({ prescriptionId: 1, createdAt: 1 });
PrescriptionChatSchema.index({ prescriptionId: 1, isRead: 1 });

export default mongoose.model<IPrescriptionChat>('PrescriptionChat', PrescriptionChatSchema);

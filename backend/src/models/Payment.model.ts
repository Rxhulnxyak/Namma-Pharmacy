import mongoose, { Schema } from 'mongoose';

const PaymentSchema = new Schema({
  orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true },
  gateway: { type: String, enum: ['razorpay', 'paypal', 'cod'], required: true },
  razorpayOrderId: { type: String, default: null },
  razorpayPaymentId: { type: String, default: null },
  razorpaySignature: { type: String, default: null },
  paypalOrderId: { type: String, default: null },
  paypalCaptureId: { type: String, default: null },
  paypalPayerId: { type: String, default: null },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  status: { 
    type: String, 
    enum: ['pending', 'captured', 'failed', 'refunded'], 
    default: 'pending' 
  },
  method: { type: String, default: null }, // e.g., 'upi', 'card'
  refundId: { type: String, default: null },
  refundAmount: { type: Number, default: 0 },
  refundReason: { type: String, default: null },
  webhookVerified: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model('Payment', PaymentSchema);

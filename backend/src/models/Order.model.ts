import mongoose, { Schema, Document } from 'mongoose';

const OrderSchema = new Schema({
  orderId: {
    type: String,
    unique: true,
  },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    product: { type: Schema.Types.ObjectId, ref: 'Product' },
    name: { type: String, required: true },
    genericName: { type: String, default: '' },
    image: { type: String, default: '' },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true },
    mrp: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    requiresPrescription: { type: Boolean, default: false },
  }],
  subtotal: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  couponCode: { type: String, default: null },
  couponDiscount: { type: Number, default: 0 },
  deliveryFee: { type: Number, default: 0 },
  tax: { type: Number, default: 0 },
  total: { type: Number, required: true },
  paymentMethod: {
    type: String,
    enum: ['razorpay', 'paypal', 'cod'],
    required: true
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  status: {
    type: String,
    enum: ['placed', 'confirmed', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'refunded'],
    default: 'placed',
  },
  shippingAddress: {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    addressLine1: { type: String, required: true },
    addressLine2: { type: String, default: '' },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    lat: { type: Number, default: null },
    lng: { type: Number, default: null },
  },
  razorpayOrderId: { type: String, default: null },
  paypalOrderId: { type: String, default: null },
  invoice: {
    invoiceNumber: { type: String, default: null },
    pdfUrl: { type: String, default: null },
    cloudinaryPublicId: { type: String, default: null },
    generatedAt: { type: Date, default: null },
  },
  // Status timeline history
  statusTimeline: [{
    status:    { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    note:      { type: String, default: '' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  }],
  deliveryAgent: {
    name:  { type: String, default: '' },
    phone: { type: String, default: '' },
    location: {
      lat: { type: Number },
      lng: { type: Number },
    },
    currentLat:  { type: Number, default: null },
    currentLng:  { type: Number, default: null },
    lastUpdated: { type: Date, default: null },
  },

  // Cancellation
  cancellationReason: { type: String, default: '' },
  cancelledAt:        { type: Date },
  cancelledBy:        { type: String, enum: ['user', 'admin', 'system'], default: 'user' },

  // Rating & review
  rating: {
    stars:   { type: Number, min: 1, max: 5 },
    review:  { type: String, default: '' },
    ratedAt: { type: Date },
  },

  // Invoice
  invoiceUrl: { type: String, default: '' },

  // Estimated delivery
  estimatedDelivery: { type: Date },

  // Delivery charge
  deliveryCharge: { type: Number, default: 0 },
  prescription: { type: Schema.Types.ObjectId, ref: 'Prescription', default: null },
  pharmacyContact: {
    name: {
      type: String,
      default: 'Nexus Pharmacy',
    },
    phone: {
      type: String,
      default: process.env.PHARMACY_PHONE ||
        '9999999999',
    },
    whatsapp: {
      type: String,
      default: process.env.PHARMACY_WHATSAPP ||
        '9999999999',
    },
    email: {
      type: String,
      default: process.env.PHARMACY_EMAIL ||
        'support@nexuspharmacy.com',
    },
    address: {
      type: String,
      default: process.env.PHARMACY_ADDRESS ||
        'Nexus Pharmacy, Bengaluru',
    },
    timing: {
      type: String,
      default: 'Mon-Sat 9AM-9PM, Sun 10AM-6PM',
    },
    isOpen: {
      type: Boolean,
      default: true,
    },
  },
}, { timestamps: true });

// Auto-generate orderId
OrderSchema.pre('save', function (next) {
  if (this.isNew || !this.orderId) {
    this.orderId = 'NP-' + new Date().getFullYear() + '-' +
      Math.random().toString(36).substring(2, 8).toUpperCase();
  }
  next();
});

// Indexes for fast queries
OrderSchema.index({ user: 1, status: 1, createdAt: -1 });
OrderSchema.index({ user: 1, createdAt: -1 });
OrderSchema.index({ status: 1, createdAt: -1 });

export interface IOrder extends Document {
  orderId: string;
  user: mongoose.Types.ObjectId;
  items: any[];
  subtotal: number;
  discount: number;
  couponCode: string | null;
  couponDiscount: number;
  deliveryFee: number;
  tax: number;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  shippingAddress: any;
  razorpayOrderId?: string;
  paypalOrderId?: string;
  invoice?: any;
  statusTimeline: Array<{
    status: string;
    timestamp: Date;
    note?: string;
    updatedBy?: mongoose.Types.ObjectId;
  }>;
  deliveryAgent?: {
    name: string;
    phone: string;
    location: {
      lat?: number;
      lng?: number;
    };
    currentLat?: number;
    currentLng?: number;
    lastUpdated?: Date;
  };
  cancellationReason?: string;
  cancelledAt?: Date;
  cancelledBy?: string;
  rating?: {
    stars: number;
    review: string;
    ratedAt: Date;
  };
  invoiceUrl: string;
  estimatedDelivery?: Date;
  deliveryCharge: number;
  prescription?: mongoose.Types.ObjectId;
  pharmacyContact?: any;
  createdAt: Date;
  updatedAt: Date;
}

export default mongoose.model<IOrder>('Order', OrderSchema);

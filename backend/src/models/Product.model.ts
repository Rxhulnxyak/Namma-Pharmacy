import mongoose, { Schema, Document } from 'mongoose';

export interface IProduct extends Document {
  name: string;
  genericName: string;
  slug: string;
  sku: string;
  manufacturer: string;
  brand: string;
  category: mongoose.Types.ObjectId;
  price: number;
  mrp: number;
  discountPercent: number;
  images: any[];
  description: string;
  uses: string;
  sideEffects: string;
  dosage: string;
  precautions: string;
  storageInstructions: string;
  composition: string;
  packSize: string;
  packType: string;
  requiresPrescription: boolean;
  inStock: boolean;
  stockQuantity: number;
  lowStockThreshold: number;
  rating: number;
  reviewCount: number;
  tags: string[];
  searchKeywords: string[];
  substitutes: mongoose.Types.ObjectId[];
  isActive: boolean;
  isFeatured: boolean;
  soldCount: number;
  expiryDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema: Schema = new Schema({
  name: { type: String, required: true },
  genericName: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  sku: { type: String, required: true, unique: true },
  manufacturer: { type: String, required: true },
  brand: { type: String, required: true },
  category: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
  price: { type: Number, required: true },
  mrp: { type: Number, required: true },
  discountPercent: { type: Number, default: 0 },
  images: [{
    url: String,
    publicId: String,
    isPrimary: { type: Boolean, default: false }
  }],
  description: { type: String },
  uses: { type: String },
  sideEffects: { type: String },
  dosage: { type: String },
  precautions: { type: String },
  storageInstructions: { type: String },
  composition: { type: String },
  packSize: { type: String },
  packType: { type: String, enum: ['strip', 'bottle', 'tube', 'sachet', 'device', 'other'] },
  requiresPrescription: { type: Boolean, default: false },
  inStock: { type: Boolean, default: true },
  stockQuantity: { type: Number, default: 0 },
  lowStockThreshold: { type: Number, default: 10 },
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  tags: [String],
  searchKeywords: [String],
  substitutes: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  soldCount: { type: Number, default: 0 },
  expiryDate: { type: Date }
}, {
  timestamps: true
});

ProductSchema.index({ name: 'text', genericName: 'text', tags: 'text', searchKeywords: 'text' });

// High-Performance Indexes
ProductSchema.index({ isActive: 1 });
ProductSchema.index({ category: 1, isActive: 1 });
ProductSchema.index({ name: 'text', description: 'text' });
ProductSchema.index({ price: 1, isActive: 1 });
ProductSchema.index({ createdAt: -1 });
ProductSchema.index({ stockQuantity: 1, isActive: 1 });
ProductSchema.index({ brand: 1, isActive: 1 });
ProductSchema.index({ isFeatured: 1, isActive: 1, soldCount: -1 });

const Product = mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);
export default Product;

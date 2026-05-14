import mongoose, { Schema, Document } from 'mongoose';

export interface ICategory extends Document {
  name: string;
  slug: string;
  image?: string;
  description?: string;
  isActive: boolean;
}

const CategorySchema: Schema = new Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true },
  image: { type: String },
  description: { type: String },
  isActive: { type: Boolean, default: true }
}, {
  timestamps: true
});

// High-Performance Indexes
CategorySchema.index({ isActive: 1 });
CategorySchema.index({ name: 1 }, { unique: true });
CategorySchema.index({ slug: 1 }, { unique: true });
CategorySchema.index({ sortOrder: 1, isActive: 1 });

const Category = mongoose.model<ICategory>('Category', CategorySchema);
export default Category;

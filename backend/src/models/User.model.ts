import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  name: string;
  email?: string;
  phone?: string;
  passwordHash?: string;
  googleId?: string;
  twitterId?: string;
  avatar?: string;
  authProvider?: 'local' | 'google' | 'twitter';
  isVerified?: boolean;
  dateOfBirth?: Date;
  gender?: string;
  addresses: any[];
  healthProfile: any;
  fcmTokens: string[];
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  isBlocked: boolean;
  loyaltyPoints: number;
  role: 'user' | 'admin' | 'delivery';
  expoPushToken?: string;
  lastLoginAt?: Date;
  resetPasswordOTP?: string;
  resetPasswordOTPExpires?: Date;
  comparePassword(password: string): Promise<boolean>;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema: Schema = new Schema({
  name: { type: String, required: true },
  email: { type: String, lowercase: true, trim: true },
  phone: { type: String },
  passwordHash: { type: String, select: false },
  googleId: { type: String },
  twitterId: { type: String },
  avatar: { type: String, default: null },
  authProvider: { type: String, enum: ['local', 'google', 'twitter'], default: 'local' },
  isVerified: { type: Boolean, default: false },
  dateOfBirth: { type: Date },
  gender: { type: String },
  addresses: [{
    label: String,
    fullName: String,
    phone: String,
    line1: String,
    line2: String,
    city: String,
    state: String,
    pincode: String,
    isDefault: { type: Boolean, default: false }
  }],
  healthProfile: {
    bloodGroup: String,
    allergies: [String],
    chronicConditions: [String],
    currentMedications: [String]
  },
  fcmTokens: [String],
  isEmailVerified: { type: Boolean, default: false },
  isPhoneVerified: { type: Boolean, default: false },
  isBlocked: { type: Boolean, default: false },
  loyaltyPoints: { type: Number, default: 0 },
  role: { type: String, enum: ['user', 'admin', 'delivery'], default: 'user' },
  expoPushToken: { type: String, default: null },
  lastLoginAt: { type: Date },
  resetPasswordOTP: { type: String, default: null },
  resetPasswordOTPExpires: { type: Date, default: null },
  isActive: { type: Boolean, default: true },
}, {
  timestamps: true
});

UserSchema.pre<IUser>('save', async function(next) {
  if (!this.isModified('passwordHash') || !this.passwordHash) return next();
  this.passwordHash = await bcrypt.hash(this.passwordHash, 10);
});

UserSchema.index({ email: 1 }, { unique: true, sparse: true });
UserSchema.index({ phone: 1 }, { unique: true, sparse: true });
UserSchema.index({ googleId: 1 }, { unique: true, sparse: true });
UserSchema.index({ twitterId: 1 }, { unique: true, sparse: true });
UserSchema.index({ role: 1 });
UserSchema.index({ createdAt: -1 });

UserSchema.methods.comparePassword = async function(password: string) {
  return bcrypt.compare(password, this.passwordHash);
};

export default mongoose.model<IUser>('User', UserSchema);

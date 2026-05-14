import mongoose from 'mongoose';

const PharmacySettingsSchema = new mongoose.Schema({
  key: { 
    type: String, 
    required: true, 
    trim: true,
  },
  value: { 
    type: String, 
    required: true, 
    trim: true 
  },
  label: { 
    type: String, 
    default: '' 
  },
}, { 
  timestamps: true,
  collection: 'pharmacy_settings'
});

PharmacySettingsSchema.index({ key: 1 }, { unique: true });

export default mongoose.model('PharmacySettings', PharmacySettingsSchema);

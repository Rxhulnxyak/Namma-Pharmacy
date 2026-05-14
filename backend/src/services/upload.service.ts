import { v2 as cloudinary } from 'cloudinary';
import path from 'path';
import fs from 'fs';

export interface UploadResult {
  url: string;
  thumbnailUrl: string;
  publicId: string;
  bytes: number;
  format: string;
}

export const uploadPrescriptionImage = async (
  fileBuffer: Buffer,
  userId: string,
  timestamp?: string,
  index?: number
): Promise<UploadResult> => {
  const isCloudinaryConfigured = 
    process.env.CLOUDINARY_CLOUD_NAME && 
    process.env.CLOUDINARY_API_KEY && 
    process.env.CLOUDINARY_API_SECRET;

  if (isCloudinaryConfigured) {
    // Configure cloudinary
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key:    process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });

    const dataUri = `data:image/jpeg;base64,${fileBuffer.toString('base64')}`;
    console.log('☁️ Uploading to Cloudinary...');

    const result = await cloudinary.uploader.upload(dataUri, {
      folder: `nexus_pharmacy/prescriptions/${userId}`,
      resource_type: 'image',
      transformation: [{ width: 1200, height: 1600, crop: 'limit', quality: 80 }],
    });

    const thumbnailUrl = cloudinary.url(result.public_id, {
      width: 400, height: 533, crop: 'fill', quality: 70, format: 'jpg'
    });

    return {
      url: result.secure_url,
      thumbnailUrl,
      publicId: result.public_id,
      bytes: result.bytes,
      format: result.format,
    };
  } else {
    // LOCAL FALLBACK
    console.warn('⚠️ Cloudinary NOT configured — using local file storage fallback');
    const fileName = `prescription_${timestamp || Date.now()}_${index ?? Math.round(Math.random() * 1E9)}.jpg`;
    const filePath = path.join(__dirname, '../../uploads', fileName);
    
    // Write buffer directly to file
    fs.writeFileSync(filePath, fileBuffer);
    
    const backendUrl = process.env.BACKEND_URL || `http://10.14.180.72:${process.env.PORT || 5000}`;
    const localUrl = `${backendUrl}/uploads/${fileName}`;
    
    console.log('📁 Local file saved:', localUrl);
    
    return {
      url: localUrl,
      thumbnailUrl: localUrl, // Use same for thumb locally
      publicId: fileName,
      bytes: fileBuffer.length,
      format: 'jpg',
    };
  }
};

export const deletePrescriptionImage = async (publicId: string): Promise<void> => {
  try {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key:    process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
    await cloudinary.uploader.destroy(publicId);
    console.log('✅ Image deleted:', publicId);
  } catch (err: any) {
    console.error('⚠️ Delete failed:', err.message);
  }
};

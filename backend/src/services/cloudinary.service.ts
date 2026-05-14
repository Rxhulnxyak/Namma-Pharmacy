import { v2 as cloudinary } from 'cloudinary';

// Configure cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export interface UploadResult {
  url: string;
  thumbnailUrl: string;
  publicId: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
}

// Upload base64 image to Cloudinary
export const uploadBase64Image = async (
  base64: string,
  folder: string = 'nexus_pharmacy',
  options: {
    width?: number;
    height?: number;
    quality?: string | number;
    tags?: string[];
  } = {}
): Promise<UploadResult> => {
  // Add data URL prefix if missing
  const dataUri = base64.startsWith('data:') ? base64 : `data:image/jpeg;base64,${base64}`;

  try {
    console.log('☁️ Uploading to Cloudinary...', `folder: ${folder}`);

    const result = await cloudinary.uploader.upload(dataUri, {
      folder,
      resource_type: 'image',
      quality: options.quality || 'auto',
      fetch_format: 'auto',
      tags: options.tags || [],
      transformation: [
        {
          width: options.width || 1200,
          height: options.height || 1600,
          crop: 'limit',
          quality: 'auto',
        },
      ],
    });

    // Generate thumbnail URL
    const thumbnailUrl = cloudinary.url(result.public_id, {
      width: 300,
      height: 400,
      crop: 'fill',
      quality: 'auto',
      format: 'jpg',
    });

    console.log('✅ Cloudinary upload success:', result.secure_url);

    return {
      url: result.secure_url,
      thumbnailUrl,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
      format: result.format,
      bytes: result.bytes,
    };
  } catch (err: any) {
    console.error('❌ Cloudinary upload failed:', err.message);
    throw new Error('Image upload failed: ' + err.message);
  }
};

// Delete image from Cloudinary
export const deleteImage = async (publicId: string): Promise<void> => {
  try {
    await cloudinary.uploader.destroy(publicId);
    console.log('✅ Image deleted:', publicId);
  } catch (err: any) {
    console.error('❌ Delete failed:', err.message);
  }
};

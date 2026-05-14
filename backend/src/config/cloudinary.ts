import { v2 as cloudinary } from 'cloudinary';

// Note: dotenv.config() should have already been called in app.ts or server.ts
// but we include it here just in case this file is imported in a script
import dotenv from 'dotenv';
dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Add this to verify values are loading correctly
console.log('Cloudinary loaded:', {
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY ? 'SET' : 'MISSING',
  api_secret: process.env.CLOUDINARY_API_SECRET ? 'SET' : 'MISSING',
});

export default cloudinary;

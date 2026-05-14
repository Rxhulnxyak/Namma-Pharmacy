import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'AIza_placeholder');

export class PrescriptionService {
  static async analyzePrescription(imageUrl: string) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      
      // Fetch image and convert to base64
      const response = await fetch(imageUrl);
      const buffer = await response.arrayBuffer();
      const base64 = Buffer.from(buffer).toString('base64');

      const prompt = `
        Extract all medicines from this prescription. 
        Return ONLY a JSON object with the following structure:
        {
          "medicines": [
            { "name": "string", "dosage": "string", "frequency": "string", "duration": "string", "quantity": number }
          ],
          "doctorName": "string",
          "patientName": "string",
          "confidence": number (0-1)
        }
        If a field is not found, leave it as null or empty string.
      `;

      const result = await model.generateContent([
        {
          inlineData: {
            data: base64,
            mimeType: 'image/jpeg'
          }
        },
        prompt
      ]);

      const text = result.response.text();
      // Basic JSON extraction from markdown
      const jsonStr = text.replace(/```json|```/g, '').trim();
      return JSON.parse(jsonStr);
    } catch (error: any) {
      console.error('Gemini AI Analysis Error:', error);
      return null;
    }
  }
}

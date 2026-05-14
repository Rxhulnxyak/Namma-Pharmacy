import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

const genAI = new GoogleGenerativeAI(
  process.env.GEMINI_API_KEY!
);

const MODELS_TO_TRY = [
  'gemini-2.0-flash-lite',
  'gemini-2.0-flash-exp',
  'gemini-1.5-flash',
  'gemini-1.5-flash-002',
  'gemini-1.5-pro',
  'gemini-1.5-pro-002',
  'gemini-pro',
];

async function testModels() {
  console.log('🔍 Testing Gemini models...\n');

  for (const modelName of MODELS_TO_TRY) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
      });
      const result = await model
        .generateContent('Say OK');
      const text = result.response.text();
      console.log(`✅ ${modelName} → WORKS: ${text}`);
    } catch (err: any) {
      console.log(`❌ ${modelName} →`);
      console.dir(err, { depth: null });
    }
  }
}

testModels();

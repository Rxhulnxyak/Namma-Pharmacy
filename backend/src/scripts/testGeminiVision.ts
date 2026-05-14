import {
  GoogleGenerativeAI
} from '@google/generative-ai';
import * as fs from 'fs';
import * as path from 'path';
import dotenv from 'dotenv';
dotenv.config();

async function testVision() {
  const apiKey = process.env.GEMINI_API_KEY;
  console.log('API Key:', apiKey
    ? apiKey.slice(0, 15) + '...'
    : 'MISSING'
  );

  if (!apiKey) {
    console.error('❌ No API key found');
    process.exit(1);
  }

  const genAI = new GoogleGenerativeAI(apiKey);

  const MODELS = [
    'gemini-2.0-flash-lite',
    'gemini-2.0-flash-exp',
    'gemini-1.5-flash',
    'gemini-1.5-flash-002',
    'gemini-1.5-pro',
    'gemini-pro-vision',
  ];

  for (const modelName of MODELS) {
    try {
      console.log(`\n🔄 Testing: ${modelName}`);
      const model = genAI.getGenerativeModel({
        model: modelName,
      });

      // Test 1: Text only
      const textResult =
        await model.generateContent(
          'Say: WORKS'
        );
      console.log(
        `  Text: ✅ ${
          textResult.response.text()
        }`
      );

      // Test 2: Vision with tiny test image
      // 1x1 red pixel in base64
      const testPixel =
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB' +
        'CAYAAAAfFcSJAAAADUlEQVR42mP8/5+h' +
        'HgAHggJ/PchI6QAAAABJRU5ErkJggg==';

      const visionResult =
        await model.generateContent([
          {
            inlineData: {
              mimeType: 'image/png',
              data: testPixel,
            },
          },
          { text: 'Describe this image' },
        ]);
      console.log(
        `  Vision: ✅ ${
          visionResult.response.text()
            .slice(0, 50)
        }`
      );

      console.log(
        `\n✅ USE THIS MODEL: ${modelName}`
      );
      process.exit(0);

    } catch (err: any) {
      console.log(
        `  ❌ ${err.message.slice(0, 80)}`
      );
    }
  }

  console.log(
    '\n❌ All models failed'
  );
  process.exit(1);
}

testVision();

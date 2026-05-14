import dotenv from 'dotenv';
dotenv.config();
import { v2 as cloudinary } from 'cloudinary';
import {
  GoogleGenerativeAI
} from '@google/generative-ai';

async function verify() {
  console.log('\n=== CHECKING SERVICES ===\n');

  // ── Check .env values ──
  console.log('📋 ENV VALUES:');
  console.log(
    '  CLOUDINARY_CLOUD_NAME:',
    process.env.CLOUDINARY_CLOUD_NAME ||
    '❌ MISSING'
  );
  console.log(
    '  CLOUDINARY_API_KEY:',
    process.env.CLOUDINARY_API_KEY
      ? '✅ SET'
      : '❌ MISSING'
  );
  console.log(
    '  CLOUDINARY_API_SECRET:',
    process.env.CLOUDINARY_API_SECRET
      ? '✅ SET'
      : '❌ MISSING'
  );
  console.log(
    '  GEMINI_API_KEY:',
    process.env.GEMINI_API_KEY
      ? `✅ ${
          process.env.GEMINI_API_KEY
            .slice(0, 12)
        }...`
      : '❌ MISSING'
  );

  // ── Test Cloudinary ────
  console.log('\n☁️  TESTING CLOUDINARY...');
  try {
    cloudinary.config({
      cloud_name:
        process.env.CLOUDINARY_CLOUD_NAME,
      api_key:
        process.env.CLOUDINARY_API_KEY,
      api_secret:
        process.env.CLOUDINARY_API_SECRET,
    });

    const result = await cloudinary.api.ping();
    console.log('  ✅ Cloudinary connected!');
    console.log(
      '  Cloud name:',
      process.env.CLOUDINARY_CLOUD_NAME
    );
  } catch (err: any) {
    const msg = err.message || JSON.stringify(err) || 'Unknown error';
    console.error(
      '  ❌ Cloudinary failed:',
      msg
    );
    if (msg.includes('cloud_name')) {
      console.error(
        '  → Wrong cloud_name in .env\n' +
        '  → Go to cloudinary.com dashboard\n' +
        '  → Copy exact cloud name'
      );
    }
  }

  // ── Test Gemini ────────
  console.log('\n🤖 TESTING GEMINI...');
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    console.error('  ❌ No API key');
  } else {
    const genAI =
      new GoogleGenerativeAI(apiKey);

    const models = [
      'gemini-2.0-flash-lite',
      'gemini-1.5-flash',
      'gemini-1.5-pro',
    ];

    let found = false;
    for (const name of models) {
      try {
        const model =
          genAI.getGenerativeModel({
            model: name
          });
        const r =
          await model.generateContent('OK');
        console.log(
          `  ✅ ${name} WORKS`
        );
        found = true;
        break;
      } catch (err: any) {
        console.log(
          `  ❌ ${name}: ${
            err.message.slice(0, 50)
          }`
        );
      }
    }

    if (!found) {
      console.error(
        '\n  All models failed.\n' +
        '  Create new API key at:\n' +
        '  https://aistudio.google.com/' +
        'app/apikey\n' +
        '  Select: Create in NEW PROJECT'
      );
    }
  }

  console.log('\n=== DONE ===\n');
  process.exit(0);
}

verify();

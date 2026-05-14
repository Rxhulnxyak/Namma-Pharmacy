import {
  GoogleGenerativeAI,
  GenerativeModel,
  HarmCategory,
  HarmBlockThreshold,
} from '@google/generative-ai';

let geminiModel: GenerativeModel | null = null;
let geminiAvailable = false;

const SAFETY = [
  {
    category: HarmCategory.HARM_CATEGORY_HARASSMENT,
    threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
  },
  {
    category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
    threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
  },
  {
    category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
    threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
  },
  {
    category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
    threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
  },
];

const MODELS = [
  'gemini-2.0-flash',
  'gemini-2.0-flash-lite',
  'gemini-1.5-flash',
  'gemini-1.5-flash-latest',
  'gemini-1.5-pro',
];

export const initGemini =
  async (): Promise<boolean> => {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey ||
        apiKey.trim() === '' ||
        apiKey === 'your_gemini_api_key_here') {
      console.warn(
        '⚠️  GEMINI_API_KEY missing in .env - AI features disabled'
      );
      return false;
    }

    const genAI =
      new GoogleGenerativeAI(apiKey.trim());

    for (const modelName of MODELS) {
      try {
        const model = genAI.getGenerativeModel({
          model: modelName,
          generationConfig: {
            temperature: 0.4,
            topK: 32,
            topP: 0.95,
            maxOutputTokens: 2048,
          },
          safetySettings: SAFETY,
        });

        // Test with simple text first
        await model.generateContent('Hi');
        
        geminiModel = model;
        geminiAvailable = true;
        console.log(`✅ Gemini ready: ${modelName}`);
        return true;

      } catch (err: any) {
        const msg = err.message || '';
        const reason = msg.includes('quota') || msg.includes('RESOURCE_EXHAUSTED') ? 'quota exceeded'
          : msg.includes('not found') ? 'not available'
          : 'unknown error';
          
        console.warn(`⚠️  ${modelName}: ${reason}`);
      }
    }

    console.warn('⚠️  Gemini unavailable — AI chat will return fallback responses');
    return false;
  };

export const isGeminiAvailable = (): boolean => geminiAvailable;

export const getGeminiModel =
  (): GenerativeModel | null => geminiModel;

// Force reinitialize (call if model becomes null)
export const reinitGemini =
  async (): Promise<boolean> => {
    geminiModel = null;
    return initGemini();
  };

export const testGeminiConnection =
  async (): Promise<boolean> => {
    return !!geminiModel;
  };

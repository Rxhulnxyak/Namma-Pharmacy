import {
  GoogleGenerativeAI,
  HarmCategory,
  HarmBlockThreshold,
} from '@google/generative-ai';

// ── CONSTANTS ──────────────────────────────────

const SAFETY_SETTINGS = [
  {
    category:
      HarmCategory.HARM_CATEGORY_HARASSMENT,
    threshold:
      HarmBlockThreshold.BLOCK_ONLY_HIGH,
  },
  {
    category:
      HarmCategory.HARM_CATEGORY_HATE_SPEECH,
    threshold:
      HarmBlockThreshold.BLOCK_ONLY_HIGH,
  },
  {
    category:
      HarmCategory
        .HARM_CATEGORY_SEXUALLY_EXPLICIT,
    threshold:
      HarmBlockThreshold.BLOCK_ONLY_HIGH,
  },
  {
    category:
      HarmCategory
        .HARM_CATEGORY_DANGEROUS_CONTENT,
    threshold:
      HarmBlockThreshold.BLOCK_ONLY_HIGH,
  },
];

const VISION_MODELS = [
  'gemini-2.0-flash-lite',
  'gemini-2.0-flash-exp',
  'gemini-1.5-flash',
  'gemini-1.5-flash-002',
  'gemini-1.5-pro',
  'gemini-pro-vision',
];

const TEXT_MODELS = [
  'gemini-2.0-flash-lite',
  'gemini-2.0-flash-exp',
  'gemini-1.5-flash',
  'gemini-1.5-flash-002',
  'gemini-1.5-pro',
];

// ── SYSTEM PROMPT ──────────────────────────────

const PHARMACY_SYSTEM_PROMPT = `
You are MediBot, an expert AI health assistant for Nexus Pharmacy in India.

Capabilities & Context:
- You have access to the user's recent orders and current cart items (provided in [CONTEXT] blocks).
- You provide medicine info, health tips, and help with orders/prescriptions.

Rich UI Formatting (JSON Markers):
When helpful, embed one of these JSON markers at the END of your text response:
1. Product Card: Use [PRODUCT_CARD:{"id":"..."}] to show a specific product.
2. Order Status: Use [ORDER_STATUS:{"id":"..."}] to show a detailed tracker for that order.
3. Action Button: Use [ACTION:{"label":"...", "route":"..."}] to suggest a next step (e.g., "Upload Rx").

Rules:
1. If user asks "where is my order", look at the context and use [ORDER_STATUS].
2. If suggesting a medicine we sell, use [PRODUCT_CARD].
3. recommend doctors for serious issues; never prescribe.
4. Keep text concise and friendly 💊.
5. End with disclaimer: "Consult a doctor for medical advice."
`;

// ── HELPER: Get Gemini Client ──────────────────

const getGenAI = (): GoogleGenerativeAI => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey.trim() === '') {
    throw new Error(
      'GEMINI_API_KEY missing in .env. ' +
      'Get from: aistudio.google.com/app/apikey'
    );
  }

  return new GoogleGenerativeAI(apiKey.trim());
};

// ── HELPER: Clean base64 ───────────────────────

const cleanBase64 = (raw: string): string => {
  if (raw.includes(';base64,')) {
    return raw.split(';base64,')[1];
  }
  if (raw.includes(',')) {
    return raw.split(',')[1];
  }
  return raw;
};

// ── HELPER: Parse JSON from response ──────────

const parseJsonResponse = (text: string): any => {
  let clean = text
    .replace(/```json/gi, '')
    .replace(/```/g, '')
    .trim();

  const start = clean.indexOf('{');
  const end = clean.lastIndexOf('}');

  if (start === -1 || end === -1) {
    return null;
  }

  return JSON.parse(clean.slice(start, end + 1));
};

// ── CHAT WITH AI ───────────────────────────────

export const chatWithAI = async (
  message: string,
  history: Array<{
    role: 'user' | 'model';
    parts: string;
  }> = []
): Promise<string> => {
  const genAI = getGenAI();
  let lastError = '';

  for (const modelName of TEXT_MODELS) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1024,
        },
        safetySettings: SAFETY_SETTINGS,
      });

      const chat = model.startChat({
        history: [
          {
            role: 'user',
            parts: [{
              text: PHARMACY_SYSTEM_PROMPT
            }],
          },
          {
            role: 'model',
            parts: [{
              text: '👋 Hi! I am MediBot. ' +
                'How can I help you today? 💊'
            }],
          },
          ...history.map(h => ({
            role: h.role,
            parts: [{ text: h.parts }],
          })),
        ],
      });

      const result =
        await chat.sendMessage(message);
      const text = result.response.text();

      if (text) return text;

    } catch (err: any) {
      lastError = err.message || '';

      if (lastError.includes('API_KEY_INVALID') ||
          lastError.includes('API key not valid')) {
        throw new Error(
          'Invalid Gemini API key'
        );
      }

      continue;
    }
  }

  if (lastError.includes('429') ||
      lastError.includes('quota')) {
    throw new Error(
      'AI busy. Please try again in a minute.'
    );
  }

  throw new Error(
    'AI temporarily unavailable.'
  );
};

// ── ANALYZE PRESCRIPTION ───────────────────────
// This is the MAIN FIX

export const analyzePrescriptionAI = async (
  imageBase64: string,
  mimeType: string = 'image/jpeg'
): Promise<{
  medicines: Array<{
    name: string;
    dosage: string;
    frequency: string;
    duration: string;
    notes: string;
  }>;
  doctorName: string;
  patientName: string;
  date: string;
  diagnosis: string;
  rawText: string;
  warnings: string[];
  success: boolean;
}> => {

  // ── Validate API key ────────────────────────
  const apiKey = process.env.GEMINI_API_KEY;

  console.log(
    '🔑 API Key status:',
    apiKey
      ? `✅ Found (${apiKey.slice(0, 12)}...)`
      : '❌ MISSING'
  );

  if (!apiKey || apiKey.trim() === '') {
    console.error('❌ No Gemini API key');
    // Return fallback result without AI
    return getFallbackResult(
      'No API key configured'
    );
  }

  // ── Clean base64 ────────────────────────────
  const b64 = cleanBase64(imageBase64);
  console.log(
    '📋 Image base64 length:', b64.length
  );

  if (b64.length < 1000) {
    return getFallbackResult(
      'Image too small or invalid'
    );
  }

  const genAI = new GoogleGenerativeAI(
    apiKey.trim()
  );

  const prompt = `
Analyze this medical prescription image.
Extract all information carefully.

Return ONLY a JSON object.
No text before or after.
No markdown formatting.
No code blocks.
Just the raw JSON.

Required format:
{
  "medicines": [
    {
      "name": "medicine name",
      "dosage": "dosage amount",
      "frequency": "how often",
      "duration": "for how long",
      "notes": "special instructions"
    }
  ],
  "doctorName": "doctor name",
  "patientName": "patient name",
  "date": "prescription date",
  "diagnosis": "medical condition",
  "rawText": "all text in the image",
  "warnings": ["any warnings"],
  "success": true
}

If unclear use empty strings.
If no medicines found use empty array.
Always include all fields.
`;

  let lastError = '';

  // ── Try each vision model ──────────────────
  for (const modelName of VISION_MODELS) {
    try {
      console.log(
        `🔄 Trying vision model: ${modelName}`
      );

      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 2048,
        },
        safetySettings: SAFETY_SETTINGS,
      });

      const result =
        await model.generateContent([
          {
            inlineData: {
              mimeType: mimeType as any,
              data: b64,
            },
          },
          { text: prompt },
        ]);

      const responseText =
        result.response.text();

      console.log(
        `✅ ${modelName} responded:`,
        responseText.slice(0, 150)
      );

      // ── Parse response ────────────────────
      try {
        const parsed =
          parseJsonResponse(responseText);

        if (parsed) {
          return {
            medicines:
              Array.isArray(parsed.medicines)
                ? parsed.medicines
                : [],
            doctorName:
              parsed.doctorName || '',
            patientName:
              parsed.patientName || '',
            date: parsed.date || '',
            diagnosis: parsed.diagnosis || '',
            rawText:
              parsed.rawText || responseText,
            warnings:
              Array.isArray(parsed.warnings)
                ? parsed.warnings
                : [],
            success: true,
          };
        }

        // Got response but no valid JSON
        // Still return as success with raw text
        return {
          medicines: [],
          doctorName: '',
          patientName: '',
          date: '',
          diagnosis: '',
          rawText: responseText,
          warnings: [],
          success: true,
        };

      } catch (parseErr) {
        console.warn(
          'JSON parse failed, using raw text'
        );
        return {
          medicines: [],
          doctorName: '',
          patientName: '',
          date: '',
          diagnosis: '',
          rawText: responseText,
          warnings: [],
          success: true,
        };
      }

    } catch (err: any) {
      lastError = err.message || '';
      console.error(
        `❌ ${modelName}:`,
        lastError.slice(0, 100)
      );

      // Invalid key - stop all retries
      if (
        lastError.includes('API_KEY_INVALID') ||
        lastError.includes('API key not valid') ||
        lastError.includes('invalid API key')
      ) {
        console.error(
          '❌ INVALID API KEY - stopping'
        );
        return getFallbackResult(
          'Invalid API key'
        );
      }

      // Quota exceeded - try next model
      if (
        lastError.includes('429') ||
        lastError.includes('quota') ||
        lastError.includes('RESOURCE_EXHAUSTED')
      ) {
        console.warn(
          `⚠️ Quota exceeded for ${modelName}`
        );
        continue;
      }

      // Model not found - try next
      if (
        lastError.includes('404') ||
        lastError.includes('not found') ||
        lastError.includes('not supported') ||
        lastError.includes('deprecated')
      ) {
        console.warn(
          `⚠️ ${modelName} not available`
        );
        continue;
      }

      // Any other error - try next
      console.warn(
        `⚠️ Trying next model...`
      );
      continue;
    }
  }

  // ── All models failed ──────────────────────
  console.error(
    '❌ All vision models failed:',
    lastError.slice(0, 100)
  );

  // Return fallback instead of throwing
  // So prescription still saves to DB
  if (lastError.includes('quota') ||
      lastError.includes('429')) {
    return getFallbackResult(
      'AI quota exceeded - prescription saved ' +
      'but not analyzed. Try AI scan again later.'
    );
  }

  return getFallbackResult(
    'AI scan failed - prescription image saved. ' +
    'Contact pharmacy for medicine details.'
  );
};

// ── FALLBACK RESULT ────────────────────────────
// Returns when AI completely fails
// Prescription still saves to DB with this

const getFallbackResult = (reason: string) => ({
  medicines: [],
  doctorName: '',
  patientName: '',
  date: '',
  diagnosis: '',
  rawText: '',
  warnings: [
    `Note: ${reason}. ` +
    'Your prescription image has been saved. ' +
    'Our pharmacist will review it shortly.'
  ],
  success: false,
});

// ── MEDICINE INFO ──────────────────────────────

export const getMedicineInfo = async (
  medicineName: string
): Promise<any> => {
  const genAI = getGenAI();

  const prompt = `
Provide information about: "${medicineName}"

Return ONLY this JSON:
{
  "name": "full name",
  "uses": ["use1", "use2"],
  "dosage": "typical adult dosage",
  "sideEffects": ["effect1", "effect2"],
  "warnings": ["warning1"],
  "interactions": ["drug1"],
  "alternatives": ["alt1"],
  "price": "approximate Indian price",
  "availability": "OTC or Prescription"
}
`;

  for (const modelName of TEXT_MODELS) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 1024,
        },
      });

      const result =
        await model.generateContent(prompt);
      const text = result.response.text();
      const parsed = parseJsonResponse(text);

      if (parsed) return parsed;

    } catch (err: any) {
      continue;
    }
  }

  throw new Error(
    'Could not fetch medicine information'
  );
};

// ── DRUG INTERACTIONS ──────────────────────────

export const checkDrugInteractions = async (
  medicines: string[]
): Promise<any> => {
  const genAI = getGenAI();

  const prompt = `
Check interactions between:
${medicines.join(', ')}

Return ONLY this JSON:
{
  "safe": true or false,
  "interactions": [
    {
      "drug1": "name",
      "drug2": "name",
      "severity": "mild/moderate/severe",
      "description": "what happens"
    }
  ],
  "recommendation": "advice for patient"
}
`;

  for (const modelName of TEXT_MODELS) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
      });
      const result =
        await model.generateContent(prompt);
      const text = result.response.text();
      const parsed = parseJsonResponse(text);
      if (parsed) return parsed;
    } catch {
      continue;
    }
  }

  throw new Error(
    'Could not check drug interactions'
  );
};

// ── SYMPTOM CHECKER ────────────────────────────

export const checkSymptoms = async (
  symptoms: string[]
): Promise<any> => {
  const genAI = getGenAI();

  const prompt = `
Patient symptoms: ${symptoms.join(', ')}

Return ONLY this JSON:
{
  "possibleConditions": ["condition1"],
  "urgency": "low/medium/high/emergency",
  "suggestedMedicines": ["medicine1"],
  "homeRemedies": ["remedy1"],
  "whenToSeeDoctor": "advice here",
  "disclaimer": "consult doctor advice"
}
`;

  for (const modelName of TEXT_MODELS) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
      });
      const result =
        await model.generateContent(prompt);
      const text = result.response.text();
      const parsed = parseJsonResponse(text);
      if (parsed) return parsed;
    } catch {
      continue;
    }
  }

  throw new Error(
    'Could not analyze symptoms'
  );
};

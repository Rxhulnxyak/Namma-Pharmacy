import { Request, Response } from 'express';
import {
  chatWithAI,
  analyzePrescriptionAI,
  getMedicineInfo,
  checkDrugInteractions,
  checkSymptoms,
} from '../services/ai.service';

import {
  uploadBase64Image,
} from '../services/cloudinary.service';

import Order from '../models/Order.model';
import Cart from '../models/Cart.model';
import Product from '../models/Product.model';
import { AuthRequest } from '../middleware/auth.middleware';

// ── Smart fallback when Gemini quota is exceeded or unavailable ──
const getLocalFallback = (message: string): string => {
  const msg = message.toLowerCase();

  if (msg.includes('fever') || msg.includes('temperature')) {
    return `**Fever (High Temperature)**\n\nCommon causes include viral infections, flu, or bacterial infections.\n\n**What you can do:**\n• Paracetamol 500mg every 6–8 hrs (adults)\n• Stay hydrated — drink plenty of water\n• Rest and use a cool damp cloth on forehead\n\n**See a doctor if:** Temperature above 103°F (39.4°C), fever lasts more than 3 days, or comes with severe headache or difficulty breathing.\n\n*For personalised advice, consult our pharmacist at +91 98765 43210*`;
  }
  if (msg.includes('cold') || msg.includes('cough') || msg.includes('sneez')) {
    return `**Common Cold & Cough**\n\nUsually caused by viral infections and resolves in 7–10 days.\n\n**Relief options:**\n• Cetirizine for runny nose / sneezing\n• Dextromethorphan syrup for dry cough\n• Ambroxol for productive cough\n• Steam inhalation for congestion\n\n**Note:** Antibiotics do NOT work for viral colds.\n\n*For personalised advice, consult our pharmacist at +91 98765 43210*`;
  }
  if (msg.includes('headache') || msg.includes('migraine')) {
    return `**Headache / Migraine**\n\n**Relief:**\n• Paracetamol 500mg or Ibuprofen 400mg for tension headaches\n• Rest in a dark, quiet room for migraines\n• Stay well-hydrated\n• Avoid screens and bright lights\n\n**See a doctor if:** Sudden severe headache, headache with fever / stiff neck, or vision changes.\n\n*For personalised advice, consult our pharmacist at +91 98765 43210*`;
  }
  if (msg.includes('paracetamol') || msg.includes('crocin') || msg.includes('dolo')) {
    return `**Paracetamol (Acetaminophen)**\n\n**Brand names:** Crocin, Dolo 650, Calpol\n\n**Uses:** Fever, mild to moderate pain (headache, toothache, body ache)\n\n**Dosage (Adults):**\n• 500mg–1000mg every 6–8 hours\n• Maximum 4000mg per day\n\n**Side effects:** Generally very safe. Avoid with alcohol. Liver risks with overdose.\n\n*For personalised advice, consult our pharmacist at +91 98765 43210*`;
  }
  if (msg.includes('vitamin') || msg.includes('supplement')) {
    return `**Vitamins & Supplements**\n\n**Most needed in India:**\n• **Vitamin D3** — bone and immunity health\n• **Vitamin B12** — especially for vegetarians\n• **Iron** — prevents anaemia\n• **Omega-3** — heart and brain health\n\n**Tip:** Get a blood test before starting supplements — excess can also be harmful.\n\n*For personalised advice, consult our pharmacist at +91 98765 43210*`;
  }
  if (msg.includes('order') || msg.includes('track') || msg.includes('delivery')) {
    return `**Track Your Order**\n\nTo check your order status:\n1. Tap the **Orders** tab at the bottom\n2. Find your order and tap it to see live tracking\n\nFor urgent help:\n📞 +91 98765 43210\n💬 WhatsApp: +91 98765 43210\n\n*We deliver within 24–48 hours.*`;
  }
  if (msg.includes('prescription') || msg.includes('upload')) {
    return `**Uploading a Prescription**\n\n1. Tap the **Prescription** tab at the bottom\n2. Tap **Upload Prescription**\n3. Take a photo or select from gallery\n4. Our pharmacist will review it within 30 minutes\n\n**Tips:** Good lighting, full prescription visible, doctor's signature clear.\n\n*For urgent help, call +91 98765 43210*`;
  }
  if (msg.includes('diabetes') || msg.includes('sugar')) {
    return `**Diabetes Management**\n\n• Monitor blood sugar regularly\n• Take medicines at the same time daily — never skip\n• Eat low-GI foods (oats, vegetables, brown rice)\n• Exercise 30 minutes daily\n• Avoid sugary drinks\n\n**Warning signs:** Extreme thirst, frequent urination, blurred vision — see a doctor.\n\n*For personalised advice, consult our pharmacist at +91 98765 43210*`;
  }
  if (msg.includes('blood pressure') || msg.includes('bp') || msg.includes('hypertension')) {
    return `**Blood Pressure (Hypertension)**\n\n**Normal:** Below 120/80 mmHg\n\n**Lifestyle tips:**\n• Reduce salt intake\n• Exercise regularly\n• Avoid smoking and excess alcohol\n• Manage stress (meditation, yoga)\n\n**Emergency:** BP above 180/120 with chest pain — call 112 immediately.\n\n*For personalised advice, consult our pharmacist at +91 98765 43210*`;
  }

  // Generic fallback
  return `Thank you for your question! 😊\n\nI'm Nexus AI, your health assistant. I can help with:\n\n• **💊 Medicine info** — dosage, uses, side effects\n• **🤒 Symptom guidance** — possible causes\n• **📦 Order tracking** — status of your orders\n• **💡 Health tips** — nutrition, lifestyle\n• **📋 Prescription help** — upload and track\n\nOur AI service is currently at high capacity. For immediate help:\n📞 Call: +91 98765 43210\n\n*Please try again in a few minutes.*`;
};

export class AIController {

  // POST /v1/ai/chat
  static async chat(req: AuthRequest, res: Response) {
    try {
      const { message, history = [] } = req.body;

      if (!message?.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Message is required',
        });
      }

      if (message.length > 1000) {
        return res.status(400).json({
          success: false,
          message: 'Message too long (max 1000 chars)',
        });
      }

      // ── ENHANCEMENT: Fetch User Context ──
      let context = '';
      try {
        const userId = req.user?._id;
        if (userId) {
          const [recentOrders, cart] = await Promise.all([
            Order.find({ user: userId }).sort({ createdAt: -1 }).limit(3).lean(),
            Cart.findOne({ user: userId }).populate('items.product').lean()
          ]);

          if (recentOrders.length > 0) {
            context += `\nUser's Recent Orders:\n${recentOrders.map((o: any) => `- Order ${o.orderId}: status ${o.status}, total ₹${o.total}`).join('\n')}`;
          }
          if (cart && (cart as any).items?.length > 0) {
            context += `\nUser's Cart Items:\n${(cart as any).items.map((i: any) => `- ${i.product?.name || 'Unknown'} (Qty: ${i.quantity})`).join('\n')}`;
          }
        }
      } catch (ctxErr) {
        console.warn('⚠️ Could not fetch user context for AI:', ctxErr);
      }

      const fullMessage = context ? `[CONTEXT]${context}\n\n[USER MESSAGE]\n${message}` : message;

      let reply = '';
      let isFallback = false;

      try {
        reply = await chatWithAI(fullMessage.trim(), history);
      } catch (aiErr: any) {
        console.warn('⚠️ Gemini unavailable, using local fallback:', aiErr.message);
        reply = getLocalFallback(message.trim());
        isFallback = true;
      }

      return res.json({
        success: true,
        data: {
          message: reply,
          timestamp: new Date().toISOString(),
          isAI: !isFallback,
          isFallback,
        },
      });

    } catch (err: any) {
      console.error('AI chat error:', err.message);
      // Even on catastrophic failure, return a friendly message instead of 503
      return res.json({
        success: true,
        data: {
          message: getLocalFallback(req.body?.message || ''),
          timestamp: new Date().toISOString(),
          isAI: false,
          isFallback: true,
        },
      });
    }
  }


  static async analyzePrescription(
    req: AuthRequest,
    res: Response
  ) {
    try {
      const { imageBase64, mimeType } = req.body;

      if (!imageBase64) {
        return res.status(400).json({
          success: false,
          message: 'Image data is required',
        });
      }

      const result = await analyzePrescriptionAI(imageBase64, mimeType);

      return res.json({
        ...result
      });
    } catch (err: any) {
      console.error('AI Prescription Analysis Error:', err.message);
      return res.status(500).json({
        success: false,
        message: 'Could not analyze prescription',
        error: err.message
      });
    }
  }

  // GET /v1/ai/medicine/:name
  static async getMedicineInfo(
    req: Request, res: Response
  ) {
    try {
      const { name } = req.params;

      if (!name?.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Medicine name required',
        });
      }

      const info = await getMedicineInfo(
        decodeURIComponent(name)
      );

      res.json({
        success: true,
        data: info,
      });
    } catch (err: any) {
      res.status(503).json({
        success: false,
        message: err.message,
      });
    }
  }

  // POST /v1/ai/interactions
  static async checkInteractions(
    req: Request, res: Response
  ) {
    try {
      const { medicines } = req.body;

      if (!medicines || medicines.length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Minimum 2 medicines required',
        });
      }

      const result = await checkDrugInteractions(
        medicines
      );

      res.json({
        success: true,
        data: result,
      });
    } catch (err: any) {
      res.status(503).json({
        success: false,
        message: err.message,
      });
    }
  }

  // POST /v1/ai/symptoms
  static async checkSymptoms(
    req: Request, res: Response
  ) {
    try {
      const { symptoms } = req.body;

      if (!symptoms || symptoms.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Symptoms required',
        });
      }

      const result = await checkSymptoms(symptoms);

      res.json({
        success: true,
        data: result,
      });
    } catch (err: any) {
      res.status(503).json({
        success: false,
        message: err.message,
      });
    }
  }

  // GET /v1/ai/status
  static async getStatus(
    req: Request, res: Response
  ) {
    res.json({
      success: true,
      data: {
        available: !!process.env.GEMINI_API_KEY,
        model: 'gemini-1.5-flash',
        features: [
          'chat',
          'prescription_ocr',
          'medicine_info',
          'drug_interactions',
          'symptom_checker',
        ],
      },
    });
  }
}

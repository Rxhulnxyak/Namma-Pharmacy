import { Request, Response } from 'express';

export class PharmacyController {
  static async getContact(req: Request, res: Response) {
    try {
      res.json({
        success: true,
        data: {
          name: process.env.PHARMACY_NAME || 'Nexus Pharmacy',
          phone: process.env.PHARMACY_PHONE || '9999999999',
          whatsapp: process.env.PHARMACY_WHATSAPP || '9999999999',
          email: process.env.PHARMACY_EMAIL || 'support@nexuspharmacy.com',
          address: process.env.PHARMACY_ADDRESS || 'Nexus Pharmacy, Bengaluru',
          timing: process.env.PHARMACY_TIMING || 'Mon-Sat 9AM-9PM, Sun 10AM-6PM',
          isOpen: PharmacyController.isPharmacyOpen(),
          googleMapsUrl: process.env.PHARMACY_MAPS_URL || '',
          supportMessage: 'We typically reply within 30 minutes',
        },
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        message: err.message,
      });
    }
  }

  // Helper to check if pharmacy is open
  static isPharmacyOpen(): boolean {
    const now = new Date();
    const hour = now.getHours();
    const day = now.getDay(); // 0=Sun, 6=Sat

    if (day === 0) {
      // Sunday: 10AM - 6PM
      return hour >= 10 && hour < 18;
    }
    // Mon-Sat: 9AM - 9PM
    return hour >= 9 && hour < 21;
  }
}

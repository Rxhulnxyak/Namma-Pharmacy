import Razorpay from 'razorpay';
import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'secret_placeholder'
});

export class PaymentService {
  static async createRazorpayOrder(amount: number, receiptId: string) {
    try {
      const options = {
        amount: Math.round(amount * 100), // amount in the smallest currency unit (paise)
        currency: 'INR',
        receipt: receiptId,
      };

      const order = await razorpay.orders.create(options);
      return order;
    } catch (error: any) {
      console.error('Razorpay Create Order Error:', error);
      throw new Error('Failed to create payment order');
    }
  }

  static verifySignature(orderId: string, paymentId: string, signature: string) {
    const body = orderId + '|' + paymentId;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'secret_placeholder')
      .update(body.toString())
      .digest('hex');

    return expectedSignature === signature;
  }
}

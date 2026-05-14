import { Request, Response } from 'express';
import { PaymentService } from '../services/payment.service';
import Order from '../models/Order.model';
import Product from '../models/Product.model';

export class PaymentController {
  // Create Razorpay order for a given internal order
  static async createRazorpayOrder(req: any, res: Response) {
    try {
      const { orderId } = req.body;
      const order = await Order.findById(orderId);
      if (!order) return res.status(404).json({ error: 'Order not found' });

      // amount in paise
      const razorpayOrder = await PaymentService.createRazorpayOrder(order.total, order.orderId);

      order.razorpayOrderId = razorpayOrder.id;
      order.paymentStatus = 'pending';
      await order.save();

      res.json({
        success: true,
        data: {
          razorpayOrderId: razorpayOrder.id,
          amount: razorpayOrder.amount,
          currency: 'INR',
          key: process.env.RAZORPAY_KEY_ID,
        }
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  // Verify Razorpay payment signature
  static async verifyRazorpayPayment(req: any, res: Response) {
    try {
      const { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId } = req.body;

      const isValid = PaymentService.verifySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
      if (!isValid) {
        return res.status(400).json({ error: 'Invalid payment signature' });
      }

      const order = await Order.findByIdAndUpdate(orderId, {
        paymentStatus: 'paid',
        status: 'confirmed',
        'invoice.generatedAt': new Date(),
        $push: {
          statusTimeline: {
            status: 'confirmed',
            timestamp: new Date(),
            note: 'Payment received via Razorpay',
          },
        },
      }, { new: true });

      if (!order) return res.status(404).json({ error: 'Order not found' });

      // Note: Stock is already deducted during Order Creation to prevent overselling while paying.
      // If payment fails or order expires, stock should be restored (not implemented here but planned).

      res.json({ success: true, message: 'Payment verified and order confirmed', data: order });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}

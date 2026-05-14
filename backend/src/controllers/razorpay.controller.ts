import { Request, Response } from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import Order from '../models/Order.model';
import Payment from '../models/Payment.model';
import { OrderController } from './order.controller';

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID as string,
  key_secret: process.env.RAZORPAY_KEY_SECRET as string,
});

export const createRazorpayOrder = async (req: Request, res: Response) => {
  try {
    const { orderId } = req.body;
    const user = (req as any).user;

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.user.toString() !== user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const rzpOrder: any = await razorpay.orders.create({
      amount: Math.round(order.total * 100), // in paise
      currency: 'INR',
      receipt: String(order.orderId),
      notes: {
        orderId: order._id.toString(),
        userId: user._id.toString(),
      },
    });

    // Save payment record
    await Payment.create({
      orderId: order._id,
      gateway: 'razorpay',
      razorpayOrderId: rzpOrder.id,
      amount: order.total,
      currency: 'INR',
      status: 'pending',
    });

    // Update order with razorpay ID
    order.razorpayOrderId = rzpOrder.id;
    await order.save();

    res.json({
      success: true,
      data: {
        id: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
        orderId: order.orderId,
        prefill: {
          name: user.name,
          email: user.email,
          contact: user.phone,
        },
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const verifyRazorpayPayment = async (req: Request, res: Response) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId } = req.body;

    const body = razorpayOrderId + '|' + razorpayPaymentId;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET as string)
      .update(body.toString())
      .digest('hex');

    if (expectedSignature === razorpaySignature) {
      // Update Payment record
      await Payment.findOneAndUpdate(
        { razorpayOrderId },
        {
          razorpayPaymentId,
          razorpaySignature,
          status: 'captured',
        }
      );

      // Confirm order using localized confirmPayment logic
      // Note: In a real app, you might want to call confirmPayment directly or refactor
      // For this task, we will simulate the confirmation by calling a helper or the controller function
      req.body.gateway = 'razorpay';
      req.body.paymentId = razorpayPaymentId;
      return OrderController.confirmPayment(req as any, res);
    } else {
      res.status(400).json({ success: false, message: 'Invalid payment signature' });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const razorpayWebhook = async (req: Request, res: Response) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET as string;
  const signature = req.headers['x-razorpay-signature'] as string;

  const shasum = crypto.createHmac('sha256', secret);
  shasum.update(JSON.stringify(req.body));
  const digest = shasum.digest('hex');

  if (signature === digest) {
    const event = req.body.event;
    const payload = req.body.payload.payment.entity;

    if (event === 'payment.captured') {
      const orderId = payload.notes.orderId;
      const paymentId = payload.id;
      // Handle async confirmation if not already done
      // ...
    }
    res.json({ status: 'ok' });
  } else {
    res.status(400).send('Invalid signature');
  }
};

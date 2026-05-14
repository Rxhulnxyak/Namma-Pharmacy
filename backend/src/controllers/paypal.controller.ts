import { Request, Response } from 'express';
import axios from 'axios';
import Order from '../models/Order.model';
import Payment from '../models/Payment.model';
import { OrderController } from './order.controller';

const getPayPalAccessToken = async () => {
  const auth = Buffer.from(`${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`).toString('base64');
  const response = await axios.post(
    'https://api-m.sandbox.paypal.com/v1/oauth2/token',
    'grant_type=client_credentials',
    {
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    }
  );
  return response.data.access_token;
};

export const createPayPalOrder = async (req: Request, res: Response) => {
  try {
    const { orderId } = req.body;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const usdAmount = (order.total / 83.5).toFixed(2);
    const accessToken = await getPayPalAccessToken();

    const response = await axios.post(
      'https://api-m.sandbox.paypal.com/v2/checkout/orders',
      {
        intent: 'CAPTURE',
        purchase_units: [{
          reference_id: order.orderId,
          description: 'Nexus Pharmacy - Medicine Order',
          amount: {
            currency_code: 'USD',
            value: usdAmount,
          },
        }],
        application_context: {
          brand_name: 'Nexus Pharmacy',
          user_action: 'PAY_NOW',
          return_url: `${process.env.FRONTEND_URL}/payment/success`,
          cancel_url: `${process.env.FRONTEND_URL}/payment/cancel`,
        }
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const approvalUrl = response.data.links.find((l: any) => l.rel === 'approve').href;

    await Payment.create({
      orderId: order._id,
      gateway: 'paypal',
      paypalOrderId: response.data.id,
      amount: order.total,
      currency: 'INR',
      status: 'pending',
    });

    order.paypalOrderId = response.data.id;
    await order.save();

    res.json({
      success: true,
      data: {
        paypalOrderId: response.data.id,
        approvalUrl,
        usdAmount
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const capturePayPalPayment = async (req: Request, res: Response) => {
  try {
    const { paypalOrderId, orderId } = req.body;
    const accessToken = await getPayPalAccessToken();

    const response = await axios.post(
      `https://api-m.sandbox.paypal.com/v2/checkout/orders/${paypalOrderId}/capture`,
      {},
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (response.data.status === 'COMPLETED') {
      const captureId = response.data.purchase_units[0].payments.captures[0].id;
      
      await Payment.findOneAndUpdate(
        { paypalOrderId },
        {
          paypalCaptureId: captureId,
          paypalPayerId: response.data.payer.payer_id,
          status: 'captured',
        }
      );

      req.body.gateway = 'paypal';
      req.body.paymentId = captureId;
      return OrderController.confirmPayment(req as any, res);
    } else {
      res.status(400).json({ success: false, message: 'PayPal payment not completed' });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

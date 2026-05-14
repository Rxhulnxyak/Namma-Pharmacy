import Order, { IOrder } from '../models/Order.model';
import Product from '../models/Product.model';
import mongoose from 'mongoose';

export class OrderService {
  static async createOrder(orderData: any, userId: string) {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      // 1. Verify stock and calculate total
      let subtotal = 0;
      for (const item of orderData.items) {
        const product = await Product.findById(item.product).session(session);
        if (!product || product.stock < item.quantity) {
          throw new Error(`Insufficient stock for product: ${product?.name || 'Unknown'}`);
        }
        subtotal += product.price * item.quantity;
      }

      // 2. Generate unique order ID
      const orderId = `NX${Date.now()}${Math.floor(Math.random() * 1000)}`;

      // 3. Create Order
      const total = subtotal + (orderData.deliveryFee || 0) + (orderData.tax || 0) - (orderData.couponDiscount || 0);

      const order = new Order({
        ...orderData,
        orderId,
        user: userId,
        subtotal,
        total,
        status: orderData.payment.method === 'cod' ? 'placed' : 'pending_payment'
      });

      // 4. Deduct stock if COD
      if (orderData.payment.method === 'cod') {
        for (const item of orderData.items) {
          await Product.findByIdAndUpdate(item.product, {
            $inc: { stock: -item.quantity, soldCount: item.quantity }
          }).session(session);
        }
      }

      await order.save({ session });
      await session.commitTransaction();
      return order;
    } catch (error: any) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  static async updateStockAfterPayment(order: IOrder) {
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity, soldCount: item.quantity }
      });
    }
  }
}

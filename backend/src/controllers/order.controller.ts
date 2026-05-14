import mongoose from 'mongoose';
import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import Order from '../models/Order.model';
import Product from '../models/Product.model';
import { generateInvoice as invoiceServiceGenerate, generatePDFBuffer } from '../services/invoice.service';
import { getUserOrders as getUserOrdersUtil } from '../utils/queryBuilder';
import { socketEmitter } from '../services/socketEmitter';

export class OrderController {

  // POST /v1/orders/create
  static async createOrder(req: AuthRequest, res: Response) {
    console.log(`📦 [OrderController] createOrder hit | User: ${req.user?._id} | Items: ${req.body?.items?.length}`);
    
    let session: mongoose.ClientSession | null = null;
    try {
      session = await mongoose.startSession();
      session.startTransaction();

      const userId = req.user._id;
      if (!userId) {
        return res.status(401).json({ success: false, error: 'Authentication required. Please log in again.' });
      }

      const { items, deliveryAddress, paymentMethod = 'cod', couponCode, shippingAddress } = req.body;

      // ── Validate items ──────────────────────────────────────────
      if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ success: false, error: 'Your cart is empty.' });
      }

      // ── Validate IDs and Quantities ─────────────────────────────
      for (const item of items) {
        if (!item.medicineId || !mongoose.Types.ObjectId.isValid(item.medicineId)) {
          await session.abortTransaction();
          return res.status(400).json({ success: false, error: 'Invalid product in cart. Please refresh.' });
        }
        if (isNaN(parseInt(item.quantity)) || parseInt(item.quantity) < 1) {
          await session.abortTransaction();
          return res.status(400).json({ success: false, error: 'Invalid quantity.' });
        }
      }

      // ── Fetch medicines ─────────────────────────────────────────
      const medicineIds = items.map((i: any) => new mongoose.Types.ObjectId(i.medicineId));
      const medicines = await Product.find({ _id: { $in: medicineIds }, isActive: true }).session(session);
      const medicineMap = new Map(medicines.map(m => [m._id.toString(), m]));

      // ── Build order items & Deduct stock ───────────────────────
      const orderItems = [];
      let subtotal = 0;
      let totalDiscount = 0;

      for (const item of items) {
        const medicine = medicineMap.get(item.medicineId);
        const qty = parseInt(item.quantity);

        if (!medicine) {
          await session.abortTransaction();
          return res.status(400).json({ success: false, error: 'Product no longer available.' });
        }

        if (medicine.stockQuantity < qty) {
          await session.abortTransaction();
          return res.status(400).json({ success: false, error: `"${medicine.name}" is out of stock.` });
        }

        orderItems.push({
          product: medicine._id,
          name: medicine.name,
          genericName: medicine.genericName,
          image: medicine.images?.[0]?.url || '',
          quantity: qty,
          price: medicine.price,
          mrp: medicine.mrp,
          discount: medicine.discountPercent || 0,
          requiresPrescription: medicine.requiresPrescription,
        });

        subtotal += medicine.price * qty;
        totalDiscount += (medicine.mrp - medicine.price) * qty;

        // Atomic Stock Update
        const newStock = medicine.stockQuantity - qty;
        await Product.findByIdAndUpdate(
          medicine._id,
          { $set: { stockQuantity: newStock, inStock: newStock > 0 } },
          { session }
        );
      }

      const deliveryFee = subtotal >= 500 ? 0 : 49;
      const taxAmount = parseFloat((subtotal * 0.18).toFixed(2));
      let couponDiscount = 0;
      
      if (couponCode) {
        const COUPONS: Record<string, number> = { 'NEXUS10': 0.10, 'PHARMA20': 0.20, 'FIRST50': 50 };
        const val = COUPONS[couponCode.toUpperCase()];
        if (val) couponDiscount = val < 1 ? parseFloat((subtotal * val).toFixed(2)) : Math.min(val, subtotal);
      }

      const finalTotal = parseFloat((subtotal + deliveryFee + taxAmount - couponDiscount).toFixed(2));

      // ── Create Order ───────────────────────────────────────────
      const order = new Order({
        user: userId,
        items: orderItems,
        total: finalTotal,
        subtotal,
        discount: totalDiscount,
        deliveryFee,
        tax: taxAmount,
        couponCode: couponCode || null,
        couponDiscount,
        shippingAddress: shippingAddress || {
            name: req.user?.name || 'Customer',
            phone: req.user?.phone || '0000000000',
            addressLine1: deliveryAddress || 'Address not specified',
            city: 'Unknown',
            state: 'Unknown',
            pincode: '000000'
        },
        paymentMethod: paymentMethod.toLowerCase(),
        paymentStatus: 'pending',
        status: 'placed',
        statusTimeline: [{ status: 'placed', timestamp: new Date(), note: 'Order placed', updatedBy: userId }],
        estimatedDelivery: new Date(Date.now() + 24 * 60 * 60 * 1000),
        deliveryCharge: deliveryFee,
      });

      await order.save({ session });
      await session.commitTransaction();

      const trackingId = order.orderId || `ORD-${order._id.toString().slice(-8).toUpperCase()}`;

      // Async hooks
      try {
        socketEmitter.emitAdminNotification('NEW_ORDER', { orderId: trackingId, customerName: req.user.name, total: finalTotal });
      } catch (e) {}
      
      setImmediate(() => {
        invoiceServiceGenerate(order._id.toString()).catch(() => {});
      });

      console.log(`✅ Order successful: ${trackingId}`);

      return res.status(201).json({
        success: true,
        message: 'Order placed successfully!',
        data: { ...order.toObject(), trackingId }
      });

    } catch (error: any) {
      if (session) await session.abortTransaction();
      console.error('❌ Order Fallback Error:', error.message);
      return res.status(500).json({ success: false, error: error.message || 'Internal server error.' });
    } finally {
      if (session) await session.endSession();
    }
  }

  // POST /v1/orders/confirm-payment
  static async confirmPayment(req: AuthRequest, res: Response) {
    try {
      const { orderId, paymentId, gateway } = req.body;
      const order = await Order.findByIdAndUpdate(
        orderId,
        {
          status: 'confirmed',
          paymentStatus: 'paid',
          $push: {
            statusTimeline: {
              status: 'confirmed',
              timestamp: new Date(),
              note: `Payment confirmed via ${gateway || 'Razorpay'}`,
            },
          },
        },
        { new: true }
      );

      if (!order) return res.status(404).json({ success: false, error: 'Order not found' });

      // Async hooks
      invoiceServiceGenerate(orderId).catch(() => {});
      socketEmitter.emitOrderStatusUpdate(order._id.toString(), 'confirmed', order.user.toString());

      res.status(200).json({ success: true, data: order });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // GET /v1/orders/my-orders
  static async getMyOrders(req: AuthRequest, res: Response) {
    try {
      const { status = 'all', page = 1, limit = 10 } = req.query;
      const query: any = { user: req.user._id };
      
      if (status !== 'all') {
        if (status === 'active') {
          query.status = { $in: ['placed', 'confirmed', 'packed', 'shipped', 'out_for_delivery'] };
        } else if (status === 'delivered') {
          query.status = 'delivered';
        } else if (status === 'cancelled') {
          query.status = { $in: ['cancelled', 'refunded'] };
        } else {
          query.status = status;
        }
      }

      const pageNum = Math.max(1, Number(page));
      const limitNum = Math.max(1, Number(limit));

      const [orders, total] = await Promise.all([
        Order.find(query)
          .sort({ createdAt: -1 })
          .skip((pageNum - 1) * limitNum)
          .limit(limitNum)
          .lean(),
        Order.countDocuments(query),
      ]);

      const data = orders.map(o => ({
        ...o,
        _id: o._id.toString(),
        trackingId: o.orderId || `ORD-${o._id.toString().slice(-8).toUpperCase()}`,
        canCancel: ['placed', 'confirmed'].includes(o.status || ''),
        canRate: o.status === 'delivered' && !o.rating?.stars,
        canReorder: ['delivered', 'cancelled'].includes(o.status || ''),
        itemCount: (o.items || []).length,
      }));

      res.json({
        success: true,
        data: { orders: data, total },
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum),
          hasMore: pageNum < Math.ceil(total / limitNum),
        }
      });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // GET /v1/orders/user-orders (using utility)
  static async getUserOrders(req: AuthRequest, res: Response) {
    try {
      const { status = 'all', page = 1, limit = 20 } = req.query;
      const orders = await getUserOrdersUtil(
        req.user?._id || req.user?.id,
        status as string,
        Number(page),
        Number(limit)
      );

      const data = orders.map(o => ({
        ...o,
        _id: o._id.toString(),
        trackingId: o.orderId || `ORD-${o._id.toString().slice(-8).toUpperCase()}`,
        itemCount: (o.items || []).length,
      }));

      res.status(200).json({
        success: true,
        data: data
      });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  // GET /v1/orders/:id
  static async getOrderById(req: AuthRequest, res: Response) {
    try {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(404).json({ success: false, message: 'Invalid Order ID format' });
      }

      const userId = req.user._id || req.user.id;
      console.log(`🔍 [OrderController] Fetching order ${req.params.id} for user ${userId}`);

      const order = await Order.findOne({
        _id: req.params.id,
        user: userId,
      })
        .populate('statusTimeline.updatedBy', 'name')
        .lean();

      if (!order) {
        console.log(`❌ [OrderController] Order not found for id ${req.params.id} and user ${userId}`);
        return res.status(404).json({
          success: false,
          message: 'Order not found',
        });
      }

      res.status(200).json({ 
        success: true, 
        data: {
          ...order,
          _id: order._id.toString(),
          trackingId: order.orderId || `ORD-${order._id.toString().slice(-8).toUpperCase()}`,
          canCancel: ['placed', 'confirmed'].includes(order.status || ''),
          canRate: order.status === 'delivered' && !order.rating?.stars,
          canReorder: ['delivered', 'cancelled'].includes(order.status || ''),
        }
      });
    } catch (error: any) {
      console.error('❌ [OrderController] Error in getOrderById:', error);
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // POST /v1/orders/:id/cancel
  static async cancelOrder(req: AuthRequest, res: Response) {
    try {
      const { reason } = req.body;
      const order = await Order.findOne({
        _id: req.params.id,
        user: req.user._id,
      });

      if (!order) {
        return res.status(404).json({
          success: false,
          message: 'Order not found',
        });
      }

      if (!['placed', 'confirmed'].includes(order.status)) {
        return res.status(400).json({
          success: false,
          message: 'Order cannot be cancelled at this stage',
        });
      }

      // Restore stock
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stockQuantity: item.quantity },
        });
      }

      order.status = 'cancelled';
      order.cancellationReason = reason;
      order.cancelledAt = new Date();
      order.cancelledBy = 'user';
      order.statusTimeline.push({
        status: 'cancelled',
        timestamp: new Date(),
        note: reason,
        updatedBy: req.user._id,
      });

      await order.save();

      socketEmitter.emitOrderStatusUpdate(order._id.toString(), 'cancelled', order.user.toString(), reason);

      res.status(200).json({
        success: true,
        message: 'Order cancelled successfully',
        data: order,
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  // POST /v1/orders/:id/rate
  static async rateOrder(req: AuthRequest, res: Response) {
    try {
      const { stars, review = '' } = req.body;

      if (!stars || stars < 1 || stars > 5) {
        return res.status(400).json({ success: false, error: 'Rating must be between 1 and 5 stars' });
      }

      const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
      if (!order) return res.status(404).json({ success: false, error: 'Order not found' });
      if (order.status !== 'delivered') {
        return res.status(400).json({ success: false, error: 'Only delivered orders can be rated' });
      }
      if (order.rating?.stars) {
        return res.status(400).json({ success: false, error: 'Order already rated' });
      }

      order.rating = { stars: +stars, review: review.trim(), ratedAt: new Date() };
      await order.save();

      res.json({ success: true, message: 'Thank you for your rating!', data: { stars, review } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // GET /v1/orders/:id/reorder
  static async reorder(req: AuthRequest, res: Response) {
    try {
      const userId = req.user._id;
      const originalOrder = await Order.findOne({ _id: req.params.id, user: userId })
        .populate('items.product', 'name price stockQuantity isActive')
        .lean();

      if (!originalOrder) return res.status(404).json({ success: false, error: 'Order not found' });

      const availableItems = [];
      const unavailableItems = [];

      for (const item of (originalOrder.items as any[])) {
        const med = item.product;
        if (!med || !med.isActive) {
          unavailableItems.push(item);
          continue;
        }
        if (med.stockQuantity < item.quantity) {
          unavailableItems.push({ ...item, availableStock: med.stockQuantity });
          continue;
        }
        availableItems.push({
          medicineId: med._id.toString(),
          name: med.name,
          price: med.price,
          quantity: item.quantity,
          imageUrl: item.image,
          stock: med.stockQuantity,
        });
      }

      res.json({
        success: true,
        data: {
          availableItems,
          unavailableItems,
          message: unavailableItems.length > 0
            ? `${unavailableItems.length} item(s) are out of stock and were excluded.`
            : 'All items are available. Add to cart to reorder.',
        }
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // GET /v1/orders/:id/invoice
  static async generateInvoice(req: AuthRequest, res: Response) {
    try {
      const userId = req.user._id || req.user.id;
      const order = await Order.findOne({ _id: req.params.id, user: userId })
        .populate('items.product', 'name price manufacturer')
        .populate('user', 'name email phone')
        .lean();

      if (!order) return res.status(404).json({ success: false, error: 'Order not found' });

      const trackingId = order.orderId || `ORD-${order._id.toString().slice(-8).toUpperCase()}`;

      // Build the PDF via the existing PDF generator
      const pdfBuffer = await generatePDFBuffer(order, order.user);

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="Nexus_Invoice_${trackingId}.pdf"`);
      res.send(pdfBuffer);
    } catch (error: any) {
      console.error('Invoice stream error:', error.message);
      // 503 = renderer unavailable (mobile will catch this and fall back to expo-print)
      const status = error.message?.includes('not available') ? 503 : 500;
      res.status(status).json({ success: false, message: error.message });
    }
  }
}

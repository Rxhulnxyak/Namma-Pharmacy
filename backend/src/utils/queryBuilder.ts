import Product from '../models/Product.model';
import Order from '../models/Order.model';
import mongoose from 'mongoose';

/**
 * Enterprise Query Builder Utilities
 * Optimized with .lean() and specific projections
 */

export const searchMedicines = async (
  keyword: string, 
  filters: any = {}, 
  page: number = 1, 
  limit: number = 20
) => {
  const query: any = { ...filters, isActive: true };
  
  if (keyword) {
    query.$text = { $search: keyword };
  }

  const skip = (page - 1) * limit;

  return Product.find(query)
    .select('name genericName price mrp images category stockQuantity discountPercent rating')
    .sort(keyword ? { score: { $meta: 'textScore' } } : '-createdAt')
    .skip(skip)
    .limit(limit)
    .lean();
};

export const getUserOrders = async (
  userId: string,
  status?: string,
  page: number = 1,
  limit: number = 20
) => {
  const query: any = { user: new mongoose.Types.ObjectId(userId) };

  if (status && status !== 'all') {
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

  const skip = (page - 1) * limit;

  return Order.find(query)
    .select('orderId total status createdAt items subtotal discount deliveryFee rating')
    .sort('-createdAt')
    .skip(skip)
    .limit(limit)
    .lean();
};

export const getOrderStats = async (startDate: Date, endDate: Date) => {
  return Order.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate, $lte: endDate },
        paymentStatus: 'paid'
      }
    },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$total' },
        orderCount: { $sum: 1 },
        avgOrderValue: { $avg: '$total' }
      }
    }
  ]);
};

export const getDashboardStats = async () => {
  return Order.aggregate([
    {
      $facet: {
        ordersByStatus: [
          { $group: { _id: '$status', count: { $sum: 1 } } }
        ],
        revenueStats: [
          { $match: { paymentStatus: 'paid' } },
          { $group: { _id: null, total: { $sum: '$total' } } }
        ],
        recentOrders: [
          { $sort: { createdAt: -1 } },
          { $limit: 5 },
          { $project: { orderId: 1, total: 1, status: 1, createdAt: 1 } }
        ]
      }
    }
  ]);
};

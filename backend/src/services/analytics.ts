import Product from '../models/Product.model';
import Order from '../models/Order.model';
import Prescription from '../models/Prescription';

/**
 * Enterprise Analytics Service
 * High-performance aggregation pipelines
 */

export const dailyRevenue = async (days: number) => {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  return Order.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate },
        paymentStatus: 'paid'
      }
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        revenue: { $sum: '$total' },
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);
};

export const topMedicines = async (limit: number) => {
  return Order.aggregate([
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.product',
        name: { $first: '$items.name' },
        totalSold: { $sum: '$items.quantity' },
        revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
      }
    },
    { $sort: { totalSold: -1 } },
    { $limit: limit }
  ]);
};

export const ordersByStatus = async () => {
  return Order.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);
};

export const prescriptionStats = async () => {
  return Prescription.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);
};

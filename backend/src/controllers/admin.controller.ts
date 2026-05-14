import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import Order from '../models/Order.model';
import Product from '../models/Product.model';
import User from '../models/User.model';
import Category from '../models/Category.model';
import Prescription from '../models/Prescription';
import { emitOrderStatusUpdate } from '../socket';

export class AdminController {
    static async getDashboard(req: AuthRequest, res: Response) {
        try {
            const now = new Date();
            const todayStart = new Date(
                now.getFullYear(),
                now.getMonth(),
                now.getDate()
            );
            const monthStart = new Date(
                now.getFullYear(),
                now.getMonth(),
                1
            );

            // Run all queries in parallel
            const [
                revenueToday,
                revenueMonth,
                ordersToday,
                ordersMonth,
                pendingOrders,
                totalProducts,
                lowStockProducts,
                totalUsers,
                newUsersToday,
                recentOrders,
                topProducts,
                orderStatusCounts,
                revenueChart,
                totalPrescriptions,
                pendingPrescriptions,
            ] = await Promise.all([

                // Revenue today
                Order.aggregate([
                    {
                        $match: {
                            createdAt: { $gte: todayStart },
                            status: { $ne: 'cancelled' },
                        }
                    },
                    {
                        $group: {
                            _id: null,
                            total: { $sum: '$total' }
                        }
                    },
                ]).then(r => r[0]?.total || 0),

                // Revenue this month
                Order.aggregate([
                    {
                        $match: {
                            createdAt: { $gte: monthStart },
                            status: { $ne: 'cancelled' },
                        }
                    },
                    {
                        $group: {
                            _id: null,
                            total: { $sum: '$total' }
                        }
                    },
                ]).then(r => r[0]?.total || 0),

                // Orders today
                Order.countDocuments({
                    createdAt: { $gte: todayStart },
                }),

                // Orders this month
                Order.countDocuments({
                    createdAt: { $gte: monthStart },
                }),

                // Pending orders
                Order.countDocuments({
                    status: { $in: ['placed', 'confirmed'] },
                }),

                // Total active products
                Product.countDocuments({ isActive: true }),

                // Low stock products (stock < 10)
                Product.countDocuments({
                    isActive: true,
                    stock: { $lt: 10 },
                }),

                // Total users
                User.countDocuments({ role: 'user' }),

                // New users today
                User.countDocuments({
                    role: 'user',
                    createdAt: { $gte: todayStart },
                }),

                // Recent 10 orders
                Order.find()
                    .sort({ createdAt: -1 })
                    .limit(10)
                    .populate('user', 'name email phone')
                    .lean()
                    .then(orders => orders.map((o: any) => ({
                        ...o,
                        user: o.user,
                    }))),

                // Top 5 products by soldCount
                Product.find({ isActive: true })
                    .sort({ soldCount: -1 })
                    .limit(5)
                    .select('name stock soldCount price images')
                    .lean(),

                // Order counts by status
                Order.aggregate([
                    {
                        $group: {
                            _id: '$status',
                            count: { $sum: 1 },
                        }
                    },
                ]).then(results => {
                    const counts: Record<string, number> = {};
                    results.forEach(r => {
                        counts[r._id] = r.count;
                    });
                    return counts;
                }),

                // Revenue last 7 days
                Order.aggregate([
                    {
                        $match: {
                            createdAt: {
                                $gte: new Date(
                                    Date.now() - 7 * 24 * 60 * 60 * 1000
                                ),
                            },
                            status: { $ne: 'cancelled' },
                        }
                    },
                    {
                        $group: {
                            _id: {
                                $dateToString: {
                                    format: '%Y-%m-%d',
                                    date: '$createdAt',
                                },
                            },
                            revenue: { $sum: '$total' },
                            orders: { $sum: 1 },
                        }
                    },
                    { $sort: { _id: 1 } },
                ]).then(results => {
                    // Fill missing days with 0
                    const chart = [];
                    for (let i = 6; i >= 0; i--) {
                        const d = new Date(
                            Date.now() - i * 24 * 60 * 60 * 1000
                        );
                        const dateStr = d.toISOString()
                            .split('T')[0];
                        const found = results.find(
                            (r: any) => r._id === dateStr
                        );
                        chart.push({
                            date: d.toLocaleDateString('en-IN', {
                                month: 'short', day: 'numeric',
                            }),
                            revenue: found?.revenue || 0,
                            orders: found?.orders || 0,
                        });
                    }
                    return chart;
                }),

                // Total prescriptions
                Prescription.countDocuments(),

                // Pending prescriptions
                Prescription.countDocuments({
                    status: {
                        $in: ['scanned', 'pending_review']
                    }
                }),
            ]);

            // Order status chart for pie
            const orderStatusChart = Object.entries(
                orderStatusCounts
            ).map(([status, count]) => ({ status, count }));

            res.status(200).json({
                success: true,
                data: {
                    revenueToday,
                    revenueMonth,
                    ordersToday,
                    ordersMonth,
                    pendingOrders,
                    totalProducts,
                    lowStockProducts,
                    totalUsers,
                    newUsersToday,
                    recentOrders,
                    topProducts,
                    orderStatusCounts,
                    orderStatusChart,
                    revenueChart,
                    totalPrescriptions,
                    pendingPrescriptions,
                },
            });
        } catch (err: any) {
            res.status(500).json({
                success: false,
                message: err.message,
            });
        }
    }

    // GET /v1/admin/orders
    static async getOrders(req: AuthRequest, res: Response) {
        try {
            const { status, search, page = 1, limit = 20 } = req.query;
            const query: any = {};

            if (status && status !== 'all') query.status = status;
            if (search) {
                query.orderId = { $regex: search, $options: 'i' };
            }

            const orders = await Order.find(query)
                .sort({ createdAt: -1 })
                .skip((Number(page) - 1) * Number(limit))
                .limit(Number(limit))
                .populate('user', 'name email phone')
                .lean();

            const total = await Order.countDocuments(query);

            res.status(200).json({
                success: true,
                data: orders,
                pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) }
            });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // GET /v1/admin/orders/:id
    static async getOrderById(req: AuthRequest, res: Response) {
        try {
            const order = await Order.findById(req.params.id)
                .populate('user', 'name email phone')
                .populate('items.product')
                .lean();

            if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

            res.status(200).json({ success: true, data: order });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // PUT /v1/admin/orders/:id/status
    static async updateOrderStatus(req: AuthRequest, res: Response) {
        try {
            const { status, note } = req.body;
            const order = await Order.findById(req.params.id);

            if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

            order.status = status;
            order.statusTimeline.push({
                status,
                timestamp: new Date(),
                note: note || `Order updated to ${status} by Admin`,
            });

            if (status === 'delivered') {
                order.paymentStatus = 'paid';
            }

            await order.save();

            // After DB update
            emitOrderStatusUpdate(order, status, note);

            res.status(200).json({ success: true, data: order });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // DELETE /v1/admin/orders/:id
    static async deleteOrder(req: AuthRequest, res: Response) {
        try {
            const order = await Order.findByIdAndDelete(req.params.id);
            if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
            res.status(200).json({ success: true, message: 'Order deleted successfully' });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // POST /v1/admin/orders/:id/assign-delivery
    static async assignDelivery(req: AuthRequest, res: Response) {
        try {
            const { agentName, agentPhone } = req.body;
            const order = await Order.findByIdAndUpdate(
                req.params.id,
                {
                    deliveryAgent: { name: agentName, phone: agentPhone },
                    // status: 'shipped' // optionally move to shipped
                },
                { new: true }
            );

            if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

            emitOrderStatusUpdate(order, order.status, 'Delivery agent assigned');

            res.status(200).json({ success: true, data: order });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // GET /v1/admin/products
    static async getProducts(req: AuthRequest, res: Response) {
        try {
            const { search, category, page = 1, limit = 20 } = req.query;
            const query: any = { isActive: true };

            if (search) {
                query.$or = [
                    { name: { $regex: search, $options: 'i' } },
                    { genericName: { $regex: search, $options: 'i' } }
                ];
            }
            if (category && category !== 'all') query.category = category;

            const products = await Product.find(query)
                .populate('category', 'name')
                .sort({ createdAt: -1 })
                .skip((Number(page) - 1) * Number(limit))
                .limit(Number(limit))
                .lean();

            const total = await Product.countDocuments(query);

            res.status(200).json({
                success: true,
                data: products,
                pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) }
            });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // POST /v1/admin/products
    static async createProduct(req: AuthRequest, res: Response) {
        try {
            const product = await Product.create(req.body);
            res.status(201).json({ success: true, data: product });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // PUT /v1/admin/products/:id
    static async updateProduct(req: AuthRequest, res: Response) {
        try {
            const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
            if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
            res.status(200).json({ success: true, data: product });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // DELETE /v1/admin/products/:id
    static async deleteProduct(req: AuthRequest, res: Response) {
        try {
            const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
            if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
            res.status(200).json({ success: true, message: 'Product soft-deleted' });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // PUT /v1/admin/products/:id/stock
    static async updateStock(req: AuthRequest, res: Response) {
        try {
            const { stock, operation } = req.body;
            const product = await Product.findById(req.params.id);
            if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

            if (operation === 'add') {
                product.stockQuantity += Number(stock);
            } else if (operation === 'subtract') {
                product.stockQuantity = Math.max(0, product.stockQuantity - Number(stock));
            } else {
                product.stockQuantity = Number(stock);
            }

            product.inStock = product.stockQuantity > 0;
            await product.save();

            res.status(200).json({ success: true, data: product });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // GET /v1/admin/users
    static async getUsers(req: AuthRequest, res: Response) {
        try {
            const { page = 1, limit = 20, search } = req.query;
            const query: any = { role: 'user' };

            if (search) {
                query.$or = [
                    { name: { $regex: search, $options: 'i' } },
                    { email: { $regex: search, $options: 'i' } },
                    { phone: { $regex: search, $options: 'i' } }
                ];
            }

            const users = await User.find(query)
                .sort({ createdAt: -1 })
                .skip((Number(page) - 1) * Number(limit))
                .limit(Number(limit))
                .select('-passwordHash')
                .lean();

            const total = await User.countDocuments(query);

            res.status(200).json({
                success: true,
                data: users,
                pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) }
            });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    // GET /v1/admin/inventory
    static async getInventory(req: AuthRequest, res: Response) {
        try {
            const inventory = await Product.aggregate([
                {
                    $project: {
                        name: 1,
                        category: 1,
                        stockQuantity: 1,
                        lowStockThreshold: 1,
                        level: {
                            $cond: [
                                { $eq: ["$stockQuantity", 0] }, "OutOfStock",
                                {
                                    $cond: [{ $lt: ["$stockQuantity", 5] }, "Critical",
                                    { $cond: [{ $lt: ["$stockQuantity", 20] }, "Low", "Normal"] }]
                                }
                            ]
                        }
                    }
                },
                { $sort: { stockQuantity: 1 } }
            ]);

            res.status(200).json({ success: true, data: inventory });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
    // GET /v1/admin/analytics
    static async getAnalytics(req: AuthRequest, res: Response) {
        try {
            const { period = '7d' } = req.query;
            let days = 7;
            if (period === '30d') days = 30;
            if (period === '90d') days = 90;
            if (period === '1y') days = 365;

            const startDate = new Date();
            startDate.setDate(startDate.getDate() - days);
            startDate.setHours(0, 0, 0, 0);

            const [revenueByDay, ordersByStatus, topProducts] = await Promise.all([
                Order.aggregate([
                    { $match: { createdAt: { $gte: startDate }, paymentStatus: 'paid' } },
                    {
                        $group: {
                            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                            amount: { $sum: "$total" }
                        }
                    },
                    { $sort: { "_id": 1 } }
                ]),
                Order.aggregate([
                    { $match: { createdAt: { $gte: startDate } } },
                    { $group: { _id: "$status", count: { $sum: 1 } } }
                ]),
                Product.find({ isActive: true }).sort({ soldCount: -1 }).limit(10).lean()
            ]);

            const topCategories = await Product.aggregate([
                { $match: { isActive: true } },
                { $group: { _id: "$category", count: { $sum: "$soldCount" } } },
                { $sort: { count: -1 } },
                { $limit: 4 },
                {
                    $lookup: {
                        from: "categories",
                        localField: "_id",
                        foreignField: "_id",
                        as: "categoryDoc"
                    }
                },
                { $unwind: { path: "$categoryDoc", preserveNullAndEmptyArrays: true } },
                {
                    $project: {
                        name: "$categoryDoc.name",
                        count: 1
                    }
                }
            ]);

            const summary = await Order.aggregate([
                { $match: { createdAt: { $gte: startDate } } },
                { $group: { _id: null, totalOrders: { $sum: 1 }, totalRevenue: { $sum: { $cond: [{ $eq: ["$paymentStatus", "paid"] }, "$total", 0] } } } }
            ]);

            const newCustomers = await User.countDocuments({ role: 'user', createdAt: { $gte: startDate } });

            res.status(200).json({
                success: true,
                data: {
                    revenueByDay: revenueByDay.map((r: any) => ({ date: r._id, revenue: r.amount })),
                    ordersByStatus: ordersByStatus.map((o: any) => ({ status: o._id, count: o.count })),
                    topCategories: topCategories.map((c: any) => ({ name: c.name || 'Uncategorized', count: c.count })),
                    topProducts: topProducts.map((p: any) => ({ name: p.name, sales: p.soldCount, revenue: p.soldCount * p.price })),
                    summary: {
                        totalOrders: summary[0]?.totalOrders || 0,
                        totalRevenue: summary[0]?.totalRevenue || 0,
                        avgOrderValue: summary[0]?.totalOrders ? (summary[0]?.totalRevenue / summary[0]?.totalOrders).toFixed(2) : 0,
                        newCustomers
                    }
                }
            });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
}

import { Request, Response } from 'express';
import User from '../models/User.model';
import Order from '../models/Order.model';
import { AuthRequest } from '../middleware/auth.middleware';
import mongoose from 'mongoose';

export class UserController {
    // GET /v1/users/profile
    static async getProfile(req: AuthRequest, res: Response) {
        try {
            const userId = req.user._id;

            const [user, orderStats] = await Promise.all([
                User.findById(userId).select('-password').lean(),
                Order.aggregate([
                    { $match: { user: new mongoose.Types.ObjectId(userId) } },
                    {
                        $group: {
                            _id: null,
                            totalOrders: { $sum: 1 },
                            totalSpent: { $sum: '$total' },
                            rxOrders: {
                                $sum: {
                                    $cond: [
                                        {
                                            $gt: [
                                                {
                                                    $size: {
                                                        $filter: {
                                                            input: '$items',
                                                            as: 'item',
                                                            cond: { $eq: ['$$item.requiresPrescription', true] }
                                                        }
                                                    }
                                                },
                                                0
                                            ]
                                        },
                                        1, 0
                                    ]
                                }
                            }
                        }
                    }
                ]),
            ]);

            const stats = orderStats[0] || {
                totalOrders: 0,
                totalSpent: 0,
                rxOrders: 0,
            };

            res.status(200).json({
                success: true,
                data: {
                    ...user,
                    stats: {
                        totalOrders: stats.totalOrders,
                        totalSpent: stats.totalSpent,
                        rxOrders: stats.rxOrders,
                        wishlistCount: (user as any)?.wishlist?.length || 0,
                        loyaltyPoints: (user as any)?.loyaltyPoints || 0,
                    },
                },
            });
        } catch (error: any) {
            console.error('getProfile error:', error);
            res.status(500).json({
                success: false,
                message: error.message || 'Failed to fetch profile',
            });
        }
    }

    // PUT /v1/users/profile
    static async updateProfile(req: AuthRequest, res: Response) {
        try {
            const { name, phone, avatar } = req.body;
            const user = await User.findByIdAndUpdate(
                req.user._id,
                { $set: { name, phone, avatar } },
                { new: true, runValidators: true }
            ).select('-password');

            res.status(200).json({
                success: true,
                data: user,
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message || 'Failed to update profile',
            });
        }
    }

    // GET /v1/users/addresses
    static async getAddresses(req: AuthRequest, res: Response) {
        try {
            const user = await User.findById(req.user._id).select('addresses');
            res.status(200).json({
                success: true,
                data: (user as any)?.addresses || [],
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message || 'Failed to fetch addresses',
            });
        }
    }

    // POST /v1/users/addresses
    static async addAddress(req: AuthRequest, res: Response) {
        try {
            const user = await User.findByIdAndUpdate(
                req.user._id,
                { $push: { addresses: { ...req.body, id: new mongoose.Types.ObjectId().toString() } } },
                { new: true }
            ).select('addresses');

            res.status(201).json({
                success: true,
                data: (user as any)?.addresses,
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message || 'Failed to add address',
            });
        }
    }

    // DELETE /v1/users/addresses/:id
    static async deleteAddress(req: AuthRequest, res: Response) {
        try {
            const user = await User.findByIdAndUpdate(
                req.user._id,
                { $pull: { addresses: { _id: req.params.id } } },
                { new: true }
            ).select('addresses');

            res.status(200).json({
                success: true,
                data: (user as any)?.addresses,
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message || 'Failed to delete address',
            });
        }
    }

    // PUT /v1/users/push-token
    static async updatePushToken(req: AuthRequest, res: Response) {
        try {
            const { token } = req.body;
            if (!token) {
                return res.status(400).json({ success: false, message: 'Token is required' });
            }

            await User.findByIdAndUpdate(
                req.user._id,
                { $addToSet: { fcmTokens: token } }
            );

            res.status(200).json({
                success: true,
                message: 'Push token updated successfully',
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message || 'Failed to update push token',
            });
        }
    }
}

import { Request, Response } from 'express';
import Product from '../models/Product.model';
import { searchMedicines } from '../utils/queryBuilder';
import { redisClient, isRedisAvailable } from '../config/redis';
import crypto from 'crypto';

export class ProductController {

  // GET /v1/products
  static async getProducts(req: Request, res: Response) {
    try {
      const {
        category, search, sortBy = 'createdAt', page = 1, limit = 20,
        minPrice, maxPrice, minDiscount, inStock, otcOnly,
        brands, minRating, featured,
      } = req.query;

      // ✅ FIX 8: Cache Key based on query params
      const cacheKey = `pharmacy:products:${crypto.createHash('md5').update(JSON.stringify(req.query)).digest('hex')}`;

      if (isRedisAvailable()) {
        const cached = await redisClient.get(cacheKey);
        if (cached) {
          return res.status(200).json(JSON.parse(cached));
        }
      }

      // Build query
      const query: any = { isActive: true };
      if (category && category !== 'all') query.category = category;
      if (search && typeof search === 'string' && search.trim()) {
        query.$text = { $search: search.trim() };
      }

      // Price & Discount 
      if (minPrice || maxPrice) {
        query.price = {};
        if (minPrice) query.price.$gte = Number(minPrice);
        if (maxPrice) query.price.$lte = Number(maxPrice);
      }
      if (minDiscount) query.discount = { $gte: Number(minDiscount) };
      if (inStock === 'true') query.stockQuantity = { $gt: 0 };
      if (otcOnly === 'true') {
        query.isOTC = true;
        query.requiresPrescription = false;
      }

      // Execute query with .lean() and .select() for max speed
      const pageNum = Math.max(1, Number(page));
      const limitNum = Math.min(50, Math.max(1, Number(limit)));
      
      const [products, total] = await Promise.all([
        searchMedicines(
          typeof search === 'string' ? search : '',
          query,
          pageNum,
          limitNum
        ),
        Product.countDocuments(query),
      ]);

      const allBrands = await Product.distinct('brand', { isActive: true });

      const response = {
        success: true,
        data: products,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum),
          hasMore: pageNum < Math.ceil(total / limitNum),
        },
        meta: {
          brands: allBrands.filter(Boolean).slice(0, 20),
        },
      };

      // ✅ FIX 8: Store in Redis for 5 minutes
      if (isRedisAvailable()) {
        await redisClient.setex(cacheKey, 300, JSON.stringify(response));
      }

      res.status(200).json(response);
    } catch (error: any) {
      console.error('getProducts error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch products',
      });
    }
  }

  // GET /v1/products/:id
  static async getProductById(req: Request, res: Response) {
    try {
      const product = await Product.findOne({
        _id: req.params.id,
        isActive: true,
      })
        .select('-__v -updatedAt')
        .lean();

      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found',
        });
      }

      res.status(200).json({ success: true, data: product });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // GET /v1/products/categories
  static async getCategories(req: Request, res: Response) {
    try {
      const categories = await Product.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]);

      const categoryMeta: Record<string, { emoji: string; label: string }> = {
        'tablets': { emoji: '💊', label: 'Tablets' },
        'syrups': { emoji: '🧴', label: 'Syrups' },
        'vitamins': { emoji: '🌿', label: 'Vitamins' },
        'devices': { emoji: '🩺', label: 'Devices' },
        'skincare': { emoji: '✨', label: 'Skincare' },
        'baby-care': { emoji: '👶', label: 'Baby Care' },
        'diabetic': { emoji: '🌡️', label: 'Diabetic' },
        'cardiac': { emoji: '❤️', label: 'Cardiac' },
        'neuro': { emoji: '🧠', label: 'Neuro' },
        'antibiotics': { emoji: '💉', label: 'Antibiotics' },
        'pain-relief': { emoji: '🩹', label: 'Pain Relief' },
        'other': { emoji: '🏥', label: 'Other' },
      };

      const result = categories.map(c => ({
        key: c._id,
        count: c.count,
        emoji: categoryMeta[c._id]?.emoji || '💊',
        label: categoryMeta[c._id]?.label || c._id,
      }));

      res.status(200).json({ success: true, data: result });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // GET /v1/products/search/suggestions?q=para
  static async getSearchSuggestions(req: Request, res: Response) {
    try {
      const { q } = req.query;
      if (!q || typeof q !== 'string' || q.length < 2) {
        return res.status(200).json({ success: true, data: [] });
      }

      const suggestions = await Product.find({
        isActive: true,
        $or: [
          { name: { $regex: q, $options: 'i' } },
          { genericName: { $regex: q, $options: 'i' } },
          { brand: { $regex: q, $options: 'i' } },
          { tags: { $regex: q, $options: 'i' } },
        ],
      })
        .select('name genericName brand category image price')
        .limit(8)
        .lean();

      res.status(200).json({ success: true, data: suggestions });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // GET /v1/products/featured
  static async getFeaturedProducts(req: Request, res: Response) {
    try {
      const products = await Product.find({
        isActive: true,
        isFeatured: true,
        stockQuantity: { $gt: 0 },
      })
        .select('name genericName price mrp images category discountPercent rating')
        .sort({ soldCount: -1 })
        .limit(10)
        .lean();

      res.status(200).json({ success: true, data: products });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // GET /v1/products/related/:id
  static async getRelatedProducts(req: Request, res: Response) {
    try {
      const product = await Product.findById(req.params.id);
      if (!product) {
        return res.status(404).json({
          success: false, message: 'Product not found'
        });
      }

      const related = await Product.find({
        isActive: true,
        category: product.category,
        _id: { $ne: product._id },
        stockQuantity: { $gt: 0 },
      })
        .select('name genericName price mrp images category discountPercent rating')
        .limit(6)
        .lean();

      res.status(200).json({ success: true, data: related });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}

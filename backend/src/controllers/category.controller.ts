import { Request, Response } from 'express';
import Category from '../models/Category.model';
import { redisClient } from '../config/redis';

export class CategoryController {
  static async getAllCategories(req: Request, res: Response) {
    try {
      const cached = redisClient.status === 'ready' ? await redisClient.get('categories:all') : null;
      if (cached) return res.status(200).json({ data: JSON.parse(cached) });

      const categories = await Category.find({ isActive: true });
      if (redisClient.status === 'ready') {
        await redisClient.set('categories:all', JSON.stringify(categories), 'EX', 3600);
      }

      res.status(200).json({ data: categories });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }

  static async createCategory(req: Request, res: Response) {
    try {
      const category = new Category(req.body);
      await category.save();
      if (redisClient.status === 'ready') {
        await redisClient.del('categories:all');
      }
      res.status(201).json({ message: 'Category created', data: category });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  static async updateCategory(req: Request, res: Response) {
    try {
      const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
      if (!category) return res.status(404).json({ message: 'Category not found' });
      if (redisClient.status === 'ready') {
        await redisClient.del('categories:all');
      }
      res.status(200).json({ message: 'Category updated', data: category });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  static async deleteCategory(req: Request, res: Response) {
    try {
      const category = await Category.findByIdAndDelete(req.params.id);
      if (!category) return res.status(404).json({ message: 'Category not found' });
      if (redisClient.status === 'ready') {
        await redisClient.del('categories:all');
      }
      res.status(200).json({ message: 'Category deleted' });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }
}

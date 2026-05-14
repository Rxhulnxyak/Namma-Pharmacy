import { Router } from 'express';
import { CategoryController } from '../controllers/category.controller';
import { protect, authorize } from '../middleware/auth.middleware';
import { cache } from '../middleware/cache';

const router = Router();

router.get('/', cache(600, 'categories'), CategoryController.getAllCategories);

// Admin only routes
router.post('/', protect, authorize('admin'), CategoryController.createCategory);
router.put('/:id', protect, authorize('admin'), CategoryController.updateCategory);
router.delete('/:id', protect, authorize('admin'), CategoryController.deleteCategory);

export default router;

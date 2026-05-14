import { Router } from 'express';
import { ProductController } from '../controllers/product.controller';
import { cache } from '../middleware/cache';

const router = Router();

// IMPORTANT: specific routes BEFORE parameterized routes
router.get('/categories', cache(600, 'categories'), ProductController.getCategories);
router.get('/featured', cache(300, 'featured'), ProductController.getFeaturedProducts);
router.get('/search/suggestions', ProductController.getSearchSuggestions);
router.get('/', cache(300, 'medicines'), ProductController.getProducts);
router.get('/related/:id', cache(600, 'related'), ProductController.getRelatedProducts);
router.get('/:id', cache(600, 'product'), ProductController.getProductById);

export default router;

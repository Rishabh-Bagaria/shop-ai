import { Router } from 'express';
import { getCategories, getProduct, getProducts } from '../controllers/productsController.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.get('/products', asyncHandler(getProducts));
router.get('/products/:id', asyncHandler(getProduct));
router.get('/categories', asyncHandler(getCategories));

export default router;

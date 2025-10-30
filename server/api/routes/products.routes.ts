/**
 * BACKEND - Products API Routes
 * Production-level route definitions
 * 
 * API Endpoints:
 * - GET    /api/products           - Get all products
 * - GET    /api/products/:id       - Get single product
 * - POST   /api/products           - Create product
 * - PUT    /api/products/:id       - Update product
 * - DELETE /api/products/:id       - Delete product
 * - GET    /api/products/categories - Get categories
 */

import { Router } from 'express';
import { ProductsController } from '../controllers/products.controller';
import type { ProductsService } from '../../database/services/products.service';

export function createProductsRouter(productsService: ProductsService): Router {
    const router = Router();
    const controller = new ProductsController(productsService);

    // GET /api/products/categories - Must be before /:id route
    router.get('/categories', controller.getCategories.bind(controller));

    // GET /api/products
    router.get('/', controller.getProducts.bind(controller));

    // GET /api/products/:id
    router.get('/:id', controller.getProduct.bind(controller));

    // POST /api/products
    router.post('/', controller.createProduct.bind(controller));

    // PUT /api/products/:id
    router.put('/:id', controller.updateProduct.bind(controller));

    // DELETE /api/products/:id
    router.delete('/:id', controller.deleteProduct.bind(controller));

    return router;
}

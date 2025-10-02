import { Router } from 'express';
import { ProductService } from '../services/productService';

const router = Router();
const productService = new ProductService();

// GET /api/products - Get all products
router.get('/', async (_req, res) => {
    try {
        const result = await productService.getAllProducts();

        if (result.success) {
            res.json(result);
        } else {
            res.status(500).json(result);
        }
    } catch (error) {
        console.error('❌ Products API error:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: 'Failed to retrieve products'
        });
    }
});

// GET /api/products/search?q=query - Search products
router.get('/search', async (req, res) => {
    try {
        const query = req.query.q as string;

        if (!query || query.trim().length === 0) {
            return res.status(400).json({
                success: false,
                error: 'Invalid search query',
                message: 'Search query parameter "q" is required'
            });
        }

        const result = await productService.searchProducts(query.trim());

        if (result.success) {
            res.json(result);
        } else {
            res.status(500).json(result);
        }
    } catch (error) {
        console.error('❌ Product search API error:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: 'Failed to search products'
        });
    }
});

// GET /api/products/:id - Get product by ID
router.get('/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id);

        if (isNaN(id)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid product ID',
                message: 'Product ID must be a valid number'
            });
        }

        const result = await productService.getProductById(id);

        if (result.success) {
            res.json(result);
        } else {
            const statusCode = result.error === 'Product not found' ? 404 : 500;
            res.status(statusCode).json(result);
        }
    } catch (error) {
        console.error('❌ Product by ID API error:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: 'Failed to retrieve product'
        });
    }
});

// POST /api/products - Create new product
router.post('/', async (req, res) => {
    try {
        const result = await productService.createProduct(req.body);

        if (result.success) {
            res.status(201).json(result);
        } else {
            const statusCode = result.error === 'Validation failed' ||
                result.error === 'Product already exists' ? 400 : 500;
            res.status(statusCode).json(result);
        }
    } catch (error) {
        console.error('❌ Create product API error:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: 'Failed to create product'
        });
    }
});

// PUT /api/products/:id - Update product
router.put('/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id);

        if (isNaN(id)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid product ID',
                message: 'Product ID must be a valid number'
            });
        }

        const result = await productService.updateProduct(id, req.body);

        if (result.success) {
            res.json(result);
        } else {
            let statusCode = 500;
            if (result.error === 'Validation failed' ||
                result.error === 'Product name already exists' ||
                result.error === 'No valid fields to update') {
                statusCode = 400;
            } else if (result.error === 'Product not found') {
                statusCode = 404;
            }
            res.status(statusCode).json(result);
        }
    } catch (error) {
        console.error('❌ Update product API error:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: 'Failed to update product'
        });
    }
});

// DELETE /api/products/:id - Delete product
router.delete('/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id);

        if (isNaN(id)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid product ID',
                message: 'Product ID must be a valid number'
            });
        }

        const result = await productService.deleteProduct(id);

        if (result.success) {
            res.json(result);
        } else {
            const statusCode = result.error === 'Product not found' ? 404 : 500;
            res.status(statusCode).json(result);
        }
    } catch (error) {
        console.error('❌ Delete product API error:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: 'Failed to delete product'
        });
    }
});

export default router;
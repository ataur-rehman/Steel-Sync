/**
 * BACKEND - Products API Controller
 * Production-level API endpoint handlers
 * 
 * This controller handles:
 * - Request validation
 * - Calling service layer
 * - Response formatting
 * - Error handling
 */

import type { Request, Response } from 'express';
import { ProductsService } from '../../database/services/products.service';

// ============================================
// CONTROLLER CLASS
// ============================================

export class ProductsController {
    private productsService: ProductsService;

    constructor(productsService: ProductsService) {
        this.productsService = productsService;
    }

    /**
     * GET /api/products
     * Get all products with optional filters
     */
    async getProducts(req: Request, res: Response): Promise<void> {
        try {
            const { search, category, status, limit, offset } = req.query;

            const products = await this.productsService.getAllProducts({
                search: search as string,
                category: category as string,
                status: status as 'active' | 'inactive',
                limit: limit ? parseInt(limit as string) : undefined,
                offset: offset ? parseInt(offset as string) : undefined
            });

            res.json({
                success: true,
                data: products,
                total: products.length
            });
        } catch (error) {
            console.error('[API] Error in getProducts:', error);
            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to fetch products'
            });
        }
    }

    /**
     * GET /api/products/:id
     * Get single product by ID
     */
    async getProduct(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(req.params.id);

            if (isNaN(id)) {
                res.status(400).json({
                    success: false,
                    error: 'Invalid ID',
                    message: 'Product ID must be a number'
                });
                return;
            }

            const product = await this.productsService.getProductById(id);

            if (!product) {
                res.status(404).json({
                    success: false,
                    error: 'Not found',
                    message: 'Product not found'
                });
                return;
            }

            res.json({
                success: true,
                data: product
            });
        } catch (error) {
            console.error('[API] Error in getProduct:', error);
            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to fetch product'
            });
        }
    }

    /**
     * POST /api/products
     * Create new product
     */
    async createProduct(req: Request, res: Response): Promise<void> {
        try {
            const productData = req.body;

            // Validate required fields
            if (!productData.name || productData.name.trim().length === 0) {
                res.status(400).json({
                    success: false,
                    error: 'Validation error',
                    message: 'Product name is required'
                });
                return;
            }

            const product = await this.productsService.createProduct(productData);

            res.status(201).json({
                success: true,
                data: product,
                message: 'Product created successfully'
            });
        } catch (error) {
            console.error('[API] Error in createProduct:', error);
            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to create product'
            });
        }
    }

    /**
     * PUT /api/products/:id
     * Update existing product
     */
    async updateProduct(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(req.params.id);
            const productData = req.body;

            if (isNaN(id)) {
                res.status(400).json({
                    success: false,
                    error: 'Invalid ID',
                    message: 'Product ID must be a number'
                });
                return;
            }

            const product = await this.productsService.updateProduct(id, productData);

            res.json({
                success: true,
                data: product,
                message: 'Product updated successfully'
            });
        } catch (error) {
            console.error('[API] Error in updateProduct:', error);

            if (error instanceof Error && error.message.includes('not found')) {
                res.status(404).json({
                    success: false,
                    error: 'Not found',
                    message: 'Product not found'
                });
                return;
            }

            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to update product'
            });
        }
    }

    /**
     * DELETE /api/products/:id
     * Delete product (soft delete)
     */
    async deleteProduct(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(req.params.id);

            if (isNaN(id)) {
                res.status(400).json({
                    success: false,
                    error: 'Invalid ID',
                    message: 'Product ID must be a number'
                });
                return;
            }

            const deleted = await this.productsService.deleteProduct(id);

            if (!deleted) {
                res.status(404).json({
                    success: false,
                    error: 'Not found',
                    message: 'Product not found'
                });
                return;
            }

            res.json({
                success: true,
                message: 'Product deleted successfully'
            });
        } catch (error) {
            console.error('[API] Error in deleteProduct:', error);
            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to delete product'
            });
        }
    }

    /**
     * GET /api/products/categories
     * Get all product categories
     */
    async getCategories(req: Request, res: Response): Promise<void> {
        try {
            const categories = await this.productsService.getCategories();

            res.json({
                success: true,
                data: categories
            });
        } catch (error) {
            console.error('[API] Error in getCategories:', error);
            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to fetch categories'
            });
        }
    }
}

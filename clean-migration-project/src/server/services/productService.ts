import { DatabaseService } from '../database/connection';
import { Product, CreateProductDto, ApiResponse } from '../../shared/types';
import { z } from 'zod';

// Validation schemas
const createProductSchema = z.object({
    name: z.string().min(1, 'Product name is required'),
    category: z.string().optional(),
    unit_type: z.string().default('piece'),
    unit: z.string().default('piece'),
    rate_per_unit: z.number().min(0, 'Rate must be non-negative').default(0),
    min_stock_alert: z.string().default('0'),
    size: z.string().optional(),
    grade: z.string().optional(),
    current_stock: z.number().min(0, 'Stock must be non-negative').default(0),
    stock_value: z.number().min(0, 'Stock value must be non-negative').default(0),
});

const updateProductSchema = createProductSchema.partial();

export class ProductService {
    private dbService: DatabaseService;

    constructor() {
        this.dbService = DatabaseService.getInstance();
    }

    async getAllProducts(): Promise<ApiResponse<Product[]>> {
        try {
            const products = await this.dbService.getConnection().all<Product>(
                `SELECT 
          id, name, category, unit_type, unit, rate_per_unit, 
          min_stock_alert, size, grade, status, current_stock, 
          stock_value, created_at, updated_at 
         FROM products 
         WHERE status = 'active' 
         ORDER BY name ASC`
            );

            return {
                success: true,
                data: products,
                message: `Retrieved ${products.length} products`
            };
        } catch (error) {
            console.error('❌ Failed to get products:', error);
            return {
                success: false,
                error: 'Failed to retrieve products',
                message: error instanceof Error ? error.message : 'Unknown error'
            };
        }
    }

    async getProductById(id: number): Promise<ApiResponse<Product>> {
        try {
            const product = await this.dbService.getConnection().get<Product>(
                `SELECT 
          id, name, category, unit_type, unit, rate_per_unit, 
          min_stock_alert, size, grade, status, current_stock, 
          stock_value, created_at, updated_at 
         FROM products 
         WHERE id = ? AND status = 'active'`,
                [id]
            );

            if (!product) {
                return {
                    success: false,
                    error: 'Product not found',
                    message: `Product with ID ${id} does not exist`
                };
            }

            return {
                success: true,
                data: product,
                message: 'Product retrieved successfully'
            };
        } catch (error) {
            console.error('❌ Failed to get product by ID:', error);
            return {
                success: false,
                error: 'Failed to retrieve product',
                message: error instanceof Error ? error.message : 'Unknown error'
            };
        }
    }

    async createProduct(productData: CreateProductDto): Promise<ApiResponse<Product>> {
        try {
            // Validate input data
            const validatedData = createProductSchema.parse(productData);

            // Check if product name already exists
            const existingProduct = await this.dbService.getConnection().get(
                'SELECT id FROM products WHERE name = ? AND status = "active"',
                [validatedData.name]
            );

            if (existingProduct) {
                return {
                    success: false,
                    error: 'Product already exists',
                    message: `A product with name "${validatedData.name}" already exists`
                };
            }

            // Insert new product
            const result = await this.dbService.getConnection().run(
                `INSERT INTO products (
          name, category, unit_type, unit, rate_per_unit, 
          min_stock_alert, size, grade, current_stock, stock_value,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
                [
                    validatedData.name,
                    validatedData.category || 'general',
                    validatedData.unit_type,
                    validatedData.unit,
                    validatedData.rate_per_unit,
                    validatedData.min_stock_alert,
                    validatedData.size || null,
                    validatedData.grade || null,
                    validatedData.current_stock,
                    validatedData.stock_value
                ]
            );

            // Retrieve the created product
            const createdProduct = await this.getProductById(result.lastID);

            if (!createdProduct.success) {
                throw new Error('Failed to retrieve created product');
            }

            return {
                success: true,
                data: createdProduct.data,
                message: 'Product created successfully'
            };
        } catch (error) {
            console.error('❌ Failed to create product:', error);

            if (error instanceof z.ZodError) {
                return {
                    success: false,
                    error: 'Validation failed',
                    message: error.errors.map(e => e.message).join(', ')
                };
            }

            return {
                success: false,
                error: 'Failed to create product',
                message: error instanceof Error ? error.message : 'Unknown error'
            };
        }
    }

    async updateProduct(id: number, productData: Partial<CreateProductDto>): Promise<ApiResponse<Product>> {
        try {
            // Validate input data
            const validatedData = updateProductSchema.parse(productData);

            // Check if product exists
            const existingProduct = await this.getProductById(id);
            if (!existingProduct.success) {
                return existingProduct;
            }

            // Check if new name conflicts with another product
            if (validatedData.name) {
                const conflictingProduct = await this.dbService.getConnection().get(
                    'SELECT id FROM products WHERE name = ? AND id != ? AND status = "active"',
                    [validatedData.name, id]
                );

                if (conflictingProduct) {
                    return {
                        success: false,
                        error: 'Product name already exists',
                        message: `A product with name "${validatedData.name}" already exists`
                    };
                }
            }

            // Build dynamic update query
            const updateFields = [];
            const updateValues = [];

            Object.entries(validatedData).forEach(([key, value]) => {
                if (value !== undefined) {
                    updateFields.push(`${key} = ?`);
                    updateValues.push(value);
                }
            });

            if (updateFields.length === 0) {
                return {
                    success: false,
                    error: 'No valid fields to update',
                    message: 'Please provide at least one field to update'
                };
            }

            updateFields.push('updated_at = datetime("now")');
            updateValues.push(id);

            await this.dbService.getConnection().run(
                `UPDATE products SET ${updateFields.join(', ')} WHERE id = ?`,
                updateValues
            );

            // Retrieve the updated product
            const updatedProduct = await this.getProductById(id);

            return {
                success: true,
                data: updatedProduct.data,
                message: 'Product updated successfully'
            };
        } catch (error) {
            console.error('❌ Failed to update product:', error);

            if (error instanceof z.ZodError) {
                return {
                    success: false,
                    error: 'Validation failed',
                    message: error.errors.map(e => e.message).join(', ')
                };
            }

            return {
                success: false,
                error: 'Failed to update product',
                message: error instanceof Error ? error.message : 'Unknown error'
            };
        }
    }

    async deleteProduct(id: number): Promise<ApiResponse<void>> {
        try {
            // Check if product exists
            const existingProduct = await this.getProductById(id);
            if (!existingProduct.success) {
                return {
                    success: false,
                    error: 'Product not found',
                    message: `Product with ID ${id} does not exist`
                };
            }

            // Soft delete by setting status to inactive
            await this.dbService.getConnection().run(
                'UPDATE products SET status = "inactive", updated_at = datetime("now") WHERE id = ?',
                [id]
            );

            return {
                success: true,
                message: 'Product deleted successfully'
            };
        } catch (error) {
            console.error('❌ Failed to delete product:', error);
            return {
                success: false,
                error: 'Failed to delete product',
                message: error instanceof Error ? error.message : 'Unknown error'
            };
        }
    }

    async searchProducts(query: string): Promise<ApiResponse<Product[]>> {
        try {
            const products = await this.dbService.getConnection().all<Product>(
                `SELECT 
          id, name, category, unit_type, unit, rate_per_unit, 
          min_stock_alert, size, grade, status, current_stock, 
          stock_value, created_at, updated_at 
         FROM products 
         WHERE status = 'active' 
         AND (name LIKE ? OR category LIKE ? OR size LIKE ? OR grade LIKE ?)
         ORDER BY name ASC`,
                [`%${query}%`, `%${query}%`, `%${query}%`, `%${query}%`]
            );

            return {
                success: true,
                data: products,
                message: `Found ${products.length} products matching "${query}"`
            };
        } catch (error) {
            console.error('❌ Failed to search products:', error);
            return {
                success: false,
                error: 'Failed to search products',
                message: error instanceof Error ? error.message : 'Unknown error'
            };
        }
    }
}
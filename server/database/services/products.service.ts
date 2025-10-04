/**
 * BACKEND - Products Database Service
 * Production-level database operations for products
 * 
 * This service handles all database interactions for products:
 * - CRUD operations
 * - Query building
 * - Data validation
 * - Business logic calculations
 */

import type { Database } from 'better-sqlite3';

// ============================================
// TYPE DEFINITIONS
// ============================================

export interface Product {
    id: number;
    name: string;
    category: string;
    unit_type: string;
    unit: string;
    rate_per_unit: number;
    current_stock: string;
    min_stock_alert: string;
    track_inventory: number;
    size?: string | null;
    grade?: string | null;
    status: 'active' | 'inactive';
    stock_value: number;
    created_at: string;
    updated_at: string;
}

export interface CreateProductData {
    name: string;
    category?: string;
    unit_type?: string;
    unit?: string;
    rate_per_unit?: number;
    current_stock?: string;
    min_stock_alert?: string;
    track_inventory?: number;
    size?: string | null;
    grade?: string | null;
}

export interface UpdateProductData extends Partial<CreateProductData> {
    status?: 'active' | 'inactive';
}

export interface ProductFilters {
    search?: string;
    category?: string;
    status?: 'active' | 'inactive';
    limit?: number;
    offset?: number;
}

// ============================================
// PRODUCTS SERVICE CLASS
// ============================================

export class ProductsService {
    private db: Database;

    constructor(db: Database) {
        this.db = db;
    }

    /**
     * GET ALL PRODUCTS with optional filters
     */
    async getAllProducts(filters: ProductFilters = {}): Promise<Product[]> {
        try {
            let query = 'SELECT * FROM products WHERE 1=1';
            const params: any[] = [];

            // Apply search filter
            if (filters.search) {
                query += ' AND (name LIKE ? OR category LIKE ?)';
                const searchTerm = `%${filters.search}%`;
                params.push(searchTerm, searchTerm);
            }

            // Apply category filter
            if (filters.category) {
                query += ' AND category = ?';
                params.push(filters.category);
            }

            // Apply status filter
            if (filters.status) {
                query += ' AND status = ?';
                params.push(filters.status);
            }

            // Apply ordering
            query += ' ORDER BY created_at DESC';

            // Apply pagination
            if (filters.limit) {
                query += ' LIMIT ?';
                params.push(filters.limit);
            }
            if (filters.offset) {
                query += ' OFFSET ?';
                params.push(filters.offset);
            }

            const stmt = this.db.prepare(query);
            const products = stmt.all(...params) as Product[];

            // Calculate derived fields for each product
            return products.map(product => this.calculateProductFields(product));
        } catch (error) {
            console.error('[Backend] Error fetching products:', error);
            throw new Error('Failed to fetch products');
        }
    }

    /**
     * GET SINGLE PRODUCT by ID
     */
    async getProductById(id: number): Promise<Product | null> {
        try {
            const stmt = this.db.prepare('SELECT * FROM products WHERE id = ?');
            const product = stmt.get(id) as Product | undefined;

            if (!product) {
                return null;
            }

            return this.calculateProductFields(product);
        } catch (error) {
            console.error('[Backend] Error fetching product:', error);
            throw new Error('Failed to fetch product');
        }
    }

    /**
     * CREATE NEW PRODUCT
     */
    async createProduct(data: CreateProductData): Promise<Product> {
        try {
            const stmt = this.db.prepare(`
        INSERT INTO products (
          name, category, unit_type, unit, rate_per_unit,
          current_stock, min_stock_alert, track_inventory,
          size, grade
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

            const result = stmt.run(
                data.name,
                data.category || 'general',
                data.unit_type || 'piece',
                data.unit || 'piece',
                data.rate_per_unit || 0,
                data.current_stock || '0',
                data.min_stock_alert || '0',
                data.track_inventory ?? 1,
                data.size || null,
                data.grade || null
            );

            const product = await this.getProductById(result.lastInsertRowid as number);

            if (!product) {
                throw new Error('Failed to retrieve created product');
            }

            console.log(`[Backend] Created product: ${product.name} (ID: ${product.id})`);
            return product;
        } catch (error) {
            console.error('[Backend] Error creating product:', error);
            throw new Error('Failed to create product');
        }
    }

    /**
     * UPDATE EXISTING PRODUCT
     */
    async updateProduct(id: number, data: UpdateProductData): Promise<Product> {
        try {
            // Build dynamic UPDATE query
            const fields: string[] = [];
            const values: any[] = [];

            if (data.name !== undefined) {
                fields.push('name = ?');
                values.push(data.name);
            }
            if (data.category !== undefined) {
                fields.push('category = ?');
                values.push(data.category);
            }
            if (data.unit_type !== undefined) {
                fields.push('unit_type = ?');
                values.push(data.unit_type);
            }
            if (data.unit !== undefined) {
                fields.push('unit = ?');
                values.push(data.unit);
            }
            if (data.rate_per_unit !== undefined) {
                fields.push('rate_per_unit = ?');
                values.push(data.rate_per_unit);
            }
            if (data.current_stock !== undefined) {
                fields.push('current_stock = ?');
                values.push(data.current_stock);
            }
            if (data.min_stock_alert !== undefined) {
                fields.push('min_stock_alert = ?');
                values.push(data.min_stock_alert);
            }
            if (data.track_inventory !== undefined) {
                fields.push('track_inventory = ?');
                values.push(data.track_inventory);
            }
            if (data.size !== undefined) {
                fields.push('size = ?');
                values.push(data.size);
            }
            if (data.grade !== undefined) {
                fields.push('grade = ?');
                values.push(data.grade);
            }
            if (data.status !== undefined) {
                fields.push('status = ?');
                values.push(data.status);
            }

            if (fields.length === 0) {
                throw new Error('No fields to update');
            }

            // Add ID to params
            values.push(id);

            const query = `UPDATE products SET ${fields.join(', ')} WHERE id = ?`;
            const stmt = this.db.prepare(query);
            stmt.run(...values);

            const product = await this.getProductById(id);

            if (!product) {
                throw new Error('Product not found after update');
            }

            console.log(`[Backend] Updated product: ${product.name} (ID: ${product.id})`);
            return product;
        } catch (error) {
            console.error('[Backend] Error updating product:', error);
            throw new Error('Failed to update product');
        }
    }

    /**
     * DELETE PRODUCT (soft delete by setting status to inactive)
     */
    async deleteProduct(id: number): Promise<boolean> {
        try {
            const stmt = this.db.prepare('DELETE FROM products WHERE id = ?');
            const result = stmt.run(id);

            console.log(`[Backend] Deleted product (ID: ${id})`);
            return result.changes > 0;
        } catch (error) {
            console.error('[Backend] Error deleting product:', error);
            throw new Error('Failed to delete product');
        }
    }

    /**
     * GET ALL CATEGORIES
     */
    async getCategories(): Promise<string[]> {
        try {
            const stmt = this.db.prepare('SELECT DISTINCT category FROM products WHERE status = ? ORDER BY category');
            const result = stmt.all('active') as { category: string }[];
            return result.map(r => r.category);
        } catch (error) {
            console.error('[Backend] Error fetching categories:', error);
            throw new Error('Failed to fetch categories');
        }
    }

    // ============================================
    // PRIVATE HELPER METHODS
    // ============================================

    /**
     * Calculate derived fields for a product
     * This is where business logic lives (low stock checks, value calculations, etc.)
     */
    private calculateProductFields(product: Product): Product {
        // Parse stock values for comparison
        const currentStock = this.parseStockValue(product.current_stock);
        const minStock = this.parseStockValue(product.min_stock_alert);

        // Calculate if product is low on stock
        const is_low_stock = currentStock <= minStock && minStock > 0;

        // Calculate stock value
        const stock_value = currentStock * product.rate_per_unit;

        // Format stock for display
        const formatted_stock = this.formatStockValue(product.current_stock, product.unit_type);

        return {
            ...product,
            stock_value,
            is_low_stock,
            formatted_stock
        } as any;
    }

    /**
     * Parse stock value from string (handles compound units like "150-200")
     */
    private parseStockValue(value: string): number {
        if (!value) return 0;

        // Handle compound units (e.g., "150-200" for kg-grams)
        if (value.includes('-')) {
            const parts = value.split('-').map(p => parseFloat(p) || 0);
            // For kg-grams: convert to kg (e.g., 150kg + 200g = 150.2kg)
            return parts[0] + (parts[1] / 1000);
        }

        return parseFloat(value) || 0;
    }

    /**
     * Format stock value for display
     */
    private formatStockValue(value: string, unitType: string): string {
        if (unitType === 'kg-grams' && value.includes('-')) {
            const parts = value.split('-');
            return `${parts[0]}kg ${parts[1]}g`;
        }
        return `${value} ${unitType}`;
    }
}

/**
 * PRODUCTS DATABASE SERVICE
 * Separated database service file for products module only
 * This enables isolated development and error fixing for products functionality
 */

import Database from '@tauri-apps/plugin-sql';
import { PRODUCTS_SCHEMAS, PRODUCTS_INDEXES } from './database-schemas-products';

class ProductsDatabaseService {
    private static instance: ProductsDatabaseService | null = null;
    private db: Database | null = null;
    private isInitialized = false;
    private isInitializing = false;

    private constructor() { }

    public static getInstance(): ProductsDatabaseService {
        if (!ProductsDatabaseService.instance) {
            ProductsDatabaseService.instance = new ProductsDatabaseService();
        }
        return ProductsDatabaseService.instance;
    }

    /**
     * Initialize database connection and schema
     */
    public async initialize(): Promise<boolean> {
        if (this.isInitialized) return true;

        if (this.isInitializing) {
            while (this.isInitializing) {
                await new Promise(resolve => setTimeout(resolve, 50));
            }
            return this.isInitialized;
        }

        this.isInitializing = true;
        console.log('🚀 Initializing products database...');

        try {
            // 🔒 Use single database enforcer to get the correct database path
            const { getSingleDatabasePath } = await import('./single-database-enforcer');
            const dbInfo = await getSingleDatabasePath();
            const dbPath = dbInfo.url;

            console.log(`🔒 Connecting to SINGLE database: ${dbPath}`);

            // Connect to database
            this.db = await Database.load(dbPath);
            console.log('✅ Database connection established');

            // Create products table
            await this.db.execute(PRODUCTS_SCHEMAS.PRODUCTS);
            console.log('✅ Products table created');

            // Create indexes
            for (const indexQuery of PRODUCTS_INDEXES.PRODUCTS) {
                await this.db.execute(indexQuery);
            }
            console.log('✅ Products indexes created');

            this.isInitialized = true;
            console.log('✅ Products database initialization complete');
            return true;

        } catch (error) {
            console.error('❌ Products database initialization failed:', error);
            this.isInitialized = false;
            throw error;
        } finally {
            this.isInitializing = false;
        }
    }

    /**
     * Ensure database is initialized before operations
     */
    private async ensureInitialized(): Promise<void> {
        if (!this.isInitialized) {
            await this.initialize();
        }
    }

    /**
     * Execute a query that returns results
     */
    public async executeSmartQuery<T = any>(query: string, params: any[] = []): Promise<T[]> {
        await this.ensureInitialized();

        try {
            console.log('📊 Executing query:', query.substring(0, 100) + '...');
            const result = await this.db!.select<T[]>(query, params);
            return Array.isArray(result) ? result : [];
        } catch (error) {
            console.error('❌ Query execution failed:', error);
            throw error;
        }
    }

    /**
     * Execute a command (INSERT, UPDATE, DELETE)
     */
    public async executeCommand(query: string, params: any[] = []): Promise<any> {
        await this.ensureInitialized();

        try {
            console.log('⚡ Executing command:', query.substring(0, 100) + '...');
            const result = await this.db!.execute(query, params);
            return result;
        } catch (error) {
            console.error('❌ Command execution failed:', error);
            throw error;
        }
    }

    /**
     * Get all products with optional search and category filter
     */
    public async getProducts(search?: string, category?: string): Promise<any[]> {
        await this.ensureInitialized();

        try {
            let query = 'SELECT * FROM products WHERE status = ?';
            const params: any[] = ['active'];

            if (search) {
                query += ' AND (name LIKE ? OR category LIKE ?)';
                const searchPattern = `%${search}%`;
                params.push(searchPattern, searchPattern);
            }

            if (category) {
                query += ' AND category = ?';
                params.push(category);
            }

            query += ' ORDER BY name ASC';

            const products = await this.executeSmartQuery(query, params);
            return products;
        } catch (error) {
            console.error('Error getting products:', error);
            return [];
        }
    }

    /**
     * Get a single product by ID
     */
    public async getProduct(id: number): Promise<any | null> {
        await this.ensureInitialized();

        try {
            const result = await this.executeSmartQuery(
                'SELECT * FROM products WHERE id = ?',
                [id]
            );
            return result.length > 0 ? result[0] : null;
        } catch (error) {
            console.error('Error getting product:', error);
            return null;
        }
    }

    /**
     * Create a new product
     */
    public async createProduct(product: {
        name: string;
        category?: string;
        unit_type?: string;
        unit?: string;
        rate_per_unit?: number;
        min_stock_alert?: string;
        size?: string;
        grade?: string;
        track_inventory?: number;
    }): Promise<number> {
        await this.ensureInitialized();

        try {
            const query = `
        INSERT INTO products (
          name, category, unit_type, unit, rate_per_unit,
          min_stock_alert, size, grade, track_inventory, status, current_stock,
          stock_value, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', 0.0, 0.0, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      `;

            const params = [
                product.name,
                product.category || 'general',
                product.unit_type || 'piece',
                product.unit || 'piece',
                product.rate_per_unit || 0,
                product.min_stock_alert || '0',
                product.size || null,
                product.grade || null,
                product.track_inventory !== undefined ? product.track_inventory : 1
            ];

            const result = await this.executeCommand(query, params);
            console.log('✅ Product created successfully');
            return result.lastInsertId || 0;
        } catch (error) {
            console.error('Error creating product:', error);
            throw error;
        }
    }

    /**
     * Update an existing product
     */
    public async updateProduct(id: number, product: {
        name?: string;
        category?: string;
        unit_type?: string;
        unit?: string;
        rate_per_unit?: number;
        min_stock_alert?: string;
        size?: string;
        grade?: string;
        status?: string;
        track_inventory?: number;
    }): Promise<void> {
        await this.ensureInitialized();

        try {
            const updates: string[] = [];
            const params: any[] = [];

            if (product.name !== undefined) {
                updates.push('name = ?');
                params.push(product.name);
            }
            if (product.category !== undefined) {
                updates.push('category = ?');
                params.push(product.category);
            }
            if (product.unit_type !== undefined) {
                updates.push('unit_type = ?');
                params.push(product.unit_type);
            }
            if (product.unit !== undefined) {
                updates.push('unit = ?');
                params.push(product.unit);
            }
            if (product.rate_per_unit !== undefined) {
                updates.push('rate_per_unit = ?');
                params.push(product.rate_per_unit);
            }
            if (product.min_stock_alert !== undefined) {
                updates.push('min_stock_alert = ?');
                params.push(product.min_stock_alert);
            }
            if (product.size !== undefined) {
                updates.push('size = ?');
                params.push(product.size);
            }
            if (product.grade !== undefined) {
                updates.push('grade = ?');
                params.push(product.grade);
            }
            if (product.track_inventory !== undefined) {
                updates.push('track_inventory = ?');
                params.push(product.track_inventory);
            }
            if (product.status !== undefined) {
                updates.push('status = ?');
                params.push(product.status);
            }

            updates.push('updated_at = CURRENT_TIMESTAMP');
            params.push(id);

            const query = `UPDATE products SET ${updates.join(', ')} WHERE id = ?`;
            await this.executeCommand(query, params);
            console.log('✅ Product updated successfully');
        } catch (error) {
            console.error('Error updating product:', error);
            throw error;
        }
    }

    /**
     * Delete a product (soft delete by setting status to inactive)
     */
    public async deleteProduct(id: number): Promise<void> {
        await this.ensureInitialized();

        try {
            await this.executeCommand(
                'UPDATE products SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
                ['inactive', id]
            );
            console.log('✅ Product deleted successfully');
        } catch (error) {
            console.error('Error deleting product:', error);
            throw error;
        }
    }

    /**
     * Get all product categories
     */
    public async getProductCategories(): Promise<string[]> {
        await this.ensureInitialized();

        try {
            const result = await this.executeSmartQuery<{ category: string }>(
                'SELECT DISTINCT category FROM products WHERE status = ? ORDER BY category',
                ['active']
            );
            return result.map(r => r.category);
        } catch (error) {
            console.error('Error getting product categories:', error);
            return [];
        }
    }
}

// Export the class for type references
export { ProductsDatabaseService };

// Export singleton instance
export const productsDb = ProductsDatabaseService.getInstance();

// For backward compatibility with db import
export const db = productsDb;

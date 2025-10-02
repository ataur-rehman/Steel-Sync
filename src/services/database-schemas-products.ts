/**
 * PRODUCTS DATABASE SCHEMA
 * Separated schema file for products module only
 * This enables isolated development and error fixing for products functionality
 */

export const PRODUCTS_SCHEMAS = {
    // CORE PRODUCT MANAGEMENT
    PRODUCTS: `
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL CHECK (length(name) > 0),
      category TEXT DEFAULT 'general',
      unit_type TEXT DEFAULT 'piece',
      unit TEXT DEFAULT 'piece',
      rate_per_unit REAL DEFAULT 0.0 CHECK (rate_per_unit >= 0),
      min_stock_alert TEXT DEFAULT '0',
      size TEXT,
      grade TEXT,
      status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
      current_stock REAL DEFAULT 0.0,
      stock_value REAL DEFAULT 0.0,
      track_inventory INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `
}; export const PRODUCTS_INDEXES = {
    PRODUCTS: [
        'CREATE INDEX IF NOT EXISTS idx_products_name ON products(name)',
        'CREATE INDEX IF NOT EXISTS idx_products_category ON products(category)',
        'CREATE INDEX IF NOT EXISTS idx_products_status ON products(status)',
        'CREATE INDEX IF NOT EXISTS idx_products_unit_type ON products(unit_type)'
    ]
};

/**
 * Initialize products schema
 */
export async function initializeProductsSchema(db: any): Promise<void> {
    try {
        console.log('🔧 Initializing products schema...');

        // Create products table
        await db.execute(PRODUCTS_SCHEMAS.PRODUCTS);
        console.log('✅ Products table created');

        // Create indexes
        for (const indexQuery of PRODUCTS_INDEXES.PRODUCTS) {
            await db.execute(indexQuery);
        }
        console.log('✅ Products indexes created');

        console.log('✅ Products schema initialization complete');
    } catch (error) {
        console.error('❌ Failed to initialize products schema:', error);
        throw error;
    }
}

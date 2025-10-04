/**
 * BACKEND - Products Database Schema
 * Production-level database schema for products
 * 
 * This file contains:
 * - Table definitions
 * - Indexes for performance
 * - Constraints for data integrity
 * - Migration functions
 */

import type { Database } from 'better-sqlite3';

/**
 * Products Table Schema
 * Stores all product information with inventory tracking
 */
export const CREATE_PRODUCTS_TABLE = `
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    
    -- Basic Information
    name TEXT NOT NULL CHECK (length(name) > 0),
    category TEXT DEFAULT 'general',
    
    -- Unit Configuration
    unit_type TEXT DEFAULT 'piece',
    unit TEXT DEFAULT 'piece',
    rate_per_unit REAL DEFAULT 0.0 CHECK (rate_per_unit >= 0),
    
    -- Stock Management
    current_stock TEXT DEFAULT '0',
    min_stock_alert TEXT DEFAULT '0',
    track_inventory INTEGER DEFAULT 1 CHECK (track_inventory IN (0, 1)),
    
    -- Product Attributes
    size TEXT,
    grade TEXT,
    
    -- Status
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    
    -- Calculated Fields (updated by triggers)
    stock_value REAL DEFAULT 0.0,
    
    -- Timestamps
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`;

/**
 * Indexes for Performance Optimization
 */
export const CREATE_PRODUCTS_INDEXES = [
    'CREATE INDEX IF NOT EXISTS idx_products_name ON products(name)',
    'CREATE INDEX IF NOT EXISTS idx_products_category ON products(category)',
    'CREATE INDEX IF NOT EXISTS idx_products_status ON products(status)',
    'CREATE INDEX IF NOT EXISTS idx_products_unit_type ON products(unit_type)',
    'CREATE INDEX IF NOT EXISTS idx_products_created_at ON products(created_at)'
];

/**
 * Database Triggers
 * Automatically update timestamps on changes
 */
export const CREATE_PRODUCTS_TRIGGERS = [
    `CREATE TRIGGER IF NOT EXISTS update_products_timestamp 
   AFTER UPDATE ON products
   FOR EACH ROW
   BEGIN
     UPDATE products SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
   END`
];

/**
 * Initialize Products Schema
 * Creates table, indexes, and triggers
 */
export async function initializeProductsSchema(db: Database): Promise<void> {
    try {
        console.log('🔧 [Backend] Initializing products schema...');

        // Create table
        db.exec(CREATE_PRODUCTS_TABLE);
        console.log('✅ [Backend] Products table created');

        // Create indexes
        CREATE_PRODUCTS_INDEXES.forEach(indexSql => {
            db.exec(indexSql);
        });
        console.log(`✅ [Backend] ${CREATE_PRODUCTS_INDEXES.length} indexes created`);

        // Create triggers
        CREATE_PRODUCTS_TRIGGERS.forEach(triggerSql => {
            db.exec(triggerSql);
        });
        console.log(`✅ [Backend] ${CREATE_PRODUCTS_TRIGGERS.length} triggers created`);

        console.log('✅ [Backend] Products schema initialization complete');
    } catch (error) {
        console.error('❌ [Backend] Failed to initialize products schema:', error);
        throw error;
    }
}

/**
 * Seed Data for Testing
 */
export const PRODUCTS_SEED_DATA = [
    {
        name: 'Test Product 1',
        category: 'Electronics',
        unit_type: 'piece',
        rate_per_unit: 100.0,
        current_stock: '10',
        min_stock_alert: '5',
        track_inventory: 1
    },
    {
        name: 'Test Product 2',
        category: 'Food',
        unit_type: 'kg',
        rate_per_unit: 50.0,
        current_stock: '25',
        min_stock_alert: '10',
        track_inventory: 1
    }
];

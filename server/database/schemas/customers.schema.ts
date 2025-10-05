/**
 * BACKEND - Customers Database Schema
 * Production-level database schema for customers
 * 
 * This file contains:
 * - Table definitions
 * - Indexes for performance
 * - Constraints for data integrity
 * - Migration functions
 */

import type { Database } from 'better-sqlite3';

/**
 * Customers Table Schema
 * Stores all customer information with balance tracking
 */
export const CREATE_CUSTOMERS_TABLE = `
  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    
    -- Basic Information
    name TEXT NOT NULL CHECK (length(name) > 0),
    phone TEXT,
    address TEXT,
    cnic TEXT,
    
    -- Financial Information
    balance REAL NOT NULL DEFAULT 0.0,
    
    -- Status
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    
    -- Timestamps
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`;

/**
 * Indexes for Performance Optimization
 */
export const CREATE_CUSTOMERS_INDEXES = [
    'CREATE INDEX IF NOT EXISTS idx_customers_name ON customers(name)',
    'CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone)',
    'CREATE INDEX IF NOT EXISTS idx_customers_status ON customers(status)',
    'CREATE INDEX IF NOT EXISTS idx_customers_balance ON customers(balance)',
    'CREATE INDEX IF NOT EXISTS idx_customers_created_at ON customers(created_at)'
];

/**
 * Database Triggers
 * Automatically update timestamps on changes
 */
export const CREATE_CUSTOMERS_TRIGGERS = [
    `CREATE TRIGGER IF NOT EXISTS update_customers_timestamp 
   AFTER UPDATE ON customers
   FOR EACH ROW
   BEGIN
     UPDATE customers SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
   END`
];

/**
 * Initialize Customers Schema
 * Creates table, indexes, and triggers
 */
export function initializeCustomersSchema(db: Database): void {
    try {
        console.log('🔧 [Schema] Initializing customers schema...');

        // Create table
        db.exec(CREATE_CUSTOMERS_TABLE);
        console.log('✅ [Schema] Customers table created/verified');

        // Create indexes
        CREATE_CUSTOMERS_INDEXES.forEach(indexSql => {
            db.exec(indexSql);
        });
        console.log('✅ [Schema] Customers indexes created/verified');

        // Create triggers
        CREATE_CUSTOMERS_TRIGGERS.forEach(triggerSql => {
            db.exec(triggerSql);
        });
        console.log('✅ [Schema] Customers triggers created/verified');

        console.log('✅ [Schema] Customers schema initialization complete');
    } catch (error) {
        console.error('❌ [Schema] Failed to initialize customers schema:', error);
        throw error;
    }
}

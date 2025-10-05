/**
 * BACKEND - Returns Database Schema
 * Database schema for returns management
 */

import type { Database } from 'better-sqlite3';

export function createReturnsSchema(db: Database): void {
    console.log('[Backend] Creating returns schema...');

    // Create returns table
    db.exec(`
        CREATE TABLE IF NOT EXISTS returns (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_id INTEGER NOT NULL,
            customer_name TEXT NOT NULL,
            return_number TEXT NOT NULL UNIQUE,
            original_invoice_id INTEGER,
            original_invoice_number TEXT,
            total_amount REAL NOT NULL DEFAULT 0,
            notes TEXT,
            date TEXT NOT NULL,
            time TEXT,
            created_by TEXT DEFAULT 'system',
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (customer_id) REFERENCES customers(id),
            FOREIGN KEY (original_invoice_id) REFERENCES invoices(id)
        );
    `);

    // Create return_items table
    db.exec(`
        CREATE TABLE IF NOT EXISTS return_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            return_id INTEGER NOT NULL,
            original_invoice_item_id INTEGER,
            product_id INTEGER,
            product_name TEXT NOT NULL,
            quantity TEXT NOT NULL,
            unit TEXT,
            unit_type TEXT,
            unit_price REAL NOT NULL DEFAULT 0,
            total_price REAL NOT NULL DEFAULT 0,
            return_quantity REAL,
            reason TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (return_id) REFERENCES returns(id) ON DELETE CASCADE,
            FOREIGN KEY (product_id) REFERENCES products(id),
            FOREIGN KEY (original_invoice_item_id) REFERENCES invoice_items(id)
        );
    `);

    // Create indexes for better performance
    db.exec(`
        CREATE INDEX IF NOT EXISTS idx_returns_customer_id ON returns(customer_id);
        CREATE INDEX IF NOT EXISTS idx_returns_date ON returns(date);
        CREATE INDEX IF NOT EXISTS idx_returns_invoice_id ON returns(original_invoice_id);
        CREATE INDEX IF NOT EXISTS idx_return_items_return_id ON return_items(return_id);
        CREATE INDEX IF NOT EXISTS idx_return_items_product_id ON return_items(product_id);
    `);

    // Create trigger to update updated_at timestamp
    db.exec(`
        CREATE TRIGGER IF NOT EXISTS update_returns_timestamp 
        AFTER UPDATE ON returns
        BEGIN
            UPDATE returns SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
        END;
    `);

    console.log('[Backend] Returns schema created successfully');
}

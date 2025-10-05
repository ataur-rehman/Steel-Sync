/**
 * BACKEND - Invoice Database Schema
 * Defines invoice and invoice_items tables with indexes and triggers
 * 
 * Tables:
 * - invoices: Main invoice records
 * - invoice_items: Line items for each invoice
 */

import type { Database } from 'better-sqlite3';

export function createInvoiceSchema(db: Database): void {
    // ============================================
    // INVOICES TABLE
    // ============================================

    db.exec(`
        CREATE TABLE IF NOT EXISTS invoices (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            bill_number TEXT UNIQUE NOT NULL,
            customer_id INTEGER NOT NULL,
            customer_name TEXT NOT NULL,
            customer_phone TEXT,
            customer_address TEXT,
            subtotal REAL NOT NULL DEFAULT 0,
            discount REAL NOT NULL DEFAULT 0,
            discount_amount REAL NOT NULL DEFAULT 0,
            grand_total REAL NOT NULL DEFAULT 0,
            payment_amount REAL NOT NULL DEFAULT 0,
            payment_method TEXT DEFAULT 'cash',
            remaining_balance REAL NOT NULL DEFAULT 0,
            notes TEXT,
            invoice_date TEXT NOT NULL,
            status TEXT DEFAULT 'active' CHECK(status IN ('active', 'cancelled', 'deleted')),
            created_at TEXT DEFAULT (datetime('now')),
            updated_at TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE RESTRICT
        );
    `);

    // ============================================
    // INVOICE ITEMS TABLE
    // ============================================

    db.exec(`
        CREATE TABLE IF NOT EXISTS invoice_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            invoice_id INTEGER NOT NULL,
            product_id INTEGER,
            product_name TEXT NOT NULL,
            product_description TEXT,
            quantity TEXT NOT NULL,
            unit TEXT,
            unit_type TEXT,
            unit_price REAL NOT NULL,
            total_price REAL NOT NULL,
            is_misc_item INTEGER DEFAULT 0,
            is_non_stock_item INTEGER DEFAULT 0,
            misc_description TEXT,
            t_iron_pieces INTEGER,
            t_iron_length_per_piece REAL,
            t_iron_total_feet REAL,
            t_iron_unit TEXT,
            length REAL,
            pieces INTEGER,
            created_at TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
            FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
        );
    `);

    // ============================================
    // INDEXES FOR PERFORMANCE
    // ============================================

    // Invoice indexes
    db.exec(`
        CREATE INDEX IF NOT EXISTS idx_invoices_bill_number 
        ON invoices(bill_number);
        
        CREATE INDEX IF NOT EXISTS idx_invoices_customer_id 
        ON invoices(customer_id);
        
        CREATE INDEX IF NOT EXISTS idx_invoices_invoice_date 
        ON invoices(invoice_date);
        
        CREATE INDEX IF NOT EXISTS idx_invoices_status 
        ON invoices(status);
        
        CREATE INDEX IF NOT EXISTS idx_invoices_created_at 
        ON invoices(created_at DESC);
        
        CREATE INDEX IF NOT EXISTS idx_invoices_customer_date 
        ON invoices(customer_id, invoice_date);
    `);

    // Invoice items indexes
    db.exec(`
        CREATE INDEX IF NOT EXISTS idx_invoice_items_invoice_id 
        ON invoice_items(invoice_id);
        
        CREATE INDEX IF NOT EXISTS idx_invoice_items_product_id 
        ON invoice_items(product_id);
    `);

    // ============================================
    // TRIGGERS FOR AUTO-UPDATE
    // ============================================

    // Update timestamp on invoice update
    db.exec(`
        CREATE TRIGGER IF NOT EXISTS update_invoice_timestamp 
        AFTER UPDATE ON invoices
        FOR EACH ROW
        BEGIN
            UPDATE invoices 
            SET updated_at = datetime('now') 
            WHERE id = NEW.id;
        END;
    `);

    console.log('✅ [Backend] Invoice schema created successfully');
}

/**
 * Drop invoice schema (for testing/migration)
 */
export function dropInvoiceSchema(db: Database): void {
    db.exec(`DROP TRIGGER IF EXISTS update_invoice_timestamp;`);
    db.exec(`DROP INDEX IF EXISTS idx_invoice_items_product_id;`);
    db.exec(`DROP INDEX IF EXISTS idx_invoice_items_invoice_id;`);
    db.exec(`DROP INDEX IF EXISTS idx_invoices_customer_date;`);
    db.exec(`DROP INDEX IF EXISTS idx_invoices_created_at;`);
    db.exec(`DROP INDEX IF EXISTS idx_invoices_status;`);
    db.exec(`DROP INDEX IF EXISTS idx_invoices_invoice_date;`);
    db.exec(`DROP INDEX IF EXISTS idx_invoices_customer_id;`);
    db.exec(`DROP INDEX IF EXISTS idx_invoices_bill_number;`);
    db.exec(`DROP TABLE IF EXISTS invoice_items;`);
    db.exec(`DROP TABLE IF EXISTS invoices;`);

    console.log('✅ [Backend] Invoice schema dropped');
}

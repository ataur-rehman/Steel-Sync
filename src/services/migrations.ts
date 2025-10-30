import type { MigrationStep } from './safe-migration-manager';

/**
 * 🛡️ SAFE MIGRATIONS COLLECTION
 * 
 * All migrations use safe ALTER TABLE operations
 * No DROP TABLE operations that could cause data loss
 */

export const SAFE_MIGRATIONS: MigrationStep[] = [
    {
        version: '001_add_t_iron_support',
        description: 'Add T-Iron specific columns to invoice_items',
        requiresBackup: true,
        up: async (db) => {
            console.log('🔧 [MIGRATION] Adding T-Iron support columns...');

            // Create SafeMigrationManager instance for helper methods
            const { SafeMigrationManager } = await import('./safe-migration-manager');
            const migrator = new SafeMigrationManager(db);

            // Add T-Iron specific columns safely
            await migrator.safeAddColumn('invoice_items', 't_iron_pieces', 'INTEGER', 0);
            await migrator.safeAddColumn('invoice_items', 't_iron_length_per_piece', 'REAL', 0.0);
            await migrator.safeAddColumn('invoice_items', 't_iron_total_feet', 'REAL', 0.0);
            await migrator.safeAddColumn('invoice_items', 't_iron_unit', 'VARCHAR(20)', 'feet');

            console.log('✅ [MIGRATION] T-Iron columns added successfully');
        }
    },

    {
        version: '002_add_misc_item_support',
        description: 'Add miscellaneous item support columns',
        requiresBackup: true,
        up: async (db) => {
            console.log('🔧 [MIGRATION] Adding miscellaneous item support...');

            const { SafeMigrationManager } = await import('./safe-migration-manager');
            const migrator = new SafeMigrationManager(db);

            // Add miscellaneous item columns
            await migrator.safeAddColumn('invoice_items', 'is_misc_item', 'INTEGER', 0, true);
            await migrator.safeAddColumn('invoice_items', 'misc_description', 'TEXT', null);
            await migrator.safeAddColumn('invoice_items', 'is_non_stock_item', 'INTEGER', 0, true);

            console.log('✅ [MIGRATION] Miscellaneous item columns added successfully');
        }
    },

    {
        version: '003_add_extended_item_fields',
        description: 'Add extended fields for invoice items',
        requiresBackup: false,
        up: async (db) => {
            console.log('🔧 [MIGRATION] Adding extended item fields...');

            const { SafeMigrationManager } = await import('./safe-migration-manager');
            const migrator = new SafeMigrationManager(db);

            // Add extended fields
            await migrator.safeAddColumn('invoice_items', 'length', 'REAL', null);
            await migrator.safeAddColumn('invoice_items', 'pieces', 'INTEGER', null);
            await migrator.safeAddColumn('invoice_items', 'cost_price', 'REAL', 0.0);
            await migrator.safeAddColumn('invoice_items', 'profit_margin', 'REAL', 0.0);

            console.log('✅ [MIGRATION] Extended item fields added successfully');
        }
    },

    {
        version: '004_add_discount_tax_fields',
        description: 'Add discount and tax fields to invoice items',
        requiresBackup: false,
        up: async (db) => {
            console.log('🔧 [MIGRATION] Adding discount and tax fields...');

            const { SafeMigrationManager } = await import('./safe-migration-manager');
            const migrator = new SafeMigrationManager(db);

            // Add discount and tax fields
            await migrator.safeAddColumn('invoice_items', 'discount_type', 'VARCHAR(20)', 'percentage');
            await migrator.safeAddColumn('invoice_items', 'discount_rate', 'REAL', 0.0);
            await migrator.safeAddColumn('invoice_items', 'discount_amount', 'REAL', 0.0);
            await migrator.safeAddColumn('invoice_items', 'tax_rate', 'REAL', 0.0);
            await migrator.safeAddColumn('invoice_items', 'tax_amount', 'REAL', 0.0);

            console.log('✅ [MIGRATION] Discount and tax fields added successfully');
        }
    },

    {
        version: '005_add_pricing_fields',
        description: 'Add comprehensive pricing fields to invoice items',
        requiresBackup: false,
        up: async (db) => {
            console.log('🔧 [MIGRATION] Adding comprehensive pricing fields...');

            const { SafeMigrationManager } = await import('./safe-migration-manager');
            const migrator = new SafeMigrationManager(db);

            // Add pricing fields with safe defaults
            await migrator.safeAddColumn('invoice_items', 'rate', 'REAL', null);
            await migrator.safeAddColumn('invoice_items', 'selling_price', 'REAL', null);
            await migrator.safeAddColumn('invoice_items', 'line_total', 'REAL', null);
            await migrator.safeAddColumn('invoice_items', 'amount', 'REAL', null);

            console.log('✅ [MIGRATION] Comprehensive pricing fields added successfully');
        }
    },

    {
        version: '006_add_timestamps',
        description: 'Add created_at and updated_at timestamps to invoice_items',
        requiresBackup: false,
        up: async (db) => {
            console.log('🔧 [MIGRATION] Adding timestamp fields...');

            const { SafeMigrationManager } = await import('./safe-migration-manager');
            const migrator = new SafeMigrationManager(db);

            // Add timestamp fields
            await migrator.safeAddColumn('invoice_items', 'created_at', 'DATETIME', 'CURRENT_TIMESTAMP');
            await migrator.safeAddColumn('invoice_items', 'updated_at', 'DATETIME', 'CURRENT_TIMESTAMP');

            console.log('✅ [MIGRATION] Timestamp fields added successfully');
        }
    },

    {
        version: '007_ensure_customer_ledger_entries',
        description: 'Create customer_ledger_entries table if missing',
        requiresBackup: true,
        up: async (db) => {
            console.log('🔧 [MIGRATION] Ensuring customer_ledger_entries table exists...');

            const { SafeMigrationManager } = await import('./safe-migration-manager');
            const migrator = new SafeMigrationManager(db);

            const customerLedgerSchema = `
        CREATE TABLE IF NOT EXISTS customer_ledger_entries (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          customer_id INTEGER NOT NULL,
          customer_name VARCHAR(255) NOT NULL,
          entry_type VARCHAR(20) NOT NULL, -- 'debit' or 'credit'
          transaction_type VARCHAR(50) NOT NULL, -- 'invoice', 'payment', 'adjustment', etc.
          amount REAL NOT NULL,
          description TEXT,
          reference_id INTEGER, -- ID of related record (invoice_id, payment_id, etc.)
          reference_number VARCHAR(100), -- Human-readable reference (bill_number, etc.)
          date DATE NOT NULL,
          time TIME NOT NULL,
          created_by VARCHAR(100) DEFAULT 'system',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          INDEX idx_customer_ledger_customer_id (customer_id),
          INDEX idx_customer_ledger_date (date),
          INDEX idx_customer_ledger_type (transaction_type)
        )
      `;

            await migrator.safeCreateTable('customer_ledger_entries', customerLedgerSchema);

            console.log('✅ [MIGRATION] customer_ledger_entries table ensured');
        }
    },

    {
        version: '008_ensure_stock_movements',
        description: 'Create stock_movements table if missing',
        requiresBackup: false,
        up: async (db) => {
            console.log('🔧 [MIGRATION] Ensuring stock_movements table exists...');

            const { SafeMigrationManager } = await import('./safe-migration-manager');
            const migrator = new SafeMigrationManager(db);

            const stockMovementsSchema = `
        CREATE TABLE IF NOT EXISTS stock_movements (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          product_id INTEGER NOT NULL,
          product_name VARCHAR(255) NOT NULL,
          movement_type VARCHAR(10) NOT NULL, -- 'in' or 'out'
          quantity REAL NOT NULL,
          previous_stock REAL,
          new_stock REAL,
          reason VARCHAR(255),
          reference_type VARCHAR(50), -- 'invoice', 'adjustment', 'purchase', etc.
          reference_id INTEGER,
          reference_number VARCHAR(100),
          customer_id INTEGER,
          customer_name VARCHAR(255),
          notes TEXT,
          date DATE NOT NULL,
          time TIME NOT NULL,
          created_by VARCHAR(100) DEFAULT 'system',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          INDEX idx_stock_movements_product_id (product_id),
          INDEX idx_stock_movements_date (date),
          INDEX idx_stock_movements_reference (reference_type, reference_id)
        )
      `;

            await migrator.safeCreateTable('stock_movements', stockMovementsSchema);

            console.log('✅ [MIGRATION] stock_movements table ensured');
        }
    },

    {
        version: '009_ensure_payments',
        description: 'Create payments table if missing',
        requiresBackup: false,
        up: async (db) => {
            console.log('🔧 [MIGRATION] Ensuring payments table exists...');

            const { SafeMigrationManager } = await import('./safe-migration-manager');
            const migrator = new SafeMigrationManager(db);

            const paymentsSchema = `
        CREATE TABLE IF NOT EXISTS payments (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          invoice_id INTEGER NOT NULL,
          customer_id INTEGER NOT NULL,
          customer_name VARCHAR(255) NOT NULL,
          amount REAL NOT NULL,
          payment_method VARCHAR(50) DEFAULT 'cash',
          payment_reference VARCHAR(100),
          notes TEXT,
          date DATE NOT NULL,
          time TIME NOT NULL,
          created_by VARCHAR(100) DEFAULT 'system',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          INDEX idx_payments_invoice_id (invoice_id),
          INDEX idx_payments_customer_id (customer_id),
          INDEX idx_payments_date (date)
        )
      `;

            await migrator.safeCreateTable('payments', paymentsSchema);

            console.log('✅ [MIGRATION] payments table ensured');
        }
    }
];

/**
 * Get all migrations for automatic execution
 */
export function getAllMigrations(): MigrationStep[] {
    return SAFE_MIGRATIONS;
}
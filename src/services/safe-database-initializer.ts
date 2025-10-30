// import { SafeMigrationManager } from './safe-migration-manager';
// import { getAllMigrations } from './migrations';

// /**
//  * 🛡️ SAFE DATABASE INITIALIZATION
//  * 
//  * This replaces the dangerous schema operations with safe migrations
//  * Automatically runs on database initialization
//  */

// export class SafeDatabaseInitializer {
//     private dbConnection: any;
//     private migrationManager: SafeMigrationManager;

//     constructor(dbConnection: any) {
//         this.dbConnection = dbConnection;
//         this.migrationManager = new SafeMigrationManager(dbConnection);
//     }

//     /**
//      * Initialize database with safe migrations
//      */
//     async initialize(): Promise<void> {
//         try {
//             console.log('🚀 [SAFE-INIT] Starting safe database initialization...');

//             // First, ensure basic tables exist (if completely new database)
//             await this.ensureBasicTables();

//             // Run all safe migrations
//             const migrations = getAllMigrations();
//             await this.migrationManager.runMigrations(migrations);

//             // Verify database integrity
//             await this.verifyDatabaseIntegrity();

//             console.log('✅ [SAFE-INIT] Database initialization completed successfully');

//         } catch (error) {
//             console.error('❌ [SAFE-INIT] Database initialization failed:', error);
//             throw error;
//         }
//     }

//     /**
//      * Ensure basic tables exist for completely new databases
//      */
//     private async ensureBasicTables(): Promise<void> {
//         console.log('🔧 [SAFE-INIT] Ensuring basic tables exist...');

//         // Create basic invoice_items table if it doesn't exist
//         await this.dbConnection.execute(`
//       CREATE TABLE IF NOT EXISTS invoice_items (
//         id INTEGER PRIMARY KEY AUTOINCREMENT,
//         invoice_id INTEGER NOT NULL,
//         product_id INTEGER,
//         product_name VARCHAR(255) NOT NULL,
//         quantity REAL NOT NULL,
//         unit VARCHAR(50) DEFAULT 'piece',
//         unit_price REAL NOT NULL,
//         total_price REAL NOT NULL,
//         created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
//         updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
//       )
//     `);

//         // Create basic invoices table if it doesn't exist
//         await this.dbConnection.execute(`
//       CREATE TABLE IF NOT EXISTS invoices (
//         id INTEGER PRIMARY KEY AUTOINCREMENT,
//         customer_id INTEGER NOT NULL,
//         customer_name VARCHAR(255) NOT NULL,
//         bill_number VARCHAR(100) UNIQUE NOT NULL,
//         grand_total REAL NOT NULL,
//         amount_paid REAL DEFAULT 0,
//         remaining_balance REAL NOT NULL,
//         status VARCHAR(20) DEFAULT 'pending',
//         date DATE NOT NULL,
//         time TIME NOT NULL,
//         created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
//         updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
//       )
//     `);

//         // Create basic customers table if it doesn't exist
//         await this.dbConnection.execute(`
//       CREATE TABLE IF NOT EXISTS customers (
//         id INTEGER PRIMARY KEY AUTOINCREMENT,
//         name VARCHAR(255) NOT NULL,
//         phone VARCHAR(20),
//         address TEXT,
//         balance REAL DEFAULT 0,
//         created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
//         updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
//       )
//     `);

//         // Create basic products table if it doesn't exist
//         await this.dbConnection.execute(`
//       CREATE TABLE IF NOT EXISTS products (
//         id INTEGER PRIMARY KEY AUTOINCREMENT,
//         name VARCHAR(255) NOT NULL,
//         category VARCHAR(100),
//         unit_type VARCHAR(50) DEFAULT 'piece',
//         selling_price REAL,
//         cost_price REAL,
//         current_stock VARCHAR(100) DEFAULT '0',
//         track_inventory INTEGER DEFAULT 1,
//         is_active INTEGER DEFAULT 1,
//         created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
//         updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
//       )
//     `);

//         console.log('✅ [SAFE-INIT] Basic tables ensured');
//     }

//     /**
//      * Verify database integrity after initialization
//      */
//     private async verifyDatabaseIntegrity(): Promise<void> {
//         console.log('🔍 [SAFE-INIT] Verifying database integrity...');

//         try {
//             // Check critical tables exist
//             const tables = await this.dbConnection.select(`
//         SELECT name FROM sqlite_master WHERE type='table' 
//         AND name IN ('invoices', 'invoice_items', 'customers', 'products')
//       `);

//             const expectedTables = ['invoices', 'invoice_items', 'customers', 'products'];
//             const existingTables = tables.map((t: any) => t.name);
//             const missingTables = expectedTables.filter(table => !existingTables.includes(table));

//             if (missingTables.length > 0) {
//                 throw new Error(`Critical tables missing: ${missingTables.join(', ')}`);
//             }

//             // Check invoice_items has required columns
//             const invoiceItemsColumns = await this.dbConnection.select(`PRAGMA table_info(invoice_items)`);
//             const columnNames = invoiceItemsColumns.map((col: any) => col.name);

//             const requiredColumns = ['id', 'invoice_id', 'product_name', 'quantity', 'unit_price', 'total_price'];
//             const missingColumns = requiredColumns.filter(col => !columnNames.includes(col));

//             if (missingColumns.length > 0) {
//                 throw new Error(`Required columns missing from invoice_items: ${missingColumns.join(', ')}`);
//             }

//             // Test basic database operations
//             await this.dbConnection.select('SELECT COUNT(*) as count FROM invoices LIMIT 1');
//             await this.dbConnection.select('SELECT COUNT(*) as count FROM invoice_items LIMIT 1');

//             console.log('✅ [SAFE-INIT] Database integrity verified');

//         } catch (error) {
//             console.error('❌ [SAFE-INIT] Database integrity check failed:', error);
//             throw error;
//         }
//     }

//     /**
//      * Get migration status for monitoring
//      */
//     async getMigrationStatus(): Promise<any[]> {
//         return this.migrationManager.getMigrationStatus();
//     }

//     /**
//      * Check if database is properly initialized
//      */
//     async isInitialized(): Promise<boolean> {
//         try {
//             // Check if migration table exists and has entries
//             const migrations = await this.migrationManager.getMigrationStatus();
//             return migrations.length > 0;
//         } catch (error) {
//             return false;
//         }
//     }
// }
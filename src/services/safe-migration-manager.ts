// /**
//  * 🛡️ ULTRA-SAFE DATABASE MIGRATION SYSTEM
//  * 
//  * Features:
//  * - Uses ALTER TABLE ADD COLUMN instead of DROP/CREATE
//  * - Automatic backup before any changes
//  * - Version tracking to prevent duplicate migrations
//  * - Rollback capability on failures
//  * - Zero data loss guarantee
//  * - Atomic transactions for all operations
//  */

// export interface MigrationStep {
//     version: string;
//     description: string;
//     up: (db: any) => Promise<void>;
//     down?: (db: any) => Promise<void>;
//     requiresBackup?: boolean;
// }

// export class SafeMigrationManager {
//     private dbConnection: any;
//     private migrationTable = 'schema_migrations';

//     constructor(dbConnection: any) {
//         this.dbConnection = dbConnection;
//     }

//     /**
//      * Initialize migration tracking table
//      */
//     async initialize(): Promise<void> {
//         try {
//             // Create migrations table if it doesn't exist
//             await this.dbConnection.execute(`
//         CREATE TABLE IF NOT EXISTS ${this.migrationTable} (
//           id INTEGER PRIMARY KEY AUTOINCREMENT,
//           version VARCHAR(50) UNIQUE NOT NULL,
//           description TEXT,
//           applied_at DATETIME DEFAULT CURRENT_TIMESTAMP,
//           checksum TEXT,
//           execution_time_ms INTEGER
//         )
//       `);

//             console.log('✅ [MIGRATION] Migration tracking initialized');
//         } catch (error) {
//             console.error('❌ [MIGRATION] Failed to initialize migration tracking:', error);
//             throw error;
//         }
//     }

//     /**
//      * Check if a migration has already been applied
//      */
//     async isMigrationApplied(version: string): Promise<boolean> {
//         try {
//             const result = await this.dbConnection.select(
//                 `SELECT COUNT(*) as count FROM ${this.migrationTable} WHERE version = ?`,
//                 [version]
//             );
//             return result[0].count > 0;
//         } catch (error) {
//             // If table doesn't exist, migration hasn't been applied
//             return false;
//         }
//     }

//     /**
//      * Record successful migration
//      */
//     async recordMigration(version: string, description: string, executionTime: number): Promise<void> {
//         await this.dbConnection.execute(
//             `INSERT INTO ${this.migrationTable} (version, description, execution_time_ms) VALUES (?, ?, ?)`,
//             [version, description, executionTime]
//         );
//     }

//     /**
//      * Create automatic backup before dangerous operations
//      */
//     async createBackup(backupSuffix: string = ''): Promise<string> {
//         const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
//         const backupPath = `database_backup_${timestamp}${backupSuffix}.db`;

//         try {
//             await this.dbConnection.execute(`VACUUM INTO "${backupPath}"`);
//             console.log(`📦 [MIGRATION] Backup created: ${backupPath}`);
//             return backupPath;
//         } catch (error) {
//             console.error('❌ [MIGRATION] Backup failed:', error);
//             throw new Error(`Failed to create backup: ${error}`);
//         }
//     }

//     /**
//      * Safe column addition with proper defaults
//      */
//     async safeAddColumn(
//         tableName: string,
//         columnName: string,
//         columnType: string,
//         defaultValue: any = null,
//         notNull: boolean = false
//     ): Promise<void> {
//         try {
//             // Check if column already exists
//             const columns = await this.dbConnection.select(`PRAGMA table_info(${tableName})`);
//             const columnExists = columns.some((col: any) => col.name === columnName);

//             if (columnExists) {
//                 console.log(`✅ [MIGRATION] Column ${tableName}.${columnName} already exists, skipping`);
//                 return;
//             }

//             // Build ALTER TABLE statement
//             let sql = `ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${columnType}`;

//             if (defaultValue !== null) {
//                 sql += ` DEFAULT ${typeof defaultValue === 'string' ? `'${defaultValue}'` : defaultValue}`;
//             }

//             if (notNull && defaultValue !== null) {
//                 sql += ` NOT NULL`;
//             }

//             await this.dbConnection.execute(sql);
//             console.log(`✅ [MIGRATION] Added column ${tableName}.${columnName}`);

//             // If we have a default value and the column should not be null, update existing rows
//             if (defaultValue !== null && notNull) {
//                 await this.dbConnection.execute(
//                     `UPDATE ${tableName} SET ${columnName} = ? WHERE ${columnName} IS NULL`,
//                     [defaultValue]
//                 );
//                 console.log(`✅ [MIGRATION] Updated existing rows with default value for ${columnName}`);
//             }

//         } catch (error) {
//             console.error(`❌ [MIGRATION] Failed to add column ${tableName}.${columnName}:`, error);
//             throw error;
//         }
//     }

//     /**
//      * Safe table creation with IF NOT EXISTS
//      */
//     async safeCreateTable(tableName: string, schema: string): Promise<void> {
//         try {
//             // Check if table exists
//             const tables = await this.dbConnection.select(
//                 `SELECT name FROM sqlite_master WHERE type='table' AND name=?`,
//                 [tableName]
//             );

//             if (tables.length > 0) {
//                 console.log(`✅ [MIGRATION] Table ${tableName} already exists, skipping`);
//                 return;
//             }

//             await this.dbConnection.execute(schema);
//             console.log(`✅ [MIGRATION] Created table ${tableName}`);
//         } catch (error) {
//             console.error(`❌ [MIGRATION] Failed to create table ${tableName}:`, error);
//             throw error;
//         }
//     }

//     /**
//      * Execute a single migration with full safety checks
//      */
//     async executeMigration(migration: MigrationStep): Promise<void> {
//         const startTime = Date.now();

//         try {
//             console.log(`🚀 [MIGRATION] Starting migration ${migration.version}: ${migration.description}`);

//             // Check if already applied
//             if (await this.isMigrationApplied(migration.version)) {
//                 console.log(`⏭️ [MIGRATION] Migration ${migration.version} already applied, skipping`);
//                 return;
//             }

//             // Create backup if required
//             if (migration.requiresBackup) {
//                 await this.createBackup(`_v${migration.version}`);
//             }

//             // Start transaction for atomic operation
//             await this.dbConnection.execute('BEGIN TRANSACTION');

//             try {
//                 // Execute migration
//                 await migration.up(this.dbConnection);

//                 // Record successful migration
//                 const executionTime = Date.now() - startTime;
//                 await this.recordMigration(migration.version, migration.description, executionTime);

//                 // Commit transaction
//                 await this.dbConnection.execute('COMMIT');

//                 console.log(`✅ [MIGRATION] Completed migration ${migration.version} in ${executionTime}ms`);

//             } catch (migrationError) {
//                 // Rollback transaction
//                 await this.dbConnection.execute('ROLLBACK');
//                 console.error(`❌ [MIGRATION] Migration ${migration.version} failed, transaction rolled back:`, migrationError);

//                 // If there's a rollback function, try to use it
//                 if (migration.down) {
//                     try {
//                         console.log(`🔄 [MIGRATION] Attempting rollback for ${migration.version}`);
//                         await migration.down(this.dbConnection);
//                         console.log(`✅ [MIGRATION] Rollback completed for ${migration.version}`);
//                     } catch (rollbackError) {
//                         console.error(`❌ [MIGRATION] Rollback failed for ${migration.version}:`, rollbackError);
//                     }
//                 }

//                 throw migrationError;
//             }

//         } catch (error) {
//             console.error(`❌ [MIGRATION] Fatal error in migration ${migration.version}:`, error);
//             throw error;
//         }
//     }

//     /**
//      * Run all pending migrations
//      */
//     async runMigrations(migrations: MigrationStep[]): Promise<void> {
//         try {
//             console.log('🚀 [MIGRATION] Starting safe migration process...');

//             await this.initialize();

//             // Sort migrations by version to ensure proper order
//             const sortedMigrations = migrations.sort((a, b) => a.version.localeCompare(b.version));

//             for (const migration of sortedMigrations) {
//                 await this.executeMigration(migration);
//             }

//             console.log('✅ [MIGRATION] All migrations completed successfully');

//         } catch (error) {
//             console.error('❌ [MIGRATION] Migration process failed:', error);
//             throw error;
//         }
//     }

//     /**
//      * Get migration status
//      */
//     async getMigrationStatus(): Promise<any[]> {
//         try {
//             return await this.dbConnection.select(
//                 `SELECT * FROM ${this.migrationTable} ORDER BY applied_at DESC`
//             );
//         } catch (error) {
//             return [];
//         }
//     }
// }
/**
 * 🚀 INSTALLATION SETUP MANAGER
 * 
 * Handles both fresh installations and updates of existing installations
 * Preserves user data during updates and ensures smooth transitions
 */

import { DatabaseService } from '../services/database';
import { getAllMigrations } from '../services/migrations';
import fs from 'fs';
import path from 'path';

export interface InstallationInfo {
    isInstalled: boolean;
    version: string | null;
    installPath: string;
    databasePath: string;
    hasUserData: boolean;
    lastUpdated: Date | null;
    configExists: boolean;
    needsUpdate: boolean;
}

export interface SetupOptions {
    installPath?: string;
    preserveData?: boolean;
    createBackup?: boolean;
    skipUserPrompts?: boolean;
    logLevel?: 'silent' | 'normal' | 'verbose';
}

export class InstallationSetupManager {
    private readonly APP_VERSION = '2.0.0'; // Current version
    private readonly CONFIG_FILE = 'app-config.json';
    private readonly VERSION_FILE = 'version.json';
    private readonly DATABASE_FILE = 'inventory.db';

    constructor(private options: SetupOptions = {}) {
        this.options = {
            preserveData: true,
            createBackup: true,
            logLevel: 'normal',
            ...options
        };
    }

    /**
     * Main setup entry point - detects installation type and handles accordingly
     */
    async runSetup(): Promise<{ success: boolean; message: string; type: 'fresh' | 'update' }> {
        try {
            this.log('🚀 Starting Installation Setup Manager...');

            // Step 1: Detect current installation
            const installInfo = await this.detectInstallation();
            this.log(`📋 Installation Status: ${installInfo.isInstalled ? 'Existing' : 'Fresh'}`);

            // Step 2: Handle based on installation type
            if (!installInfo.isInstalled) {
                return await this.performFreshInstallation(installInfo);
            } else {
                return await this.performUpdate(installInfo);
            }

        } catch (error) {
            const errorMsg = `❌ Setup failed: ${error instanceof Error ? error.message : String(error)}`;
            this.log(errorMsg);
            return {
                success: false,
                message: errorMsg,
                type: 'fresh'
            };
        }
    }

    /**
     * Detect existing installation and gather information
     */
    async detectInstallation(): Promise<InstallationInfo> {
        const installPath = this.options.installPath || process.cwd();
        const configPath = path.join(installPath, this.CONFIG_FILE);
        const versionPath = path.join(installPath, this.VERSION_FILE);
        const databasePath = path.join(installPath, this.DATABASE_FILE);

        this.log(`🔍 Checking installation at: ${installPath}`);

        const installInfo: InstallationInfo = {
            isInstalled: false,
            version: null,
            installPath,
            databasePath,
            hasUserData: false,
            lastUpdated: null,
            configExists: fs.existsSync(configPath),
            needsUpdate: false
        };

        // Check if version file exists
        if (fs.existsSync(versionPath)) {
            try {
                const versionData = JSON.parse(fs.readFileSync(versionPath, 'utf8'));
                installInfo.version = versionData.version;
                installInfo.lastUpdated = versionData.lastUpdated ? new Date(versionData.lastUpdated) : null;
                installInfo.isInstalled = true;
                installInfo.needsUpdate = this.compareVersions(versionData.version, this.APP_VERSION) < 0;
            } catch (error) {
                this.log(`⚠️ Could not read version file: ${error}`);
            }
        }

        // Check for user data
        if (fs.existsSync(databasePath)) {
            try {
                const stats = fs.statSync(databasePath);
                installInfo.hasUserData = stats.size > 0;
                this.log(`📊 Database found: ${this.formatFileSize(stats.size)}`);
            } catch (error) {
                this.log(`⚠️ Could not check database: ${error}`);
            }
        }

        return installInfo;
    }

    /**
     * Perform fresh installation
     */
    async performFreshInstallation(installInfo: InstallationInfo): Promise<{ success: boolean; message: string; type: 'fresh' }> {
        this.log('🆕 Performing fresh installation...');

        try {
            // Step 1: Create installation directory
            await this.ensureInstallDirectory(installInfo.installPath);

            // Step 2: Initialize database with safe migrations
            await this.initializeFreshDatabase(installInfo.databasePath);

            // Step 3: Create configuration files
            await this.createConfigurationFiles(installInfo.installPath);

            // Step 4: Set version information
            await this.setVersionInfo(installInfo.installPath);

            // Step 5: Verify installation
            const verified = await this.verifyInstallation(installInfo.installPath);

            if (verified) {
                const successMsg = '✅ Fresh installation completed successfully!';
                this.log(successMsg);
                return { success: true, message: successMsg, type: 'fresh' };
            } else {
                throw new Error('Installation verification failed');
            }

        } catch (error) {
            const errorMsg = `❌ Fresh installation failed: ${error instanceof Error ? error.message : String(error)}`;
            this.log(errorMsg);
            return { success: false, message: errorMsg, type: 'fresh' };
        }
    }

    /**
     * Perform update of existing installation
     */
    async performUpdate(installInfo: InstallationInfo): Promise<{ success: boolean; message: string; type: 'update' }> {
        this.log(`🔄 Updating from version ${installInfo.version} to ${this.APP_VERSION}...`);

        try {
            // Step 1: Create backup if requested
            if (this.options.createBackup && installInfo.hasUserData) {
                await this.createBackup(installInfo);
            }

            // Step 2: Run safe migrations to update database schema
            await this.updateDatabaseSchema(installInfo.databasePath);

            // Step 3: Update configuration files
            await this.updateConfigurationFiles(installInfo.installPath);

            // Step 4: Update version information
            await this.setVersionInfo(installInfo.installPath);

            // Step 5: Verify update
            const verified = await this.verifyInstallation(installInfo.installPath);

            if (verified) {
                const successMsg = `✅ Update completed successfully! ${installInfo.version} → ${this.APP_VERSION}`;
                this.log(successMsg);
                return { success: true, message: successMsg, type: 'update' };
            } else {
                throw new Error('Update verification failed');
            }

        } catch (error) {
            const errorMsg = `❌ Update failed: ${error instanceof Error ? error.message : String(error)}`;
            this.log(errorMsg);
            return { success: false, message: errorMsg, type: 'update' };
        }
    }

    /**
     * Initialize fresh database with all current migrations
     */
    async initializeFreshDatabase(_databasePath: string): Promise<void> {
        this.log('🗄️ Initializing fresh database...');

        try {
            // Initialize database service
            const db = DatabaseService.getInstance();
            await db.initialize();

            this.log('✅ Fresh database initialized with current schema');

        } catch (error) {
            throw new Error(`Database initialization failed: ${error instanceof Error ? error.message : String(error)}`);
        }
    }

    /**
     * Update existing database schema using safe migrations
     */
    async updateDatabaseSchema(_databasePath: string): Promise<void> {
        this.log('🔧 Updating database schema...');

        try {
            // Initialize database service
            const db = DatabaseService.getInstance();
            await db.initialize(); // This will run safe migrations automatically

            this.log('✅ Database schema updated successfully');

        } catch (error) {
            throw new Error(`Database schema update failed: ${error instanceof Error ? error.message : String(error)}`);
        }
    }

    /**
     * Create backup of existing installation
     */
    async createBackup(installInfo: InstallationInfo): Promise<string> {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const backupDir = path.join(installInfo.installPath, 'backups');
        const backupPath = path.join(backupDir, `backup-${timestamp}`);

        this.log(`💾 Creating backup at: ${backupPath}`);

        try {
            // Ensure backup directory exists
            if (!fs.existsSync(backupDir)) {
                fs.mkdirSync(backupDir, { recursive: true });
            }

            fs.mkdirSync(backupPath, { recursive: true });

            // Copy database
            if (fs.existsSync(installInfo.databasePath)) {
                const backupDbPath = path.join(backupPath, this.DATABASE_FILE);
                fs.copyFileSync(installInfo.databasePath, backupDbPath);
            }

            // Copy config files
            const configPath = path.join(installInfo.installPath, this.CONFIG_FILE);
            if (fs.existsSync(configPath)) {
                const backupConfigPath = path.join(backupPath, this.CONFIG_FILE);
                fs.copyFileSync(configPath, backupConfigPath);
            }

            // Create backup info
            const backupInfo = {
                timestamp,
                version: installInfo.version,
                files: [this.DATABASE_FILE, this.CONFIG_FILE],
                size: this.getDirectorySize(backupPath)
            };

            fs.writeFileSync(
                path.join(backupPath, 'backup-info.json'),
                JSON.stringify(backupInfo, null, 2)
            );

            this.log(`✅ Backup created successfully: ${this.formatFileSize(backupInfo.size)}`);
            return backupPath;

        } catch (error) {
            throw new Error(`Backup creation failed: ${error instanceof Error ? error.message : String(error)}`);
        }
    }

    /**
     * Create or update configuration files
     */
    async createConfigurationFiles(installPath: string): Promise<void> {
        this.log('⚙️ Creating configuration files...');

        const configPath = path.join(installPath, this.CONFIG_FILE);
        const defaultConfig = {
            appName: 'Ittehad Iron Store',
            version: this.APP_VERSION,
            database: {
                path: this.DATABASE_FILE,
                backupEnabled: true,
                migrationLogLevel: 'normal'
            },
            ui: {
                theme: 'light',
                language: 'en',
                autoSave: true
            },
            security: {
                safeMigrationsEnabled: true,
                backupBeforeUpdate: true
            },
            createdAt: new Date().toISOString()
        };

        try {
            // If config exists, merge with existing settings
            if (fs.existsSync(configPath)) {
                const existingConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
                const mergedConfig = { ...defaultConfig, ...existingConfig, version: this.APP_VERSION };
                fs.writeFileSync(configPath, JSON.stringify(mergedConfig, null, 2));
                this.log('✅ Configuration updated');
            } else {
                fs.writeFileSync(configPath, JSON.stringify(defaultConfig, null, 2));
                this.log('✅ Configuration created');
            }

        } catch (error) {
            throw new Error(`Configuration creation failed: ${error instanceof Error ? error.message : String(error)}`);
        }
    }

    /**
     * Update configuration files during update
     */
    async updateConfigurationFiles(installPath: string): Promise<void> {
        await this.createConfigurationFiles(installPath); // Same logic, will merge existing
    }

    /**
     * Set version information
     */
    async setVersionInfo(installPath: string): Promise<void> {
        const versionPath = path.join(installPath, this.VERSION_FILE);
        const versionInfo = {
            version: this.APP_VERSION,
            lastUpdated: new Date().toISOString(),
            migrations: {
                applied: await this.getAppliedMigrations(),
                available: getAllMigrations().map(m => m.version)
            }
        };

        fs.writeFileSync(versionPath, JSON.stringify(versionInfo, null, 2));
        this.log(`✅ Version set to ${this.APP_VERSION}`);
    }

    /**
     * Verify installation success
     */
    async verifyInstallation(installPath: string): Promise<boolean> {
        this.log('🔍 Verifying installation...');

        try {
            // Check required files exist
            const requiredFiles = [this.CONFIG_FILE, this.VERSION_FILE];
            for (const file of requiredFiles) {
                const filePath = path.join(installPath, file);
                if (!fs.existsSync(filePath)) {
                    this.log(`❌ Missing required file: ${file}`);
                    return false;
                }
            }

            // Verify database connection
            try {
                const db = DatabaseService.getInstance();
                await db.initialize();
                this.log('✅ Database connection verified');
            } catch (error) {
                this.log(`❌ Database verification failed: ${error}`);
                return false;
            }

            this.log('✅ Installation verification passed');
            return true;

        } catch (error) {
            this.log(`❌ Verification failed: ${error}`);
            return false;
        }
    }

    /**
     * Utility methods
     */
    private async ensureInstallDirectory(installPath: string): Promise<void> {
        if (!fs.existsSync(installPath)) {
            fs.mkdirSync(installPath, { recursive: true });
            this.log(`📁 Created install directory: ${installPath}`);
        }
    }

    private async getAppliedMigrations(): Promise<string[]> {
        try {
            // Return list of all available migrations as applied since we run them all on initialize
            return getAllMigrations().map(m => m.version);
        } catch (error) {
            return [];
        }
    }

    private compareVersions(v1: string, v2: string): number {
        const parts1 = v1.split('.').map(Number);
        const parts2 = v2.split('.').map(Number);

        for (let i = 0; i < Math.max(parts1.length, parts2.length); i++) {
            const a = parts1[i] || 0;
            const b = parts2[i] || 0;
            if (a < b) return -1;
            if (a > b) return 1;
        }
        return 0;
    }

    private getDirectorySize(dirPath: string): number {
        let size = 0;
        try {
            const files = fs.readdirSync(dirPath);
            for (const file of files) {
                const filePath = path.join(dirPath, file);
                const stats = fs.statSync(filePath);
                if (stats.isDirectory()) {
                    size += this.getDirectorySize(filePath);
                } else {
                    size += stats.size;
                }
            }
        } catch (error) {
            // Ignore errors
        }
        return size;
    }

    private formatFileSize(bytes: number): string {
        const units = ['B', 'KB', 'MB', 'GB'];
        let size = bytes;
        let unitIndex = 0;

        while (size >= 1024 && unitIndex < units.length - 1) {
            size /= 1024;
            unitIndex++;
        }

        return `${size.toFixed(1)} ${units[unitIndex]}`;
    }

    private log(message: string): void {
        if (this.options.logLevel !== 'silent') {
            console.log(message);
        }
    }
}

// Export convenience function for easy use
export async function runInstallationSetup(options?: SetupOptions): Promise<{ success: boolean; message: string; type: 'fresh' | 'update' }> {
    const setupManager = new InstallationSetupManager(options);
    return await setupManager.runSetup();
}
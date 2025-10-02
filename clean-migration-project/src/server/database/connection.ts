import sqlite3 from 'sqlite3';
import { readFileSync } from 'fs';
import { join } from 'path';

export interface DatabaseConfig {
    filename: string;
    mode?: number;
}

export class DatabaseConnection {
    private db: sqlite3.Database;
    private isConnected: boolean = false;

    constructor(config: DatabaseConfig) {
        this.db = new sqlite3.Database(config.filename, config.mode);
    }

    async connect(): Promise<void> {
        return new Promise((resolve, reject) => {
            this.db.serialize(() => {
                this.isConnected = true;
                resolve();
            });
            this.db.on('error', reject);
        });
    }

    async close(): Promise<void> {
        return new Promise((resolve, reject) => {
            this.db.close((err) => {
                if (err) {
                    reject(err);
                } else {
                    this.isConnected = false;
                    resolve();
                }
            });
        });
    }

    async run(sql: string, params: any[] = []): Promise<{ lastID: number; changes: number }> {
        return new Promise((resolve, reject) => {
            this.db.run(sql, params, function (err) {
                if (err) {
                    reject(err);
                } else {
                    resolve({ lastID: this.lastID, changes: this.changes });
                }
            });
        });
    }

    async get<T = any>(sql: string, params: any[] = []): Promise<T | undefined> {
        return new Promise((resolve, reject) => {
            this.db.get(sql, params, (err, row) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(row as T);
                }
            });
        });
    }

    async all<T = any>(sql: string, params: any[] = []): Promise<T[]> {
        return new Promise((resolve, reject) => {
            this.db.all(sql, params, (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows as T[]);
                }
            });
        });
    }

    async exec(sql: string): Promise<void> {
        return new Promise((resolve, reject) => {
            this.db.exec(sql, (err) => {
                if (err) {
                    reject(err);
                } else {
                    resolve();
                }
            });
        });
    }

    isActive(): boolean {
        return this.isConnected;
    }
}

export class DatabaseService {
    private static instance: DatabaseService;
    private connection: DatabaseConnection;

    private constructor() {
        const dbPath = process.env.NODE_ENV === 'production'
            ? join(process.cwd(), 'data', 'database.sqlite')
            : join(process.cwd(), 'database.sqlite');

        this.connection = new DatabaseConnection({
            filename: dbPath,
            mode: sqlite3.OPEN_READWRITE | sqlite3.OPEN_CREATE
        });
    }

    static getInstance(): DatabaseService {
        if (!DatabaseService.instance) {
            DatabaseService.instance = new DatabaseService();
        }
        return DatabaseService.instance;
    }

    async initialize(): Promise<void> {
        try {
            await this.connection.connect();
            await this.createTables();
            console.log(' Database initialized successfully');
        } catch (error) {
            console.error(' Database initialization failed:', error);
            throw error;
        }
    }

    private async createTables(): Promise<void> {
        try {
            const schemaPath = join(__dirname, 'simple-schema.sql');
            const schema = readFileSync(schemaPath, 'utf8');
            await this.connection.exec(schema);
            console.log(' Simple database schema created successfully');
        } catch (error) {
            console.error(' Schema creation failed:', error);
            throw error;
        }
    }

    getConnection(): DatabaseConnection {
        return this.connection;
    }

    async close(): Promise<void> {
        await this.connection.close();
    }
}

/**
 * BACKEND SERVER - Main Entry Point
 * Production-level Express server for API
 * 
 * Features:
 * - RESTful API endpoints
 * - Database connection management
 * - Error handling middleware
 * - CORS configuration
 * - Request logging
 * 
 * Usage:
 *   npm run server          # Start server
 *   npm run server:dev      # Start with hot reload
 *   npm run server:test     # Run API tests
 */

import express, { type Express, type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

// Import schemas and services
import { initializeProductsSchema } from './database/schemas/products.schema';
import { initializeCustomersSchema } from './database/schemas/customers.schema';
import { createInvoiceSchema } from './database/schemas/invoices.schema';
import { createReturnsSchema } from './database/schemas/returns.schema';
import { ProductsService } from './database/services/products.service';
import { CustomersService } from './database/services/customers.service';
import { InvoicesService } from './database/services/invoices.service';
import { ReturnsService } from './database/services/returns.service';

// Import controllers
import { InvoicesController } from './api/controllers/invoices.controller';
import { ReturnsController } from './api/controllers/returns.controller';

// Import routes
import { createProductsRouter } from './api/routes/products.routes';
import { createCustomersRouter } from './api/routes/customers.routes';
import { createInvoicesRouter } from './api/routes/invoices.routes';
import { createReturnsRouter } from './api/routes/returns.routes';

// ============================================
// CONFIGURATION
// ============================================

const PORT = process.env.PORT || 3001;
const DB_PATH = process.env.DB_PATH || './server/database/app.db';

// ============================================
// DATABASE INITIALIZATION
// ============================================

function initializeDatabase(): Database.Database {
    console.log('🔧 [Server] Initializing database...');

    const db = new Database(DB_PATH, {
        verbose: (msg) => console.log('[SQLite]', msg)
    });

    // Enable foreign keys
    db.pragma('foreign_keys = ON');

    // Initialize schemas
    initializeProductsSchema(db);
    initializeCustomersSchema(db);
    createInvoiceSchema(db);
    createReturnsSchema(db);

    console.log('✅ [Server] Database initialized');
    return db;
}

// ============================================
// EXPRESS APP SETUP
// ============================================

function createApp(db: Database.Database): Express {
    const app = express();

    // ============================================
    // MIDDLEWARE
    // ============================================

    // CORS - Allow frontend to connect
    app.use(cors({
        origin: process.env.FRONTEND_URL || 'http://localhost:5173',
        credentials: true
    }));

    // Body parsing
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    // Request logging
    app.use((req: Request, res: Response, next: NextFunction) => {
        const start = Date.now();
        res.on('finish', () => {
            const duration = Date.now() - start;
            console.log(`[${new Date().toISOString()}] ${req.method} ${req.path} ${res.statusCode} - ${duration}ms`);
        });
        next();
    });

    // ============================================
    // INITIALIZE SERVICES
    // ============================================

    const productsService = new ProductsService(db);
    const customersService = new CustomersService(db);
    const invoicesService = new InvoicesService(db);
    const returnsService = new ReturnsService(db);

    // ============================================
    // INITIALIZE CONTROLLERS
    // ============================================

    const invoicesController = new InvoicesController(invoicesService);
    const returnsController = new ReturnsController(returnsService);

    // ============================================
    // API ROUTES
    // ============================================

    // Health check
    app.get('/health', (req: Request, res: Response) => {
        res.json({
            status: 'ok',
            timestamp: new Date().toISOString(),
            database: 'connected'
        });
    });

    // Products API
    app.use('/api/products', createProductsRouter(productsService));

    // Customers API
    app.use('/api/customers', createCustomersRouter(customersService));

    // Invoices API
    app.use('/api/invoices', createInvoicesRouter(invoicesController));

    // Returns API
    app.use('/api/returns', createReturnsRouter(returnsController));

    // ============================================
    // ERROR HANDLING
    // ============================================

    // 404 handler
    app.use((req: Request, res: Response) => {
        res.status(404).json({
            success: false,
            error: 'Not found',
            message: `Route ${req.method} ${req.path} not found`
        });
    });

    // Global error handler
    app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
        console.error('[Server Error]', err);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: process.env.NODE_ENV === 'development' ? err.message : 'An error occurred'
        });
    });

    return app;
}

// ============================================
// SERVER STARTUP
// ============================================

async function startServer() {
    try {
        console.log('🚀 [Server] Starting backend server...');

        // Initialize database
        const db = initializeDatabase();

        // Create Express app
        const app = createApp(db);

        // Start listening
        const server = app.listen(PORT, () => {
            console.log('');
            console.log('✅ [Server] Backend server running!');
            console.log('');
            console.log(`   📡 API URL:     http://localhost:${PORT}`);
            console.log(`   ❤️  Health:     http://localhost:${PORT}/health`);
            console.log(`   📦 Products:    http://localhost:${PORT}/api/products`);
            console.log(`   👥 Customers:   http://localhost:${PORT}/api/customers`);
            console.log(`   🧾 Invoices:    http://localhost:${PORT}/api/invoices`);
            console.log(`   🔄 Returns:     http://localhost:${PORT}/api/returns`);
            console.log('');
            console.log(`   📂 Database:    ${DB_PATH}`);
            console.log('');
            console.log('   Press Ctrl+C to stop');
            console.log('');
        });

        // Graceful shutdown
        process.on('SIGTERM', () => {
            console.log('');
            console.log('🛑 [Server] SIGTERM received, shutting down gracefully...');
            server.close(() => {
                console.log('✅ [Server] Server closed');
                db.close();
                console.log('✅ [Server] Database closed');
                process.exit(0);
            });
        });

    } catch (error) {
        console.error('❌ [Server] Failed to start server:', error);
        process.exit(1);
    }
}

// Start server immediately (for tsx/ts-node)
startServer();

// Export for testing
export { createApp, initializeDatabase };

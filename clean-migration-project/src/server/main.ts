import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { DatabaseService } from './database/connection';
import productRoutes from './routes/products';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/products', productRoutes);

// Health check endpoint
app.get('/api/health', (_req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});// Initialize database and start server
async function startServer() {
    try {
        const dbService = DatabaseService.getInstance();
        await dbService.initialize();

        app.listen(PORT, () => {
            console.log(`🚀 Server running on http://localhost:${PORT}`);
            console.log(`📊 API endpoints available at http://localhost:${PORT}/api`);
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
}

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('\n🛑 Shutting down server...');
    const dbService = DatabaseService.getInstance();
    await dbService.close();
    process.exit(0);
});

startServer();
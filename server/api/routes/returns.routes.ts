import { Router } from 'express';
import { ReturnsController } from '../controllers/returns.controller.js';

export function createReturnsRouter(controller: ReturnsController): Router {
    const router = Router();

    // GET /api/returns - Get all returns with optional filtering
    router.get('/', (req, res) => controller.getReturns(req, res));

    // GET /api/returns/:id - Get a single return by ID
    router.get('/:id', (req, res) => controller.getReturn(req, res));

    // GET /api/returns/:id/details - Get return with items
    router.get('/:id/details', (req, res) => controller.getReturnDetails(req, res));

    // POST /api/returns - Create a new return
    router.post('/', (req, res) => controller.createReturn(req, res));

    // GET /api/returns/invoice-items/:itemId/returnable - Get returnable quantity
    router.get('/invoice-items/:itemId/returnable', (req, res) => controller.getReturnableQuantity(req, res));

    return router;
}

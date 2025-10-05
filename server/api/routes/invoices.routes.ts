import { Router } from 'express';
import { InvoicesController } from '../controllers/invoices.controller.js';

export function createInvoicesRouter(controller: InvoicesController): Router {
    const router = Router();

    // GET /api/invoices - Get all invoices with optional filtering
    router.get('/', (req, res) => controller.getInvoices(req, res));

    // GET /api/invoices/statistics - Get invoice statistics
    router.get('/statistics', (req, res) => controller.getStatistics(req, res));

    // GET /api/invoices/:id - Get a single invoice by ID
    router.get('/:id', (req, res) => controller.getInvoice(req, res));

    // GET /api/invoices/:id/details - Get invoice with items
    router.get('/:id/details', (req, res) => controller.getInvoiceDetails(req, res));

    // GET /api/invoices/:id/items - Get invoice items only
    router.get('/:id/items', (req, res) => controller.getInvoiceItems(req, res));

    // POST /api/invoices - Create a new invoice
    router.post('/', (req, res) => controller.createInvoice(req, res));

    // PUT /api/invoices/:id - Update an invoice
    router.put('/:id', (req, res) => controller.updateInvoice(req, res));

    // DELETE /api/invoices/:id - Soft delete an invoice
    router.delete('/:id', (req, res) => controller.deleteInvoice(req, res));

    // DELETE /api/invoices/:id/permanent - Permanently delete an invoice
    router.delete('/:id/permanent', (req, res) => controller.permanentlyDeleteInvoice(req, res));

    // POST /api/invoices/:id/items - Add items to an invoice
    router.post('/:id/items', (req, res) => controller.addInvoiceItems(req, res));

    // PUT /api/invoices/:id/items/:itemId/quantity - Update item quantity
    router.put('/:id/items/:itemId/quantity', (req, res) => controller.updateItemQuantity(req, res));

    // PUT /api/invoices/:id/items/:itemId/price - Update item unit price
    router.put('/:id/items/:itemId/price', (req, res) => controller.updateItemUnitPrice(req, res));

    // PUT /api/invoices/:id/items/:itemId/t-iron - Update T-Iron item calculation
    router.put('/:id/items/:itemId/t-iron', (req, res) => controller.updateTIronItem(req, res));

    // DELETE /api/invoices/:id/items - Remove items from invoice
    router.delete('/:id/items', (req, res) => controller.removeInvoiceItems(req, res));

    // POST /api/invoices/:id/payments - Add payment to invoice
    router.post('/:id/payments', (req, res) => controller.addInvoicePayment(req, res));

    // GET /api/invoices/payment-channels - Get payment channels
    router.get('/payment-channels', (req, res) => controller.getPaymentChannels(req, res));

    return router;
}

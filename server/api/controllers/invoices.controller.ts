/**
 * BACKEND - Invoices API Controller
 * Production-level API endpoint handlers for invoices
 * 
 * This controller handles:
 * - Request validation
 * - Calling service layer
 * - Response formatting
 * - Error handling with proper HTTP status codes
 */

import type { Request, Response } from 'express';
import { InvoicesService } from '../../database/services/invoices.service';

// ============================================
// CONTROLLER CLASS
// ============================================

export class InvoicesController {
    private invoicesService: InvoicesService;

    constructor(invoicesService: InvoicesService) {
        this.invoicesService = invoicesService;
    }

    /**
     * GET /api/invoices
     * Get all invoices with optional filters
     */
    async getInvoices(req: Request, res: Response): Promise<void> {
        try {
            const {
                search,
                customer_id,
                status,
                from_date,
                to_date,
                payment_status,
                limit,
                offset,
                orderBy,
                orderDirection
            } = req.query;

            const result = await this.invoicesService.getAllInvoices({
                search: search as string,
                customer_id: customer_id ? parseInt(customer_id as string) : undefined,
                status: status as 'active' | 'cancelled' | 'deleted',
                from_date: from_date as string,
                to_date: to_date as string,
                payment_status: payment_status as 'paid' | 'partial' | 'unpaid',
                limit: limit ? parseInt(limit as string) : undefined,
                offset: offset ? parseInt(offset as string) : undefined,
                orderBy: orderBy as 'bill_number' | 'invoice_date' | 'grand_total' | 'created_at',
                orderDirection: orderDirection as 'ASC' | 'DESC'
            });

            res.json({
                success: true,
                data: result.invoices,
                total: result.total
            });
        } catch (error) {
            console.error('[API] Error in getInvoices:', error);
            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to fetch invoices'
            });
        }
    }

    /**
     * GET /api/invoices/:id
     * Get single invoice by ID (without items)
     */
    async getInvoice(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(req.params.id);

            if (isNaN(id)) {
                res.status(400).json({
                    success: false,
                    error: 'Invalid invoice ID',
                    message: 'Invoice ID must be a number'
                });
                return;
            }

            const invoice = await this.invoicesService.getInvoiceById(id);

            if (!invoice) {
                res.status(404).json({
                    success: false,
                    error: 'Invoice not found',
                    message: `Invoice with ID ${id} does not exist`
                });
                return;
            }

            res.json({
                success: true,
                data: invoice
            });
        } catch (error) {
            console.error('[API] Error in getInvoice:', error);
            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to fetch invoice'
            });
        }
    }

    /**
     * GET /api/invoices/:id/details
     * Get invoice with all items
     */
    async getInvoiceDetails(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(req.params.id);

            if (isNaN(id)) {
                res.status(400).json({
                    success: false,
                    error: 'Invalid invoice ID',
                    message: 'Invoice ID must be a number'
                });
                return;
            }

            const invoice = await this.invoicesService.getInvoiceWithItems(id);

            if (!invoice) {
                res.status(404).json({
                    success: false,
                    error: 'Invoice not found',
                    message: `Invoice with ID ${id} does not exist`
                });
                return;
            }

            res.json({
                success: true,
                data: invoice
            });
        } catch (error) {
            console.error('[API] Error in getInvoiceDetails:', error);
            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to fetch invoice details'
            });
        }
    }

    /**
     * GET /api/invoices/:id/items
     * Get invoice items only
     */
    async getInvoiceItems(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(req.params.id);

            if (isNaN(id)) {
                res.status(400).json({
                    success: false,
                    error: 'Invalid invoice ID',
                    message: 'Invoice ID must be a number'
                });
                return;
            }

            // Verify invoice exists
            const invoice = await this.invoicesService.getInvoiceById(id);
            if (!invoice) {
                res.status(404).json({
                    success: false,
                    error: 'Invoice not found',
                    message: `Invoice with ID ${id} does not exist`
                });
                return;
            }

            const items = await this.invoicesService.getInvoiceItems(id);

            res.json({
                success: true,
                data: items
            });
        } catch (error) {
            console.error('[API] Error in getInvoiceItems:', error);
            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to fetch invoice items'
            });
        }
    }

    /**
     * POST /api/invoices
     * Create new invoice
     */
    async createInvoice(req: Request, res: Response): Promise<void> {
        try {
            const invoiceData = req.body;

            // Validate required fields
            if (!invoiceData.bill_number) {
                res.status(400).json({
                    success: false,
                    error: 'Validation error',
                    message: 'Bill number is required'
                });
                return;
            }

            if (!invoiceData.customer_id) {
                res.status(400).json({
                    success: false,
                    error: 'Validation error',
                    message: 'Customer ID is required'
                });
                return;
            }

            if (!invoiceData.customer_name) {
                res.status(400).json({
                    success: false,
                    error: 'Validation error',
                    message: 'Customer name is required'
                });
                return;
            }

            if (!invoiceData.invoice_date) {
                res.status(400).json({
                    success: false,
                    error: 'Validation error',
                    message: 'Invoice date is required'
                });
                return;
            }

            if (!invoiceData.items || !Array.isArray(invoiceData.items) || invoiceData.items.length === 0) {
                res.status(400).json({
                    success: false,
                    error: 'Validation error',
                    message: 'Invoice must have at least one item'
                });
                return;
            }

            // Validate invoice items
            for (let i = 0; i < invoiceData.items.length; i++) {
                const item = invoiceData.items[i];
                if (!item.product_name) {
                    res.status(400).json({
                        success: false,
                        error: 'Validation error',
                        message: `Item ${i + 1}: Product name is required`
                    });
                    return;
                }
                if (!item.quantity) {
                    res.status(400).json({
                        success: false,
                        error: 'Validation error',
                        message: `Item ${i + 1}: Quantity is required`
                    });
                    return;
                }
                if (item.unit_price === undefined || item.unit_price === null) {
                    res.status(400).json({
                        success: false,
                        error: 'Validation error',
                        message: `Item ${i + 1}: Unit price is required`
                    });
                    return;
                }
            }

            const invoice = await this.invoicesService.createInvoice(invoiceData);

            res.status(201).json({
                success: true,
                data: invoice,
                message: 'Invoice created successfully'
            });
        } catch (error) {
            console.error('[API] Error in createInvoice:', error);

            // Handle unique constraint violations (duplicate bill number)
            if (error instanceof Error && error.message.includes('UNIQUE constraint')) {
                res.status(409).json({
                    success: false,
                    error: 'Duplicate bill number',
                    message: 'An invoice with this bill number already exists'
                });
                return;
            }

            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to create invoice'
            });
        }
    }

    /**
     * PUT /api/invoices/:id
     * Update existing invoice
     */
    async updateInvoice(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(req.params.id);
            const updateData = req.body;

            if (isNaN(id)) {
                res.status(400).json({
                    success: false,
                    error: 'Invalid invoice ID',
                    message: 'Invoice ID must be a number'
                });
                return;
            }

            // Validate items if provided
            if (updateData.items) {
                if (!Array.isArray(updateData.items)) {
                    res.status(400).json({
                        success: false,
                        error: 'Validation error',
                        message: 'Items must be an array'
                    });
                    return;
                }

                for (let i = 0; i < updateData.items.length; i++) {
                    const item = updateData.items[i];
                    if (!item.product_name) {
                        res.status(400).json({
                            success: false,
                            error: 'Validation error',
                            message: `Item ${i + 1}: Product name is required`
                        });
                        return;
                    }
                }
            }

            const invoice = await this.invoicesService.updateInvoice(id, updateData);

            res.json({
                success: true,
                data: invoice,
                message: 'Invoice updated successfully'
            });
        } catch (error) {
            console.error('[API] Error in updateInvoice:', error);

            if (error instanceof Error && error.message === 'Invoice not found') {
                res.status(404).json({
                    success: false,
                    error: 'Invoice not found',
                    message: error.message
                });
                return;
            }

            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to update invoice'
            });
        }
    }

    /**
     * DELETE /api/invoices/:id
     * Soft delete invoice (mark as deleted)
     */
    async deleteInvoice(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(req.params.id);

            if (isNaN(id)) {
                res.status(400).json({
                    success: false,
                    error: 'Invalid invoice ID',
                    message: 'Invoice ID must be a number'
                });
                return;
            }

            await this.invoicesService.deleteInvoice(id);

            res.json({
                success: true,
                message: 'Invoice deleted successfully'
            });
        } catch (error) {
            console.error('[API] Error in deleteInvoice:', error);

            if (error instanceof Error && error.message === 'Invoice not found') {
                res.status(404).json({
                    success: false,
                    error: 'Invoice not found',
                    message: error.message
                });
                return;
            }

            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to delete invoice'
            });
        }
    }

    /**
     * DELETE /api/invoices/:id/permanent
     * Permanently delete invoice from database
     */
    async permanentlyDeleteInvoice(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(req.params.id);

            if (isNaN(id)) {
                res.status(400).json({
                    success: false,
                    error: 'Invalid invoice ID',
                    message: 'Invoice ID must be a number'
                });
                return;
            }

            await this.invoicesService.permanentlyDeleteInvoice(id);

            res.json({
                success: true,
                message: 'Invoice permanently deleted'
            });
        } catch (error) {
            console.error('[API] Error in permanentlyDeleteInvoice:', error);

            if (error instanceof Error && error.message === 'Invoice not found') {
                res.status(404).json({
                    success: false,
                    error: 'Invoice not found',
                    message: error.message
                });
                return;
            }

            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to permanently delete invoice'
            });
        }
    }

    /**
     * GET /api/invoices/statistics
     * Get invoice statistics
     */
    async getStatistics(req: Request, res: Response): Promise<void> {
        try {
            const stats = await this.invoicesService.getInvoiceStatistics();

            res.json({
                success: true,
                data: stats
            });
        } catch (error) {
            console.error('[API] Error in getStatistics:', error);
            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to fetch invoice statistics'
            });
        }
    }

    /**
     * POST /api/invoices/:id/items
     * Add items to an invoice
     */
    async addInvoiceItems(req: Request, res: Response): Promise<void> {
        try {
            const invoiceId = parseInt(req.params.id);
            const { items } = req.body;

            // Validation
            if (!items || !Array.isArray(items) || items.length === 0) {
                res.status(400).json({
                    success: false,
                    error: 'Validation error',
                    message: 'Items array is required and must not be empty'
                });
                return;
            }

            await this.invoicesService.addInvoiceItems(invoiceId, items);

            res.json({
                success: true,
                message: `Added ${items.length} items to invoice`
            });
        } catch (error) {
            console.error('[API] Error in addInvoiceItems:', error);

            if (error instanceof Error && error.message === 'Invoice not found') {
                res.status(404).json({
                    success: false,
                    error: 'Invoice not found',
                    message: error.message
                });
                return;
            }

            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to add invoice items'
            });
        }
    }

    /**
     * PUT /api/invoices/:id/items/:itemId/quantity
     * Update item quantity
     */
    async updateItemQuantity(req: Request, res: Response): Promise<void> {
        try {
            const invoiceId = parseInt(req.params.id);
            const itemId = parseInt(req.params.itemId);
            const { quantity, quantityString } = req.body;

            // Validation
            if (typeof quantity !== 'number' || quantity <= 0) {
                res.status(400).json({
                    success: false,
                    error: 'Validation error',
                    message: 'Valid quantity is required'
                });
                return;
            }

            await this.invoicesService.updateInvoiceItemQuantity(invoiceId, itemId, quantity, quantityString || String(quantity));

            res.json({
                success: true,
                message: 'Item quantity updated successfully'
            });
        } catch (error) {
            console.error('[API] Error in updateItemQuantity:', error);

            if (error instanceof Error && error.message === 'Invoice item not found') {
                res.status(404).json({
                    success: false,
                    error: 'Invoice item not found',
                    message: error.message
                });
                return;
            }

            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to update item quantity'
            });
        }
    }

    /**
     * PUT /api/invoices/:id/items/:itemId/price
     * Update item unit price
     */
    async updateItemUnitPrice(req: Request, res: Response): Promise<void> {
        try {
            const itemId = parseInt(req.params.itemId);
            const { unitPrice } = req.body;

            // Validation
            if (typeof unitPrice !== 'number' || unitPrice <= 0) {
                res.status(400).json({
                    success: false,
                    error: 'Validation error',
                    message: 'Valid unit price is required'
                });
                return;
            }

            await this.invoicesService.updateInvoiceItemUnitPrice(itemId, unitPrice);

            res.json({
                success: true,
                message: 'Item unit price updated successfully'
            });
        } catch (error) {
            console.error('[API] Error in updateItemUnitPrice:', error);

            if (error instanceof Error && error.message === 'Invoice item not found') {
                res.status(404).json({
                    success: false,
                    error: 'Invoice item not found',
                    message: error.message
                });
                return;
            }

            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to update item unit price'
            });
        }
    }

    /**
     * PUT /api/invoices/:id/items/:itemId/t-iron
     * Update T-Iron item calculation
     */
    async updateTIronItem(req: Request, res: Response): Promise<void> {
        try {
            const itemId = parseInt(req.params.itemId);
            const { pieces, lengthPerPiece, totalFeet, unit, pricePerFoot, totalPrice } = req.body;

            // Validation
            if (!pieces || !lengthPerPiece || !totalFeet || !unit || !pricePerFoot || !totalPrice) {
                res.status(400).json({
                    success: false,
                    error: 'Validation error',
                    message: 'All T-Iron fields are required'
                });
                return;
            }

            await this.invoicesService.updateTIronItem(itemId, {
                pieces,
                lengthPerPiece,
                totalFeet,
                unit,
                pricePerFoot,
                totalPrice
            });

            res.json({
                success: true,
                message: 'T-Iron item updated successfully'
            });
        } catch (error) {
            console.error('[API] Error in updateTIronItem:', error);

            if (error instanceof Error && error.message === 'Invoice item not found') {
                res.status(404).json({
                    success: false,
                    error: 'Invoice item not found',
                    message: error.message
                });
                return;
            }

            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to update T-Iron item'
            });
        }
    }

    /**
     * DELETE /api/invoices/:id/items
     * Remove items from invoice
     */
    async removeInvoiceItems(req: Request, res: Response): Promise<void> {
        try {
            const invoiceId = parseInt(req.params.id);
            const { itemIds } = req.body;

            // Validation
            if (!itemIds || !Array.isArray(itemIds) || itemIds.length === 0) {
                res.status(400).json({
                    success: false,
                    error: 'Validation error',
                    message: 'Item IDs array is required and must not be empty'
                });
                return;
            }

            await this.invoicesService.removeInvoiceItems(invoiceId, itemIds);

            res.json({
                success: true,
                message: `Removed ${itemIds.length} items from invoice`
            });
        } catch (error) {
            console.error('[API] Error in removeInvoiceItems:', error);

            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to remove invoice items'
            });
        }
    }

    /**
     * POST /api/invoices/:id/payments
     * Add payment to invoice
     */
    async addInvoicePayment(req: Request, res: Response): Promise<void> {
        try {
            const invoiceId = parseInt(req.params.id);
            const { amount, payment_method, notes } = req.body;

            // Validation
            if (typeof amount !== 'number' || amount <= 0) {
                res.status(400).json({
                    success: false,
                    error: 'Validation error',
                    message: 'Valid payment amount is required'
                });
                return;
            }

            if (!payment_method) {
                res.status(400).json({
                    success: false,
                    error: 'Validation error',
                    message: 'Payment method is required'
                });
                return;
            }

            await this.invoicesService.addInvoicePayment(invoiceId, {
                amount,
                payment_method,
                notes
            });

            res.json({
                success: true,
                message: 'Payment added successfully'
            });
        } catch (error) {
            console.error('[API] Error in addInvoicePayment:', error);

            if (error instanceof Error && error.message === 'Invoice not found') {
                res.status(404).json({
                    success: false,
                    error: 'Invoice not found',
                    message: error.message
                });
                return;
            }

            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to add payment'
            });
        }
    }

    /**
     * GET /api/invoices/payment-channels
     * Get payment channels/methods
     */
    async getPaymentChannels(req: Request, res: Response): Promise<void> {
        try {
            const channels = this.invoicesService.getPaymentChannels();

            res.json({
                success: true,
                data: channels
            });
        } catch (error) {
            console.error('[API] Error in getPaymentChannels:', error);
            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to fetch payment channels'
            });
        }
    }
}

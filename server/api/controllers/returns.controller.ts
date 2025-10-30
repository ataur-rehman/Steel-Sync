/**
 * BACKEND - Returns API Controller
 * Production-level API endpoint handlers for returns
 */

import type { Request, Response } from 'express';
import { ReturnsService } from '../../database/services/returns.service';

// ============================================
// CONTROLLER CLASS
// ============================================

export class ReturnsController {
    private returnsService: ReturnsService;

    constructor(returnsService: ReturnsService) {
        this.returnsService = returnsService;
    }

    /**
     * GET /api/returns
     * Get all returns with optional filters
     */
    async getReturns(req: Request, res: Response): Promise<void> {
        try {
            const { customer_id, original_invoice_id, from_date, to_date } = req.query;

            const returns = await this.returnsService.getReturns({
                customer_id: customer_id ? parseInt(customer_id as string) : undefined,
                original_invoice_id: original_invoice_id ? parseInt(original_invoice_id as string) : undefined,
                from_date: from_date as string,
                to_date: to_date as string
            });

            res.json({
                success: true,
                data: returns,
                count: returns.length
            });
        } catch (error) {
            console.error('[API] Error in getReturns:', error);
            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to fetch returns'
            });
        }
    }

    /**
     * GET /api/returns/:id
     * Get single return by ID
     */
    async getReturn(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(req.params.id);

            if (isNaN(id)) {
                res.status(400).json({
                    success: false,
                    error: 'Invalid ID',
                    message: 'Return ID must be a valid number'
                });
                return;
            }

            const returnData = await this.returnsService.getReturnById(id);

            if (!returnData) {
                res.status(404).json({
                    success: false,
                    error: 'Not found',
                    message: 'Return not found'
                });
                return;
            }

            res.json({
                success: true,
                data: returnData
            });
        } catch (error) {
            console.error('[API] Error in getReturn:', error);
            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to fetch return'
            });
        }
    }

    /**
     * GET /api/returns/:id/details
     * Get return with items
     */
    async getReturnDetails(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(req.params.id);

            if (isNaN(id)) {
                res.status(400).json({
                    success: false,
                    error: 'Invalid ID',
                    message: 'Return ID must be a valid number'
                });
                return;
            }

            const returnData = await this.returnsService.getReturnWithItems(id);

            if (!returnData) {
                res.status(404).json({
                    success: false,
                    error: 'Not found',
                    message: 'Return not found'
                });
                return;
            }

            res.json({
                success: true,
                data: returnData
            });
        } catch (error) {
            console.error('[API] Error in getReturnDetails:', error);
            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to fetch return details'
            });
        }
    }

    /**
     * POST /api/returns
     * Create new return
     */
    async createReturn(req: Request, res: Response): Promise<void> {
        try {
            const returnData = req.body;

            // Validation
            if (!returnData.customer_id) {
                res.status(400).json({
                    success: false,
                    error: 'Validation error',
                    message: 'Customer ID is required'
                });
                return;
            }

            if (!returnData.items || !Array.isArray(returnData.items) || returnData.items.length === 0) {
                res.status(400).json({
                    success: false,
                    error: 'Validation error',
                    message: 'At least one return item is required'
                });
                return;
            }

            const createdReturn = await this.returnsService.createReturn(returnData);

            res.status(201).json({
                success: true,
                data: createdReturn,
                message: 'Return created successfully'
            });
        } catch (error) {
            console.error('[API] Error in createReturn:', error);

            if (error instanceof Error && error.message.includes('not found')) {
                res.status(404).json({
                    success: false,
                    error: 'Not found',
                    message: error.message
                });
                return;
            }

            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to create return'
            });
        }
    }

    /**
     * GET /api/returns/invoice-items/:itemId/returnable
     * Get returnable quantity for an invoice item
     */
    async getReturnableQuantity(req: Request, res: Response): Promise<void> {
        try {
            const itemId = parseInt(req.params.itemId);

            if (isNaN(itemId)) {
                res.status(400).json({
                    success: false,
                    error: 'Invalid ID',
                    message: 'Invoice item ID must be a valid number'
                });
                return;
            }

            const returnableData = await this.returnsService.getReturnableQuantity(itemId);

            res.json({
                success: true,
                data: returnableData
            });
        } catch (error) {
            console.error('[API] Error in getReturnableQuantity:', error);

            if (error instanceof Error && error.message === 'Invoice item not found') {
                res.status(404).json({
                    success: false,
                    error: 'Not found',
                    message: error.message
                });
                return;
            }

            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to calculate returnable quantity'
            });
        }
    }
}

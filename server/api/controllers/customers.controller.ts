/**
 * BACKEND - Customers API Controller
 * Production-level API endpoint handlers
 * 
 * This controller handles:
 * - Request validation
 * - Calling service layer
 * - Response formatting
 * - Error handling
 */

import type { Request, Response } from 'express';
import { CustomersService } from '../../database/services/customers.service';

// ============================================
// CONTROLLER CLASS
// ============================================

export class CustomersController {
    private customersService: CustomersService;

    constructor(customersService: CustomersService) {
        this.customersService = customersService;
    }

    /**
     * GET /api/customers
     * Get all customers with optional filters
     */
    async getCustomers(req: Request, res: Response): Promise<void> {
        try {
            const {
                search,
                balanceFilter,
                status,
                limit,
                offset,
                orderBy,
                orderDirection
            } = req.query;

            const result = await this.customersService.getAllCustomers({
                search: search as string,
                balanceFilter: balanceFilter as 'all' | 'clear' | 'outstanding',
                status: status as 'active' | 'inactive',
                limit: limit ? parseInt(limit as string) : undefined,
                offset: offset ? parseInt(offset as string) : undefined,
                orderBy: orderBy as 'name' | 'created_at' | 'balance',
                orderDirection: orderDirection as 'ASC' | 'DESC'
            });

            res.json({
                success: true,
                data: result.customers,
                total: result.total
            });
        } catch (error) {
            console.error('[API] Error in getCustomers:', error);
            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to fetch customers'
            });
        }
    }

    /**
     * GET /api/customers/:id
     * Get single customer by ID
     */
    async getCustomer(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(req.params.id);

            if (isNaN(id)) {
                res.status(400).json({
                    success: false,
                    error: 'Invalid customer ID',
                    message: 'Customer ID must be a number'
                });
                return;
            }

            const customer = await this.customersService.getCustomerById(id);

            if (!customer) {
                res.status(404).json({
                    success: false,
                    error: 'Customer not found',
                    message: `Customer with ID ${id} does not exist`
                });
                return;
            }

            res.json({
                success: true,
                data: customer
            });
        } catch (error) {
            console.error('[API] Error in getCustomer:', error);
            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to fetch customer'
            });
        }
    }

    /**
     * POST /api/customers
     * Create new customer
     */
    async createCustomer(req: Request, res: Response): Promise<void> {
        try {
            const { name, phone, address, cnic } = req.body;

            // Validation
            if (!name || typeof name !== 'string' || name.trim().length === 0) {
                res.status(400).json({
                    success: false,
                    error: 'Validation error',
                    message: 'Customer name is required'
                });
                return;
            }

            if (name.trim().length < 2) {
                res.status(400).json({
                    success: false,
                    error: 'Validation error',
                    message: 'Customer name must be at least 2 characters'
                });
                return;
            }

            if (name.trim().length > 100) {
                res.status(400).json({
                    success: false,
                    error: 'Validation error',
                    message: 'Customer name cannot exceed 100 characters'
                });
                return;
            }

            const customer = await this.customersService.createCustomer({
                name: name.trim(),
                phone: phone || undefined,
                address: address || undefined,
                cnic: cnic || undefined
            });

            res.status(201).json({
                success: true,
                data: customer,
                message: 'Customer created successfully'
            });
        } catch (error) {
            console.error('[API] Error in createCustomer:', error);
            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to create customer'
            });
        }
    }

    /**
     * PUT /api/customers/:id
     * Update existing customer
     */
    async updateCustomer(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(req.params.id);

            if (isNaN(id)) {
                res.status(400).json({
                    success: false,
                    error: 'Invalid customer ID',
                    message: 'Customer ID must be a number'
                });
                return;
            }

            const { name, phone, address, cnic, status } = req.body;

            // Validation
            if (name !== undefined) {
                if (typeof name !== 'string' || name.trim().length === 0) {
                    res.status(400).json({
                        success: false,
                        error: 'Validation error',
                        message: 'Customer name cannot be empty'
                    });
                    return;
                }

                if (name.trim().length < 2) {
                    res.status(400).json({
                        success: false,
                        error: 'Validation error',
                        message: 'Customer name must be at least 2 characters'
                    });
                    return;
                }

                if (name.trim().length > 100) {
                    res.status(400).json({
                        success: false,
                        error: 'Validation error',
                        message: 'Customer name cannot exceed 100 characters'
                    });
                    return;
                }
            }

            if (status !== undefined && !['active', 'inactive'].includes(status)) {
                res.status(400).json({
                    success: false,
                    error: 'Validation error',
                    message: 'Status must be either "active" or "inactive"'
                });
                return;
            }

            const customer = await this.customersService.updateCustomer(id, {
                name: name !== undefined ? name.trim() : undefined,
                phone: phone !== undefined ? phone : undefined,
                address: address !== undefined ? address : undefined,
                cnic: cnic !== undefined ? cnic : undefined,
                status: status
            });

            res.json({
                success: true,
                data: customer,
                message: 'Customer updated successfully'
            });
        } catch (error) {
            console.error('[API] Error in updateCustomer:', error);

            if (error instanceof Error && error.message === 'Customer not found') {
                res.status(404).json({
                    success: false,
                    error: 'Customer not found',
                    message: error.message
                });
                return;
            }

            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to update customer'
            });
        }
    }

    /**
     * DELETE /api/customers/:id
     * Soft delete customer (mark as inactive)
     */
    async deleteCustomer(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(req.params.id);

            if (isNaN(id)) {
                res.status(400).json({
                    success: false,
                    error: 'Invalid customer ID',
                    message: 'Customer ID must be a number'
                });
                return;
            }

            await this.customersService.deleteCustomer(id);

            res.json({
                success: true,
                message: 'Customer deleted successfully'
            });
        } catch (error) {
            console.error('[API] Error in deleteCustomer:', error);

            if (error instanceof Error && error.message === 'Customer not found') {
                res.status(404).json({
                    success: false,
                    error: 'Customer not found',
                    message: error.message
                });
                return;
            }

            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to delete customer'
            });
        }
    }

    /**
     * DELETE /api/customers/:id/permanent
     * Permanently delete customer from database
     */
    async permanentlyDeleteCustomer(req: Request, res: Response): Promise<void> {
        try {
            const id = parseInt(req.params.id);

            if (isNaN(id)) {
                res.status(400).json({
                    success: false,
                    error: 'Invalid customer ID',
                    message: 'Customer ID must be a number'
                });
                return;
            }

            await this.customersService.permanentlyDeleteCustomer(id);

            res.json({
                success: true,
                message: 'Customer permanently deleted'
            });
        } catch (error) {
            console.error('[API] Error in permanentlyDeleteCustomer:', error);

            if (error instanceof Error && error.message === 'Customer not found') {
                res.status(404).json({
                    success: false,
                    error: 'Customer not found',
                    message: error.message
                });
                return;
            }

            if (error instanceof Error && error.message.includes('Cannot delete customer')) {
                res.status(400).json({
                    success: false,
                    error: 'Cannot delete customer',
                    message: error.message
                });
                return;
            }

            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to permanently delete customer'
            });
        }
    }

    /**
     * GET /api/customers/stats
     * Get customer statistics
     */
    async getCustomerStats(req: Request, res: Response): Promise<void> {
        try {
            const stats = await this.customersService.getCustomerStats();

            res.json({
                success: true,
                data: stats
            });
        } catch (error) {
            console.error('[API] Error in getCustomerStats:', error);
            res.status(500).json({
                success: false,
                error: 'Internal server error',
                message: error instanceof Error ? error.message : 'Failed to fetch customer statistics'
            });
        }
    }
}

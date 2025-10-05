/**
 * BACKEND - Customers API Routes
 * Production-level route definitions
 * 
 * API Endpoints:
 * - GET    /api/customers              - Get all customers with filters
 * - GET    /api/customers/stats        - Get customer statistics
 * - GET    /api/customers/:id          - Get single customer by ID
 * - POST   /api/customers              - Create new customer
 * - PUT    /api/customers/:id          - Update existing customer
 * - DELETE /api/customers/:id          - Soft delete customer
 * - DELETE /api/customers/:id/permanent - Permanently delete customer
 */

import { Router } from 'express';
import { CustomersController } from '../controllers/customers.controller';
import type { CustomersService } from '../../database/services/customers.service';

export function createCustomersRouter(customersService: CustomersService): Router {
    const router = Router();
    const controller = new CustomersController(customersService);

    // GET /api/customers/stats - Must be before /:id route
    router.get('/stats', controller.getCustomerStats.bind(controller));

    // GET /api/customers
    router.get('/', controller.getCustomers.bind(controller));

    // GET /api/customers/:id
    router.get('/:id', controller.getCustomer.bind(controller));

    // POST /api/customers
    router.post('/', controller.createCustomer.bind(controller));

    // PUT /api/customers/:id
    router.put('/:id', controller.updateCustomer.bind(controller));

    // DELETE /api/customers/:id/permanent - Must be before /:id route
    router.delete('/:id/permanent', controller.permanentlyDeleteCustomer.bind(controller));

    // DELETE /api/customers/:id
    router.delete('/:id', controller.deleteCustomer.bind(controller));

    return router;
}

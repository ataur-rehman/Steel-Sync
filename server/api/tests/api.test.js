/**
 * VITEST API TESTS
 * Modern testing with Vitest (already installed in your project)
 * 
 * Run: npm run test:api
 * Watch mode: npm run test:api:watch
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';

const API_BASE_URL = 'http://localhost:3001';

// Helper to make requests
async function api(method, endpoint, body = null) {
    const url = `${API_BASE_URL}${endpoint}`;
    const options = {
        method,
        headers: { 'Content-Type': 'application/json' }
    };
    if (body) options.body = JSON.stringify(body);

    const response = await fetch(url, options);
    const data = await response.json().catch(() => ({}));
    return { status: response.status, ok: response.ok, data };
}

describe('Health Check', () => {
    it('should return healthy status', async () => {
        const { status, data } = await api('GET', '/health');
        expect(status).toBe(200);
        expect(data.status).toBe('ok');
    });
});

describe('Customers API', () => {
    let testCustomerId;

    describe('GET /api/customers', () => {
        it('should get all customers', async () => {
            const { status, data } = await api('GET', '/api/customers');
            expect(status).toBe(200);
            expect(data.success).toBe(true);
            expect(Array.isArray(data.data)).toBe(true);
        });

        it('should filter by search query', async () => {
            const { status, data } = await api('GET', '/api/customers?search=test');
            expect(status).toBe(200);
            expect(data.success).toBe(true);
        });

        it('should paginate results', async () => {
            const { status, data } = await api('GET', '/api/customers?limit=5&offset=0');
            expect(status).toBe(200);
            expect(data.data.length).toBeLessThanOrEqual(5);
        });

        it('should filter by status', async () => {
            const { status, data } = await api('GET', '/api/customers?status=active');
            expect(status).toBe(200);
            expect(data.success).toBe(true);
        });
    });

    describe('POST /api/customers', () => {
        it('should create a new customer', async () => {
            const newCustomer = {
                name: 'Vitest Customer',
                phone: '03001234567',
                address: '123 Test St'
            };

            const { status, data } = await api('POST', '/api/customers', newCustomer);
            expect(status).toBe(201);
            expect(data.success).toBe(true);
            expect(data.data.name).toBe(newCustomer.name);

            testCustomerId = data.data.id;
        });

        it('should reject customer without name', async () => {
            const { status, data } = await api('POST', '/api/customers', { phone: '123' });
            expect(status).toBe(400);
            expect(data.success).toBe(false);
        });

        it('should reject customer with empty name', async () => {
            const { status, data } = await api('POST', '/api/customers', { name: '' });
            expect(status).toBe(400);
        });
    });

    describe('GET /api/customers/:id', () => {
        it('should get customer by id', async () => {
            if (!testCustomerId) return;

            const { status, data } = await api('GET', `/api/customers/${testCustomerId}`);
            expect(status).toBe(200);
            expect(data.success).toBe(true);
            expect(data.data.id).toBe(testCustomerId);
        });

        it('should return 404 for non-existent customer', async () => {
            const { status } = await api('GET', '/api/customers/999999');
            expect(status).toBe(404);
        });
    });

    describe('PUT /api/customers/:id', () => {
        it('should update customer', async () => {
            if (!testCustomerId) return;

            const updates = { name: 'Updated Vitest Customer' };
            const { status, data } = await api('PUT', `/api/customers/${testCustomerId}`, updates);
            expect(status).toBe(200);
            expect(data.success).toBe(true);
        });

        it('should reject invalid updates', async () => {
            if (!testCustomerId) return;

            const { status } = await api('PUT', `/api/customers/${testCustomerId}`, { name: '' });
            expect(status).toBe(400);
        });
    });

    describe('DELETE /api/customers/:id', () => {
        it('should soft delete customer', async () => {
            if (!testCustomerId) return;

            const { status, data } = await api('DELETE', `/api/customers/${testCustomerId}`);
            expect(status).toBe(200);
            expect(data.success).toBe(true);
        });

        it('should permanently delete customer', async () => {
            if (!testCustomerId) return;

            const { status, data } = await api('DELETE', `/api/customers/${testCustomerId}/permanent`);
            expect(status).toBe(200);
            expect(data.success).toBe(true);
        });
    });

    describe('GET /api/customers/stats', () => {
        it('should get customer statistics', async () => {
            const { status, data } = await api('GET', '/api/customers/stats');
            expect(status).toBe(200);
            expect(data.success).toBe(true);
            expect(typeof data.data.total).toBe('number');
        });
    });
});

describe('Products API', () => {
    let testProductId;

    describe('GET /api/products', () => {
        it('should get all products', async () => {
            const { status, data } = await api('GET', '/api/products');
            expect(status).toBe(200);
            expect(data.success).toBe(true);
            expect(Array.isArray(data.data)).toBe(true);
        });

        it('should filter products', async () => {
            const { status, data } = await api('GET', '/api/products?category=test');
            expect(status).toBe(200);
        });
    });

    describe('POST /api/products', () => {
        it('should create a new product', async () => {
            const newProduct = {
                name: 'Vitest Product',
                category: 'test',
                rate_per_unit: 150
            };

            const { status, data } = await api('POST', '/api/products', newProduct);
            expect(status).toBe(201);
            expect(data.success).toBe(true);

            testProductId = data.data.id;
        });
    });

    describe('PUT /api/products/:id', () => {
        it('should update product', async () => {
            if (!testProductId) return;

            const { status, data } = await api('PUT', `/api/products/${testProductId}`, {
                name: 'Updated Vitest Product'
            });
            expect(status).toBe(200);
            expect(data.success).toBe(true);
        });
    });

    describe('DELETE /api/products/:id', () => {
        it('should delete product', async () => {
            if (!testProductId) return;

            const { status, data } = await api('DELETE', `/api/products/${testProductId}`);
            expect(status).toBe(200);
            expect(data.success).toBe(true);
        });
    });

    describe('GET /api/products/categories', () => {
        it('should get product categories', async () => {
            const { status, data } = await api('GET', '/api/products/categories');
            expect(status).toBe(200);
            expect(data.success).toBe(true);
        });
    });
});

/**
 * BACKEND - Customers Database Service
 * Production-level database operations for customers
 * 
 * This service handles all database interactions for customers:
 * - CRUD operations
 * - Query building
 * - Data validation
 * - Balance calculations
 */

import type { Database } from 'better-sqlite3';

// ============================================
// TYPE DEFINITIONS
// ============================================

export interface Customer {
    id: number;
    name: string;
    phone?: string | null;
    address?: string | null;
    cnic?: string | null;
    balance: number;
    total_balance?: number; // Alias for balance
    outstanding?: number; // Calculated outstanding from ledger
    total_invoiced?: number; // Total amount invoiced
    total_paid?: number; // Total amount paid
    status: 'active' | 'inactive';
    created_at: string;
    updated_at: string;
}

export interface CreateCustomerData {
    name: string;
    phone?: string;
    address?: string;
    cnic?: string;
}

export interface UpdateCustomerData extends Partial<CreateCustomerData> {
    status?: 'active' | 'inactive';
}

export interface CustomerFilters {
    search?: string;
    balanceFilter?: 'all' | 'clear' | 'outstanding';
    status?: 'active' | 'inactive';
    limit?: number;
    offset?: number;
    includeBalance?: boolean;
    orderBy?: 'name' | 'created_at' | 'balance';
    orderDirection?: 'ASC' | 'DESC';
}

export interface CustomerListResult {
    customers: Customer[];
    total: number;
}

// ============================================
// CUSTOMERS SERVICE CLASS
// ============================================

export class CustomersService {
    private db: Database;

    constructor(db: Database) {
        this.db = db;
    }

    /**
     * GET ALL CUSTOMERS with optional filters and pagination
     */
    async getAllCustomers(filters: CustomerFilters = {}): Promise<CustomerListResult> {
        try {
            let query = 'SELECT * FROM customers WHERE 1=1';
            const params: any[] = [];

            // Apply search filter
            if (filters.search) {
                query += ' AND (name LIKE ? OR phone LIKE ? OR address LIKE ? OR cnic LIKE ?)';
                const searchTerm = `%${filters.search}%`;
                params.push(searchTerm, searchTerm, searchTerm, searchTerm);
            }

            // Apply status filter - DEFAULT TO ACTIVE ONLY
            if (filters.status) {
                query += ' AND status = ?';
                params.push(filters.status);
            } else {
                // 🔧 FIX: Default to showing only active customers
                query += ' AND status = ?';
                params.push('active');
            }

            // Apply balance filter
            if (filters.balanceFilter) {
                if (filters.balanceFilter === 'clear') {
                    query += ' AND balance = 0';
                } else if (filters.balanceFilter === 'outstanding') {
                    query += ' AND balance != 0';
                }
            }

            // Get total count before pagination
            const countQuery = query.replace('SELECT *', 'SELECT COUNT(*) as total');
            const countStmt = this.db.prepare(countQuery);
            const countResult = countStmt.get(...params) as { total: number };
            const total = countResult.total;

            // Apply ordering
            const orderBy = filters.orderBy || 'created_at';
            const orderDirection = filters.orderDirection || 'DESC';
            query += ` ORDER BY ${orderBy} ${orderDirection}`;

            // Apply pagination
            if (filters.limit) {
                query += ' LIMIT ?';
                params.push(filters.limit);
            }
            if (filters.offset) {
                query += ' OFFSET ?';
                params.push(filters.offset);
            }

            const stmt = this.db.prepare(query);
            const customers = stmt.all(...params) as Customer[];

            // Add calculated fields if needed
            const enhancedCustomers = customers.map(customer => ({
                ...customer,
                total_balance: customer.balance,
                outstanding: customer.balance
            }));

            return {
                customers: enhancedCustomers,
                total
            };
        } catch (error) {
            console.error('[Backend] Error fetching customers:', error);
            throw new Error('Failed to fetch customers');
        }
    }

    /**
     * GET SINGLE CUSTOMER by ID
     */
    async getCustomerById(id: number): Promise<Customer | null> {
        try {
            const stmt = this.db.prepare('SELECT * FROM customers WHERE id = ?');
            const customer = stmt.get(id) as Customer | undefined;

            if (!customer) {
                return null;
            }

            return {
                ...customer,
                total_balance: customer.balance,
                outstanding: customer.balance
            };
        } catch (error) {
            console.error('[Backend] Error fetching customer:', error);
            throw new Error('Failed to fetch customer');
        }
    }

    /**
     * CREATE NEW CUSTOMER
     */
    async createCustomer(data: CreateCustomerData): Promise<Customer> {
        try {
            // Validation
            if (!data.name || data.name.trim().length === 0) {
                throw new Error('Customer name is required');
            }

            const stmt = this.db.prepare(`
                INSERT INTO customers (
                    name, phone, address, cnic, balance, status, created_at, updated_at
                ) VALUES (?, ?, ?, ?, 0, 'active', datetime('now'), datetime('now'))
            `);

            const result = stmt.run(
                data.name.trim(),
                data.phone || null,
                data.address || null,
                data.cnic || null
            );

            const newCustomerId = result.lastInsertRowid as number;

            // Fetch and return the created customer
            const newCustomer = await this.getCustomerById(newCustomerId);
            if (!newCustomer) {
                throw new Error('Failed to retrieve created customer');
            }

            return newCustomer;
        } catch (error) {
            console.error('[Backend] Error creating customer:', error);
            if (error instanceof Error) {
                throw error;
            }
            throw new Error('Failed to create customer');
        }
    }

    /**
     * UPDATE EXISTING CUSTOMER
     */
    async updateCustomer(id: number, data: UpdateCustomerData): Promise<Customer> {
        try {
            // Check if customer exists
            const existing = await this.getCustomerById(id);
            if (!existing) {
                throw new Error('Customer not found');
            }

            const updates: string[] = [];
            const params: any[] = [];

            if (data.name !== undefined) {
                if (!data.name || data.name.trim().length === 0) {
                    throw new Error('Customer name cannot be empty');
                }
                updates.push('name = ?');
                params.push(data.name.trim());
            }

            if (data.phone !== undefined) {
                updates.push('phone = ?');
                params.push(data.phone || null);
            }

            if (data.address !== undefined) {
                updates.push('address = ?');
                params.push(data.address || null);
            }

            if (data.cnic !== undefined) {
                updates.push('cnic = ?');
                params.push(data.cnic || null);
            }

            if (data.status !== undefined) {
                updates.push('status = ?');
                params.push(data.status);
            }

            if (updates.length === 0) {
                return existing; // No updates needed
            }

            // Add updated_at
            updates.push('updated_at = datetime(\'now\')');
            params.push(id); // Add ID for WHERE clause

            const query = `UPDATE customers SET ${updates.join(', ')} WHERE id = ?`;
            const stmt = this.db.prepare(query);
            stmt.run(...params);

            // Fetch and return updated customer
            const updatedCustomer = await this.getCustomerById(id);
            if (!updatedCustomer) {
                throw new Error('Failed to retrieve updated customer');
            }

            return updatedCustomer;
        } catch (error) {
            console.error('[Backend] Error updating customer:', error);
            if (error instanceof Error) {
                throw error;
            }
            throw new Error('Failed to update customer');
        }
    }

    /**
     * SOFT DELETE CUSTOMER (mark as inactive)
     */
    async deleteCustomer(id: number): Promise<void> {
        try {
            // Check if customer exists
            const existing = await this.getCustomerById(id);
            if (!existing) {
                throw new Error('Customer not found');
            }

            const stmt = this.db.prepare(`
                UPDATE customers 
                SET status = 'inactive', updated_at = datetime('now') 
                WHERE id = ?
            `);
            stmt.run(id);
        } catch (error) {
            console.error('[Backend] Error deleting customer:', error);
            if (error instanceof Error) {
                throw error;
            }
            throw new Error('Failed to delete customer');
        }
    }

    /**
     * PERMANENTLY DELETE CUSTOMER
     * WARNING: This permanently removes the customer from database
     */
    async permanentlyDeleteCustomer(id: number): Promise<void> {
        try {
            // Check if customer exists
            const existing = await this.getCustomerById(id);
            if (!existing) {
                throw new Error('Customer not found');
            }

            // Check if customer has any invoices
            const invoiceCheck = this.db.prepare(
                'SELECT COUNT(*) as count FROM invoices WHERE customer_id = ?'
            ).get(id) as { count: number };

            if (invoiceCheck.count > 0) {
                throw new Error('Cannot delete customer with existing invoices. Please archive instead.');
            }

            const stmt = this.db.prepare('DELETE FROM customers WHERE id = ?');
            stmt.run(id);
        } catch (error) {
            console.error('[Backend] Error permanently deleting customer:', error);
            if (error instanceof Error) {
                throw error;
            }
            throw new Error('Failed to permanently delete customer');
        }
    }

    /**
     * GET CUSTOMER STATISTICS
     */
    async getCustomerStats(): Promise<{
        total: number;
        active: number;
        inactive: number;
        withOutstanding: number;
        totalOutstanding: number;
    }> {
        try {
            const stats = this.db.prepare(`
                SELECT 
                    COUNT(*) as total,
                    SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active,
                    SUM(CASE WHEN status = 'inactive' THEN 1 ELSE 0 END) as inactive,
                    SUM(CASE WHEN balance != 0 THEN 1 ELSE 0 END) as withOutstanding,
                    SUM(balance) as totalOutstanding
                FROM customers
            `).get() as any;

            return {
                total: stats.total || 0,
                active: stats.active || 0,
                inactive: stats.inactive || 0,
                withOutstanding: stats.withOutstanding || 0,
                totalOutstanding: stats.totalOutstanding || 0
            };
        } catch (error) {
            console.error('[Backend] Error fetching customer stats:', error);
            throw new Error('Failed to fetch customer statistics');
        }
    }
}

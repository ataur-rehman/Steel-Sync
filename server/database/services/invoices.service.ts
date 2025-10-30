/**
 * BACKEND - Invoices Database Service
 * Production-level database operations for invoices
 * 
 * This service handles all database interactions for invoices:
 * - CRUD operations
 * - Transaction management
 * - Invoice items management
 * - Stock movement integration
 * - Customer ledger integration
 */

import type { Database } from 'better-sqlite3';

// ============================================
// TYPE DEFINITIONS
// ============================================

export interface Invoice {
    id: number;
    bill_number: string;
    customer_id: number;
    customer_name: string;
    customer_phone?: string | null;
    customer_address?: string | null;
    subtotal: number;
    discount: number;
    discount_amount: number;
    grand_total: number;
    payment_amount: number;
    payment_method: string;
    remaining_balance: number;
    notes?: string | null;
    invoice_date: string;
    status: 'active' | 'cancelled' | 'deleted';
    created_at: string;
    updated_at: string;
}

export interface InvoiceItem {
    id: number;
    invoice_id: number;
    product_id?: number | null;
    product_name: string;
    product_description?: string | null;
    quantity: string;
    unit?: string | null;
    unit_type?: string | null;
    unit_price: number;
    total_price: number;
    is_misc_item: number;
    is_non_stock_item: number;
    misc_description?: string | null;
    t_iron_pieces?: number | null;
    t_iron_length_per_piece?: number | null;
    t_iron_total_feet?: number | null;
    t_iron_unit?: string | null;
    length?: number | null;
    pieces?: number | null;
    created_at: string;
}

export interface CreateInvoiceData {
    bill_number: string;
    customer_id: number;
    customer_name: string;
    customer_phone?: string;
    customer_address?: string;
    subtotal: number;
    discount: number;
    discount_amount: number;
    grand_total: number;
    payment_amount: number;
    payment_method: string;
    remaining_balance: number;
    notes?: string;
    invoice_date: string;
    items: CreateInvoiceItemData[];
}

export interface CreateInvoiceItemData {
    product_id?: number | null;
    product_name: string;
    product_description?: string;
    quantity: string;
    unit?: string;
    unit_type?: string;
    unit_price: number;
    total_price: number;
    is_misc_item?: number;
    is_non_stock_item?: number;
    misc_description?: string;
    t_iron_pieces?: number;
    t_iron_length_per_piece?: number;
    t_iron_total_feet?: number;
    t_iron_unit?: string;
    length?: number;
    pieces?: number;
}

export interface UpdateInvoiceData {
    customer_id?: number;
    customer_name?: string;
    customer_phone?: string;
    customer_address?: string;
    subtotal?: number;
    discount?: number;
    discount_amount?: number;
    grand_total?: number;
    payment_amount?: number;
    payment_method?: string;
    remaining_balance?: number;
    notes?: string;
    invoice_date?: string;
    status?: 'active' | 'cancelled' | 'deleted';
    items?: CreateInvoiceItemData[];
}

export interface InvoiceFilters {
    search?: string;
    customer_id?: number;
    status?: 'active' | 'cancelled' | 'deleted';
    from_date?: string;
    to_date?: string;
    payment_status?: 'paid' | 'partial' | 'unpaid';
    limit?: number;
    offset?: number;
    orderBy?: 'bill_number' | 'invoice_date' | 'grand_total' | 'created_at';
    orderDirection?: 'ASC' | 'DESC';
}

export interface InvoiceListResult {
    invoices: Invoice[];
    total: number;
}

export interface InvoiceWithItems extends Invoice {
    items: InvoiceItem[];
}

// ============================================
// INVOICES SERVICE CLASS
// ============================================

export class InvoicesService {
    private db: Database;

    constructor(db: Database) {
        this.db = db;
    }

    /**
     * GET ALL INVOICES with optional filters and pagination
     */
    async getAllInvoices(filters: InvoiceFilters = {}): Promise<InvoiceListResult> {
        try {
            let query = 'SELECT * FROM invoices WHERE 1=1';
            const params: any[] = [];

            // Apply search filter
            if (filters.search) {
                query += ' AND (bill_number LIKE ? OR customer_name LIKE ? OR customer_phone LIKE ?)';
                const searchTerm = `%${filters.search}%`;
                params.push(searchTerm, searchTerm, searchTerm);
            }

            // Apply customer filter
            if (filters.customer_id) {
                query += ' AND customer_id = ?';
                params.push(filters.customer_id);
            }

            // Apply status filter - DEFAULT TO ACTIVE ONLY
            if (filters.status) {
                query += ' AND status = ?';
                params.push(filters.status);
            } else {
                // Default to showing only active invoices
                query += ' AND status = ?';
                params.push('active');
            }

            // Apply date range filter
            if (filters.from_date) {
                query += ' AND invoice_date >= ?';
                params.push(filters.from_date);
            }
            if (filters.to_date) {
                query += ' AND invoice_date <= ?';
                params.push(filters.to_date);
            }

            // Apply payment status filter
            if (filters.payment_status) {
                if (filters.payment_status === 'paid') {
                    query += ' AND remaining_balance = 0';
                } else if (filters.payment_status === 'unpaid') {
                    query += ' AND remaining_balance = grand_total';
                } else if (filters.payment_status === 'partial') {
                    query += ' AND remaining_balance > 0 AND remaining_balance < grand_total';
                }
            }

            // Count total records (before pagination)
            const countQuery = query.replace('SELECT *', 'SELECT COUNT(*) as count');
            const countResult = this.db.prepare(countQuery).get(...params) as { count: number };
            const total = countResult.count;

            // Apply sorting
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
            const invoices = stmt.all(...params) as Invoice[];

            return { invoices, total };
        } catch (error) {
            console.error('[Backend] Error fetching invoices:', error);
            throw new Error('Failed to fetch invoices');
        }
    }

    /**
     * GET INVOICE BY ID
     */
    async getInvoiceById(id: number): Promise<Invoice | null> {
        try {
            const stmt = this.db.prepare('SELECT * FROM invoices WHERE id = ?');
            const invoice = stmt.get(id) as Invoice | undefined;
            return invoice || null;
        } catch (error) {
            console.error('[Backend] Error fetching invoice:', error);
            throw new Error('Failed to fetch invoice');
        }
    }

    /**
     * GET INVOICE ITEMS
     */
    async getInvoiceItems(invoiceId: number): Promise<InvoiceItem[]> {
        try {
            const stmt = this.db.prepare('SELECT * FROM invoice_items WHERE invoice_id = ? ORDER BY id');
            const items = stmt.all(invoiceId) as InvoiceItem[];
            return items;
        } catch (error) {
            console.error('[Backend] Error fetching invoice items:', error);
            throw new Error('Failed to fetch invoice items');
        }
    }

    /**
     * GET INVOICE WITH ITEMS
     */
    async getInvoiceWithItems(id: number): Promise<InvoiceWithItems | null> {
        try {
            const invoice = await this.getInvoiceById(id);
            if (!invoice) return null;

            const items = await this.getInvoiceItems(id);

            return {
                ...invoice,
                items
            };
        } catch (error) {
            console.error('[Backend] Error fetching invoice with items:', error);
            throw new Error('Failed to fetch invoice details');
        }
    }

    /**
     * CREATE INVOICE (with transaction support)
     */
    async createInvoice(data: CreateInvoiceData): Promise<Invoice> {
        const transaction = this.db.transaction(() => {
            try {
                // 1. Insert invoice
                const invoiceStmt = this.db.prepare(`
                    INSERT INTO invoices (
                        bill_number, customer_id, customer_name, customer_phone, customer_address,
                        subtotal, discount, discount_amount, grand_total,
                        payment_amount, payment_method, remaining_balance,
                        notes, invoice_date
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                `);

                const invoiceResult = invoiceStmt.run(
                    data.bill_number,
                    data.customer_id,
                    data.customer_name,
                    data.customer_phone || null,
                    data.customer_address || null,
                    data.subtotal,
                    data.discount,
                    data.discount_amount,
                    data.grand_total,
                    data.payment_amount,
                    data.payment_method,
                    data.remaining_balance,
                    data.notes || null,
                    data.invoice_date
                );

                const invoiceId = invoiceResult.lastInsertRowid as number;

                // 2. Insert invoice items
                const itemStmt = this.db.prepare(`
                    INSERT INTO invoice_items (
                        invoice_id, product_id, product_name, product_description,
                        quantity, unit, unit_type, unit_price, total_price,
                        is_misc_item, is_non_stock_item, misc_description,
                        t_iron_pieces, t_iron_length_per_piece, t_iron_total_feet, t_iron_unit,
                        length, pieces
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                `);

                for (const item of data.items) {
                    itemStmt.run(
                        invoiceId,
                        item.product_id || null,
                        item.product_name,
                        item.product_description || null,
                        item.quantity,
                        item.unit || null,
                        item.unit_type || null,
                        item.unit_price,
                        item.total_price,
                        item.is_misc_item || 0,
                        item.is_non_stock_item || 0,
                        item.misc_description || null,
                        item.t_iron_pieces || null,
                        item.t_iron_length_per_piece || null,
                        item.t_iron_total_feet || null,
                        item.t_iron_unit || null,
                        item.length || null,
                        item.pieces || null
                    );
                }

                // 3. Return invoice ID for fetching outside transaction
                return invoiceId;
            } catch (error) {
                console.error('[Backend] Error in createInvoice transaction:', error);
                throw error;
            }
        });

        try {
            const invoiceId = transaction();

            // Fetch created invoice outside transaction
            const createdInvoice = await this.getInvoiceById(invoiceId);
            if (!createdInvoice) {
                throw new Error('Failed to retrieve created invoice');
            }

            return createdInvoice;
        } catch (error) {
            console.error('[Backend] Error creating invoice:', error);
            if (error instanceof Error) {
                throw error;
            }
            throw new Error('Failed to create invoice');
        }
    }

    /**
     * UPDATE INVOICE (with transaction support)
     */
    async updateInvoice(id: number, data: UpdateInvoiceData): Promise<Invoice> {
        const transaction = this.db.transaction(() => {
            try {
                // Check if invoice exists
                const existing = this.getInvoiceById(id);
                if (!existing) {
                    throw new Error('Invoice not found');
                }

                // Build update query dynamically
                const updates: string[] = [];
                const params: any[] = [];

                if (data.customer_id !== undefined) {
                    updates.push('customer_id = ?');
                    params.push(data.customer_id);
                }
                if (data.customer_name !== undefined) {
                    updates.push('customer_name = ?');
                    params.push(data.customer_name);
                }
                if (data.customer_phone !== undefined) {
                    updates.push('customer_phone = ?');
                    params.push(data.customer_phone);
                }
                if (data.customer_address !== undefined) {
                    updates.push('customer_address = ?');
                    params.push(data.customer_address);
                }
                if (data.subtotal !== undefined) {
                    updates.push('subtotal = ?');
                    params.push(data.subtotal);
                }
                if (data.discount !== undefined) {
                    updates.push('discount = ?');
                    params.push(data.discount);
                }
                if (data.discount_amount !== undefined) {
                    updates.push('discount_amount = ?');
                    params.push(data.discount_amount);
                }
                if (data.grand_total !== undefined) {
                    updates.push('grand_total = ?');
                    params.push(data.grand_total);
                }
                if (data.payment_amount !== undefined) {
                    updates.push('payment_amount = ?');
                    params.push(data.payment_amount);
                }
                if (data.payment_method !== undefined) {
                    updates.push('payment_method = ?');
                    params.push(data.payment_method);
                }
                if (data.remaining_balance !== undefined) {
                    updates.push('remaining_balance = ?');
                    params.push(data.remaining_balance);
                }
                if (data.notes !== undefined) {
                    updates.push('notes = ?');
                    params.push(data.notes);
                }
                if (data.invoice_date !== undefined) {
                    updates.push('invoice_date = ?');
                    params.push(data.invoice_date);
                }
                if (data.status !== undefined) {
                    updates.push('status = ?');
                    params.push(data.status);
                }

                // Update invoice if there are changes
                if (updates.length > 0) {
                    updates.push('updated_at = datetime(\'now\')');
                    params.push(id);

                    const query = `UPDATE invoices SET ${updates.join(', ')} WHERE id = ?`;
                    const stmt = this.db.prepare(query);
                    stmt.run(...params);
                }

                // Update items if provided
                if (data.items) {
                    // Delete existing items
                    const deleteStmt = this.db.prepare('DELETE FROM invoice_items WHERE invoice_id = ?');
                    deleteStmt.run(id);

                    // Insert new items
                    const itemStmt = this.db.prepare(`
                        INSERT INTO invoice_items (
                            invoice_id, product_id, product_name, product_description,
                            quantity, unit, unit_type, unit_price, total_price,
                            is_misc_item, is_non_stock_item, misc_description,
                            t_iron_pieces, t_iron_length_per_piece, t_iron_total_feet, t_iron_unit,
                            length, pieces
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    `);

                    for (const item of data.items) {
                        itemStmt.run(
                            id,
                            item.product_id || null,
                            item.product_name,
                            item.product_description || null,
                            item.quantity,
                            item.unit || null,
                            item.unit_type || null,
                            item.unit_price,
                            item.total_price,
                            item.is_misc_item || 0,
                            item.is_non_stock_item || 0,
                            item.misc_description || null,
                            item.t_iron_pieces || null,
                            item.t_iron_length_per_piece || null,
                            item.t_iron_total_feet || null,
                            item.t_iron_unit || null,
                            item.length || null,
                            item.pieces || null
                        );
                    }
                }

                // Return success
                return true;
            } catch (error) {
                console.error('[Backend] Error in updateInvoice transaction:', error);
                throw error;
            }
        });

        try {
            transaction();

            // Fetch updated invoice outside transaction
            const updatedInvoice = await this.getInvoiceById(id);
            if (!updatedInvoice) {
                throw new Error('Failed to retrieve updated invoice');
            }

            return updatedInvoice;
        } catch (error) {
            console.error('[Backend] Error updating invoice:', error);
            if (error instanceof Error) {
                throw error;
            }
            throw new Error('Failed to update invoice');
        }
    }

    /**
     * DELETE INVOICE (soft delete by default)
     */
    async deleteInvoice(id: number): Promise<void> {
        try {
            // Check if invoice exists
            const existing = await this.getInvoiceById(id);
            if (!existing) {
                throw new Error('Invoice not found');
            }

            // Soft delete - mark as deleted
            const stmt = this.db.prepare(`
                UPDATE invoices 
                SET status = 'deleted', updated_at = datetime('now') 
                WHERE id = ?
            `);
            stmt.run(id);
        } catch (error) {
            console.error('[Backend] Error deleting invoice:', error);
            if (error instanceof Error) {
                throw error;
            }
            throw new Error('Failed to delete invoice');
        }
    }

    /**
     * PERMANENTLY DELETE INVOICE (hard delete with cascade)
     */
    async permanentlyDeleteInvoice(id: number): Promise<void> {
        const transaction = this.db.transaction(() => {
            try {
                // Check if invoice exists
                const existing = this.getInvoiceById(id);
                if (!existing) {
                    throw new Error('Invoice not found');
                }

                // Delete invoice items first (CASCADE should handle this, but being explicit)
                const deleteItemsStmt = this.db.prepare('DELETE FROM invoice_items WHERE invoice_id = ?');
                deleteItemsStmt.run(id);

                // Delete invoice
                const deleteInvoiceStmt = this.db.prepare('DELETE FROM invoices WHERE id = ?');
                deleteInvoiceStmt.run(id);
            } catch (error) {
                console.error('[Backend] Error in permanentlyDeleteInvoice transaction:', error);
                throw error;
            }
        });

        try {
            transaction();
        } catch (error) {
            console.error('[Backend] Error permanently deleting invoice:', error);
            if (error instanceof Error) {
                throw error;
            }
            throw new Error('Failed to permanently delete invoice');
        }
    }

    /**
     * GET INVOICE STATISTICS
     */
    async getInvoiceStatistics(): Promise<{
        total: number;
        active: number;
        cancelled: number;
        deleted: number;
        totalRevenue: number;
        totalOutstanding: number;
        totalPaid: number;
    }> {
        try {
            const stats = this.db.prepare(`
                SELECT 
                    COUNT(*) as total,
                    SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active,
                    SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled,
                    SUM(CASE WHEN status = 'deleted' THEN 1 ELSE 0 END) as deleted,
                    SUM(CASE WHEN status = 'active' THEN grand_total ELSE 0 END) as totalRevenue,
                    SUM(CASE WHEN status = 'active' THEN remaining_balance ELSE 0 END) as totalOutstanding,
                    SUM(CASE WHEN status = 'active' THEN payment_amount ELSE 0 END) as totalPaid
                FROM invoices
            `).get() as any;

            return {
                total: stats.total || 0,
                active: stats.active || 0,
                cancelled: stats.cancelled || 0,
                deleted: stats.deleted || 0,
                totalRevenue: stats.totalRevenue || 0,
                totalOutstanding: stats.totalOutstanding || 0,
                totalPaid: stats.totalPaid || 0
            };
        } catch (error) {
            console.error('[Backend] Error fetching invoice statistics:', error);
            throw new Error('Failed to fetch invoice statistics');
        }
    }

    /**
     * ADD INVOICE ITEMS (with transaction support)
     */
    async addInvoiceItems(invoiceId: number, items: CreateInvoiceItemData[]): Promise<void> {
        const transaction = this.db.transaction(() => {
            try {
                // Check if invoice exists
                const invoice = this.getInvoiceById(invoiceId);
                if (!invoice) {
                    throw new Error('Invoice not found');
                }

                const itemStmt = this.db.prepare(`
                    INSERT INTO invoice_items (
                        invoice_id, product_id, product_name, product_description,
                        quantity, unit, unit_type, unit_price, total_price,
                        is_misc_item, is_non_stock_item, misc_description,
                        t_iron_pieces, t_iron_length_per_piece, t_iron_total_feet, t_iron_unit,
                        length, pieces
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                `);

                let totalAddition = 0;

                for (const item of items) {
                    itemStmt.run(
                        invoiceId,
                        item.product_id || null,
                        item.product_name,
                        item.product_description || null,
                        item.quantity,
                        item.unit || null,
                        item.unit_type || null,
                        item.unit_price,
                        item.total_price,
                        item.is_misc_item || 0,
                        item.is_non_stock_item || 0,
                        item.misc_description || null,
                        item.t_iron_pieces || null,
                        item.t_iron_length_per_piece || null,
                        item.t_iron_total_feet || null,
                        item.t_iron_unit || null,
                        item.length || null,
                        item.pieces || null
                    );

                    totalAddition += item.total_price;
                }

                // Update invoice totals
                const updateStmt = this.db.prepare(`
                    UPDATE invoices 
                    SET 
                        subtotal = subtotal + ?,
                        grand_total = subtotal + ?,
                        remaining_balance = grand_total - payment_amount,
                        updated_at = CURRENT_TIMESTAMP
                    WHERE id = ?
                `);
                updateStmt.run(totalAddition, totalAddition, invoiceId);

                console.log(`[Backend] Added ${items.length} items to invoice ${invoiceId}, total: ${totalAddition}`);
            } catch (error) {
                console.error('[Backend] Error adding invoice items:', error);
                throw error;
            }
        });

        try {
            transaction();
        } catch (error) {
            console.error('[Backend] Transaction failed:', error);
            throw new Error('Failed to add invoice items');
        }
    }

    /**
     * UPDATE INVOICE ITEM QUANTITY
     */
    async updateInvoiceItemQuantity(invoiceId: number, itemId: number, newQuantity: number, quantityString: string): Promise<void> {
        const transaction = this.db.transaction(() => {
            try {
                // Get current item
                const currentItem = this.db.prepare('SELECT * FROM invoice_items WHERE id = ?').get(itemId) as InvoiceItem | undefined;
                if (!currentItem) {
                    throw new Error('Invoice item not found');
                }

                // Calculate new total price
                const newTotalPrice = newQuantity * currentItem.unit_price;

                // Update item
                const updateStmt = this.db.prepare(`
                    UPDATE invoice_items 
                    SET quantity = ?, total_price = ?, updated_at = CURRENT_TIMESTAMP
                    WHERE id = ?
                `);
                updateStmt.run(quantityString, newTotalPrice, itemId);

                // Recalculate invoice totals
                this.recalculateInvoiceTotals(invoiceId);

                console.log(`[Backend] Updated item ${itemId} quantity to ${quantityString}, new total: ${newTotalPrice}`);
            } catch (error) {
                console.error('[Backend] Error updating item quantity:', error);
                throw error;
            }
        });

        try {
            transaction();
        } catch (error) {
            console.error('[Backend] Transaction failed:', error);
            throw new Error('Failed to update item quantity');
        }
    }

    /**
     * UPDATE INVOICE ITEM UNIT PRICE
     */
    async updateInvoiceItemUnitPrice(itemId: number, newUnitPrice: number): Promise<void> {
        const transaction = this.db.transaction(() => {
            try {
                // Get current item
                const currentItem = this.db.prepare('SELECT * FROM invoice_items WHERE id = ?').get(itemId) as InvoiceItem | undefined;
                if (!currentItem) {
                    throw new Error('Invoice item not found');
                }

                // Parse quantity to get numeric value
                const quantityMatch = currentItem.quantity.match(/[\d.]+/);
                const numericQuantity = quantityMatch ? parseFloat(quantityMatch[0]) : 1;

                // Calculate new total price
                const newTotalPrice = numericQuantity * newUnitPrice;

                // Update item
                const updateStmt = this.db.prepare(`
                    UPDATE invoice_items 
                    SET unit_price = ?, total_price = ?, updated_at = CURRENT_TIMESTAMP
                    WHERE id = ?
                `);
                updateStmt.run(newUnitPrice, newTotalPrice, itemId);

                // Recalculate invoice totals
                this.recalculateInvoiceTotals(currentItem.invoice_id);

                console.log(`[Backend] Updated item ${itemId} unit price to ${newUnitPrice}, new total: ${newTotalPrice}`);
            } catch (error) {
                console.error('[Backend] Error updating item unit price:', error);
                throw error;
            }
        });

        try {
            transaction();
        } catch (error) {
            console.error('[Backend] Transaction failed:', error);
            throw new Error('Failed to update item unit price');
        }
    }

    /**
     * UPDATE T-IRON ITEM CALCULATION
     */
    async updateTIronItem(itemId: number, data: {
        pieces: number;
        lengthPerPiece: number;
        totalFeet: number;
        unit: string;
        pricePerFoot: number;
        totalPrice: number;
    }): Promise<void> {
        const transaction = this.db.transaction(() => {
            try {
                // Get current item
                const currentItem = this.db.prepare('SELECT * FROM invoice_items WHERE id = ?').get(itemId) as InvoiceItem | undefined;
                if (!currentItem) {
                    throw new Error('Invoice item not found');
                }

                // Update item with T-Iron specific fields
                const updateStmt = this.db.prepare(`
                    UPDATE invoice_items 
                    SET 
                        t_iron_pieces = ?,
                        t_iron_length_per_piece = ?,
                        t_iron_total_feet = ?,
                        t_iron_unit = ?,
                        unit_price = ?,
                        total_price = ?,
                        quantity = ?,
                        updated_at = CURRENT_TIMESTAMP
                    WHERE id = ?
                `);
                updateStmt.run(
                    data.pieces,
                    data.lengthPerPiece,
                    data.totalFeet,
                    data.unit,
                    data.pricePerFoot,
                    data.totalPrice,
                    `${data.totalFeet} ${data.unit}`,
                    itemId
                );

                // Recalculate invoice totals
                this.recalculateInvoiceTotals(currentItem.invoice_id);

                console.log(`[Backend] Updated T-Iron item ${itemId}:`, data);
            } catch (error) {
                console.error('[Backend] Error updating T-Iron item:', error);
                throw error;
            }
        });

        try {
            transaction();
        } catch (error) {
            console.error('[Backend] Transaction failed:', error);
            throw new Error('Failed to update T-Iron item');
        }
    }

    /**
     * REMOVE INVOICE ITEMS
     */
    async removeInvoiceItems(invoiceId: number, itemIds: number[]): Promise<void> {
        const transaction = this.db.transaction(() => {
            try {
                const deleteStmt = this.db.prepare('DELETE FROM invoice_items WHERE id = ?');

                for (const itemId of itemIds) {
                    deleteStmt.run(itemId);
                }

                // Recalculate invoice totals
                this.recalculateInvoiceTotals(invoiceId);

                console.log(`[Backend] Removed ${itemIds.length} items from invoice ${invoiceId}`);
            } catch (error) {
                console.error('[Backend] Error removing invoice items:', error);
                throw error;
            }
        });

        try {
            transaction();
        } catch (error) {
            console.error('[Backend] Transaction failed:', error);
            throw new Error('Failed to remove invoice items');
        }
    }

    /**
     * ADD INVOICE PAYMENT
     */
    async addInvoicePayment(invoiceId: number, paymentData: {
        amount: number;
        payment_method: string;
        notes?: string;
    }): Promise<void> {
        const transaction = this.db.transaction(() => {
            try {
                // Get current invoice
                const invoiceStmt = this.db.prepare('SELECT * FROM invoices WHERE id = ?');
                const invoice = invoiceStmt.get(invoiceId) as Invoice | undefined;
                if (!invoice) {
                    throw new Error('Invoice not found');
                }

                // Update invoice payment
                const newPaymentAmount = invoice.payment_amount + paymentData.amount;
                const newRemainingBalance = invoice.grand_total - newPaymentAmount;

                const updateStmt = this.db.prepare(`
                    UPDATE invoices 
                    SET 
                        payment_amount = ?,
                        remaining_balance = ?,
                        payment_method = ?,
                        updated_at = CURRENT_TIMESTAMP
                    WHERE id = ?
                `);
                updateStmt.run(newPaymentAmount, newRemainingBalance, paymentData.payment_method, invoiceId);

                console.log(`[Backend] Added payment of ${paymentData.amount} to invoice ${invoiceId}`);
            } catch (error) {
                console.error('[Backend] Error adding invoice payment:', error);
                throw error;
            }
        });

        try {
            transaction();
        } catch (error) {
            console.error('[Backend] Transaction failed:', error);
            throw new Error('Failed to add invoice payment');
        }
    }

    /**
     * GET PAYMENT CHANNELS
     */
    getPaymentChannels(): Array<{ id: number; name: string; type: string }> {
        // Return default payment channels
        return [
            { id: 1, name: 'Cash', type: 'cash' },
            { id: 2, name: 'Bank Transfer', type: 'bank' },
            { id: 3, name: 'Cheque', type: 'cheque' },
            { id: 4, name: 'Online Payment', type: 'online' }
        ];
    }

    /**
     * HELPER: Recalculate invoice totals based on items
     */
    private recalculateInvoiceTotals(invoiceId: number): void {
        try {
            // Get all items for this invoice
            const itemsStmt = this.db.prepare('SELECT * FROM invoice_items WHERE invoice_id = ? ORDER BY id');
            const items = itemsStmt.all(invoiceId) as InvoiceItem[];

            // Calculate new subtotal
            const newSubtotal = items.reduce((sum: number, item: InvoiceItem) => sum + item.total_price, 0);

            // Get current invoice for discount
            const invoiceStmt = this.db.prepare('SELECT * FROM invoices WHERE id = ?');
            const invoice = invoiceStmt.get(invoiceId) as Invoice | undefined;
            if (!invoice) return;

            // Recalculate grand total (subtotal - discount_amount)
            const newGrandTotal = newSubtotal - invoice.discount_amount;
            const newRemainingBalance = newGrandTotal - invoice.payment_amount;

            // Update invoice
            const updateStmt = this.db.prepare(`
                UPDATE invoices 
                SET 
                    subtotal = ?,
                    grand_total = ?,
                    remaining_balance = ?,
                    updated_at = CURRENT_TIMESTAMP
                WHERE id = ?
            `);
            updateStmt.run(newSubtotal, newGrandTotal, newRemainingBalance, invoiceId);

            console.log(`[Backend] Recalculated totals for invoice ${invoiceId}: subtotal=${newSubtotal}, grand_total=${newGrandTotal}`);
        } catch (error) {
            console.error('[Backend] Error recalculating invoice totals:', error);
            throw error;
        }
    }
}

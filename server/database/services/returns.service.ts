/**
 * BACKEND - Returns Database Service
 * Production-level database operations for returns
 */

import type { Database } from 'better-sqlite3';

// ============================================
// TYPE DEFINITIONS
// ============================================

export interface Return {
    id: number;
    customer_id: number;
    customer_name: string;
    return_number: string;
    original_invoice_id?: number | null;
    original_invoice_number?: string | null;
    total_amount: number;
    notes?: string | null;
    date: string;
    time?: string | null;
    created_by: string;
    created_at: string;
    updated_at: string;
}

export interface ReturnItem {
    id: number;
    return_id: number;
    original_invoice_item_id?: number | null;
    product_id?: number | null;
    product_name: string;
    quantity: string;
    unit?: string | null;
    unit_type?: string | null;
    unit_price: number;
    total_price: number;
    return_quantity?: number | null;
    reason?: string | null;
    created_at: string;
}

export interface CreateReturnData {
    customer_id: number;
    customer_name: string;
    original_invoice_id?: number;
    original_invoice_number?: string;
    total_amount: number;
    notes?: string;
    created_by?: string;
    items: CreateReturnItemData[];
}

export interface CreateReturnItemData {
    original_invoice_item_id?: number;
    product_id?: number;
    product_name: string;
    quantity: string;
    unit?: string;
    unit_type?: string;
    unit_price: number;
    total_price: number;
    return_quantity?: number;
    reason?: string;
}

export interface ReturnFilters {
    customer_id?: number;
    original_invoice_id?: number;
    from_date?: string;
    to_date?: string;
}

export interface ReturnWithItems extends Return {
    items: ReturnItem[];
}

// ============================================
// RETURNS SERVICE CLASS
// ============================================

export class ReturnsService {
    private db: Database;

    constructor(db: Database) {
        this.db = db;
    }

    /**
     * GET ALL RETURNS with optional filters
     */
    async getReturns(filters: ReturnFilters = {}): Promise<Return[]> {
        try {
            let query = 'SELECT * FROM returns WHERE 1=1';
            const params: any[] = [];

            if (filters.customer_id) {
                query += ' AND customer_id = ?';
                params.push(filters.customer_id);
            }

            if (filters.original_invoice_id) {
                query += ' AND original_invoice_id = ?';
                params.push(filters.original_invoice_id);
            }

            if (filters.from_date) {
                query += ' AND date >= ?';
                params.push(filters.from_date);
            }

            if (filters.to_date) {
                query += ' AND date <= ?';
                params.push(filters.to_date);
            }

            query += ' ORDER BY date DESC, time DESC, created_at DESC';

            const stmt = this.db.prepare(query);
            const returns = stmt.all(...params) as Return[];
            return returns;
        } catch (error) {
            console.error('[Backend] Error fetching returns:', error);
            throw new Error('Failed to fetch returns');
        }
    }

    /**
     * GET RETURN BY ID
     */
    async getReturnById(id: number): Promise<Return | null> {
        try {
            const stmt = this.db.prepare('SELECT * FROM returns WHERE id = ?');
            const returnData = stmt.get(id) as Return | undefined;
            return returnData || null;
        } catch (error) {
            console.error('[Backend] Error fetching return:', error);
            throw new Error('Failed to fetch return');
        }
    }

    /**
     * GET RETURN ITEMS
     */
    async getReturnItems(returnId: number): Promise<ReturnItem[]> {
        try {
            const stmt = this.db.prepare('SELECT * FROM return_items WHERE return_id = ? ORDER BY id');
            const items = stmt.all(returnId) as ReturnItem[];
            return items;
        } catch (error) {
            console.error('[Backend] Error fetching return items:', error);
            throw new Error('Failed to fetch return items');
        }
    }

    /**
     * GET RETURN WITH ITEMS
     */
    async getReturnWithItems(id: number): Promise<ReturnWithItems | null> {
        try {
            const returnData = await this.getReturnById(id);
            if (!returnData) return null;

            const items = await this.getReturnItems(id);

            return {
                ...returnData,
                items
            };
        } catch (error) {
            console.error('[Backend] Error fetching return with items:', error);
            throw new Error('Failed to fetch return details');
        }
    }

    /**
     * CREATE RETURN (with transaction support)
     */
    async createReturn(data: CreateReturnData): Promise<Return> {
        const transaction = this.db.transaction(() => {
            try {
                // Generate return number
                const returnNumber = this.generateReturnNumber();

                // Get current date and time
                const now = new Date();
                const date = now.toISOString().split('T')[0];
                const time = now.toLocaleTimeString('en-PK', {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true
                });

                // 1. Insert return record
                const returnStmt = this.db.prepare(`
                    INSERT INTO returns (
                        customer_id, customer_name, return_number,
                        original_invoice_id, original_invoice_number,
                        total_amount, notes, date, time, created_by
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                `);

                const returnResult = returnStmt.run(
                    data.customer_id,
                    data.customer_name,
                    returnNumber,
                    data.original_invoice_id || null,
                    data.original_invoice_number || null,
                    data.total_amount,
                    data.notes || null,
                    date,
                    time,
                    data.created_by || 'system'
                );

                const returnId = returnResult.lastInsertRowid as number;

                // 2. Insert return items
                const itemStmt = this.db.prepare(`
                    INSERT INTO return_items (
                        return_id, original_invoice_item_id, product_id,
                        product_name, quantity, unit, unit_type,
                        unit_price, total_price, return_quantity, reason
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                `);

                for (const item of data.items) {
                    itemStmt.run(
                        returnId,
                        item.original_invoice_item_id || null,
                        item.product_id || null,
                        item.product_name,
                        item.quantity,
                        item.unit || null,
                        item.unit_type || null,
                        item.unit_price,
                        item.total_price,
                        item.return_quantity || null,
                        item.reason || null
                    );
                }

                // 3. Get the created return
                const stmt = this.db.prepare('SELECT * FROM returns WHERE id = ?');
                const createdReturn = stmt.get(returnId) as Return;

                console.log(`[Backend] Created return ${returnNumber} with ${data.items.length} items`);
                return createdReturn;
            } catch (error) {
                console.error('[Backend] Error in createReturn transaction:', error);
                throw error;
            }
        });

        try {
            return transaction();
        } catch (error) {
            console.error('[Backend] Transaction failed:', error);
            throw new Error('Failed to create return');
        }
    }

    /**
     * GET RETURNABLE QUANTITY for an invoice item
     */
    async getReturnableQuantity(invoiceItemId: number): Promise<{
        original_quantity: number;
        returned_quantity: number;
        returnable_quantity: number;
    }> {
        try {
            // Get original invoice item
            const itemStmt = this.db.prepare('SELECT quantity FROM invoice_items WHERE id = ?');
            const item = itemStmt.get(invoiceItemId) as { quantity: string } | undefined;

            if (!item) {
                throw new Error('Invoice item not found');
            }

            // Parse original quantity
            const quantityMatch = item.quantity.match(/[\d.]+/);
            const originalQuantity = quantityMatch ? parseFloat(quantityMatch[0]) : 0;

            // Get total returned quantity for this item
            const returnStmt = this.db.prepare(`
                SELECT SUM(return_quantity) as total_returned
                FROM return_items
                WHERE original_invoice_item_id = ?
            `);
            const returnData = returnStmt.get(invoiceItemId) as { total_returned: number | null } | undefined;
            const returnedQuantity = returnData?.total_returned || 0;

            // Calculate returnable quantity
            const returnableQuantity = originalQuantity - returnedQuantity;

            return {
                original_quantity: originalQuantity,
                returned_quantity: returnedQuantity,
                returnable_quantity: Math.max(0, returnableQuantity)
            };
        } catch (error) {
            console.error('[Backend] Error calculating returnable quantity:', error);
            throw new Error('Failed to calculate returnable quantity');
        }
    }

    /**
     * HELPER: Generate return number
     */
    private generateReturnNumber(): string {
        try {
            const now = new Date();
            const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
            const prefix = `RET-${dateStr}`;

            // Get the count of returns created today
            const stmt = this.db.prepare(`
                SELECT COUNT(*) as count 
                FROM returns 
                WHERE return_number LIKE ?
            `);
            const result = stmt.get(`${prefix}%`) as { count: number } | undefined;
            const count = (result?.count || 0) + 1;

            return `${prefix}-${String(count).padStart(4, '0')}`;
        } catch (error) {
            console.error('[Backend] Error generating return number:', error);
            // Fallback to timestamp-based number
            return `RET-${Date.now()}`;
        }
    }
}

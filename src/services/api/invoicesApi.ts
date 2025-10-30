/**
 * Invoices API Service
 * Frontend API layer for invoices - communicates with backend via HTTP
 * 
 * This service makes HTTP calls to the backend server API.
 * Backend server must be running on http://localhost:3001
 * 
 * Start backend: npm run server:dev
 * 
 * API Endpoints:
 * - GET    /api/invoices                - Get all invoices with optional filters
 * - GET    /api/invoices/statistics     - Get invoice statistics
 * - GET    /api/invoices/:id            - Get single invoice by ID
 * - GET    /api/invoices/:id/details    - Get invoice with items
 * - GET    /api/invoices/:id/items      - Get invoice items only
 * - POST   /api/invoices                - Create new invoice
 * - PUT    /api/invoices/:id            - Update existing invoice
 * - DELETE /api/invoices/:id            - Soft delete invoice
 * - DELETE /api/invoices/:id/permanent  - Permanently delete invoice
 */

import type {
    InvoicesResponse,
    InvoiceResponse,
    InvoiceDetailsResponse,
    InvoiceItemsResponse,
    DeleteInvoiceResponse,
    InvoiceStatsResponse,
    GetInvoicesRequest,
    CreateInvoiceRequest,
    UpdateInvoiceRequest,
    ApiError
} from '../../types/api';

/**
 * Base API configuration
 * Backend server URL - configure via environment variable or use default
 */
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

/**
 * API Client helper function
 * Makes HTTP calls to backend server
 */
async function apiClient<T>(
    endpoint: string,
    options?: RequestInit
): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;

    try {
        const response = await fetch(url, {
            headers: {
                'Content-Type': 'application/json',
                ...options?.headers
            },
            ...options
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({
                message: `HTTP ${response.status}: ${response.statusText}`
            }));
            throw new Error(error.message || 'API request failed');
        }

        return response.json();
    } catch (error) {
        console.error('[API Client] Request failed:', { url, error });

        // Check if backend server is running
        if (error instanceof TypeError && error.message.includes('fetch')) {
            throw new Error('Cannot connect to backend server. Make sure it\'s running: npm run server:dev');
        }

        throw error;
    }
}

// ============================================
// INVOICES API FUNCTIONS
// ============================================

/**
 * Get all invoices with optional filters
 * Backend endpoint: GET /api/invoices?search=...&customer_id=...&status=...
 */
export async function getInvoices(
    params: GetInvoicesRequest = {}
): Promise<InvoicesResponse> {
    try {
        // Build query string from params
        const queryParams = new URLSearchParams();
        if (params.search) queryParams.append('search', params.search);
        if (params.customer_id) queryParams.append('customer_id', params.customer_id.toString());
        if (params.status) queryParams.append('status', params.status);
        if (params.start_date) queryParams.append('start_date', params.start_date);
        if (params.end_date) queryParams.append('end_date', params.end_date);
        if (params.payment_status) queryParams.append('payment_status', params.payment_status);
        if (params.limit) queryParams.append('limit', params.limit.toString());
        if (params.offset) queryParams.append('offset', params.offset.toString());
        if (params.orderBy) queryParams.append('orderBy', params.orderBy);
        if (params.orderDirection) queryParams.append('orderDirection', params.orderDirection);

        const queryString = queryParams.toString();
        const endpoint = queryString ? `/api/invoices?${queryString}` : '/api/invoices';

        return await apiClient<InvoicesResponse>(endpoint, { method: 'GET' });
    } catch (error) {
        console.error('API Error - getInvoices:', error);
        return {
            success: false,
            data: [],
            error: 'Failed to fetch invoices',
            message: error instanceof Error ? error.message : 'Unknown error'
        } as any;
    }
}

/**
 * Get a single invoice by ID
 * Backend endpoint: GET /api/invoices/:id
 */
export async function getInvoice(id: number): Promise<InvoiceResponse> {
    try {
        return await apiClient<InvoiceResponse>(`/api/invoices/${id}`, { method: 'GET' });
    } catch (error) {
        console.error('API Error - getInvoice:', error);
        return {
            success: false,
            data: null,
            error: 'Failed to fetch invoice',
            message: error instanceof Error ? error.message : 'Unknown error'
        } as any;
    }
}

/**
 * Get invoice with all items
 * Backend endpoint: GET /api/invoices/:id/details
 */
export async function getInvoiceDetails(id: number): Promise<InvoiceDetailsResponse> {
    try {
        return await apiClient<InvoiceDetailsResponse>(`/api/invoices/${id}/details`, { method: 'GET' });
    } catch (error) {
        console.error('API Error - getInvoiceDetails:', error);
        return {
            success: false,
            data: null,
            error: 'Failed to fetch invoice details',
            message: error instanceof Error ? error.message : 'Unknown error'
        } as any;
    }
}

/**
 * Get invoice items only
 * Backend endpoint: GET /api/invoices/:id/items
 */
export async function getInvoiceItems(id: number): Promise<InvoiceItemsResponse> {
    try {
        return await apiClient<InvoiceItemsResponse>(`/api/invoices/${id}/items`, { method: 'GET' });
    } catch (error) {
        console.error('API Error - getInvoiceItems:', error);
        return {
            success: false,
            data: [],
            error: 'Failed to fetch invoice items',
            message: error instanceof Error ? error.message : 'Unknown error'
        } as any;
    }
}

/**
 * Create a new invoice
 * Backend endpoint: POST /api/invoices
 */
export async function createInvoice(
    invoiceData: CreateInvoiceRequest
): Promise<InvoiceResponse> {
    try {
        return await apiClient<InvoiceResponse>('/api/invoices', {
            method: 'POST',
            body: JSON.stringify(invoiceData)
        });
    } catch (error) {
        console.error('API Error - createInvoice:', error);
        return {
            success: false,
            data: null,
            error: 'Failed to create invoice',
            message: error instanceof Error ? error.message : 'Unknown error'
        } as any;
    }
}

/**
 * Update an existing invoice
 * Backend endpoint: PUT /api/invoices/:id
 */
export async function updateInvoice(
    invoiceData: UpdateInvoiceRequest
): Promise<InvoiceResponse> {
    try {
        const { id, ...updateData } = invoiceData;
        return await apiClient<InvoiceResponse>(`/api/invoices/${id}`, {
            method: 'PUT',
            body: JSON.stringify(updateData)
        });
    } catch (error) {
        console.error('API Error - updateInvoice:', error);
        return {
            success: false,
            data: null,
            error: 'Failed to update invoice',
            message: error instanceof Error ? error.message : 'Unknown error'
        } as any;
    }
}

/**
 * Delete an invoice (soft delete - marks as deleted)
 * Backend endpoint: DELETE /api/invoices/:id
 */
export async function deleteInvoice(id: number): Promise<DeleteInvoiceResponse> {
    try {
        return await apiClient<DeleteInvoiceResponse>(`/api/invoices/${id}`, {
            method: 'DELETE'
        });
    } catch (error) {
        console.error('API Error - deleteInvoice:', error);
        return {
            success: false,
            error: 'Failed to delete invoice',
            message: error instanceof Error ? error.message : 'Unknown error'
        } as ApiError as DeleteInvoiceResponse;
    }
}

/**
 * Permanently delete an invoice from database
 * Backend endpoint: DELETE /api/invoices/:id/permanent
 * WARNING: This permanently removes the invoice and all its items
 */
export async function permanentlyDeleteInvoice(id: number): Promise<DeleteInvoiceResponse> {
    try {
        return await apiClient<DeleteInvoiceResponse>(`/api/invoices/${id}/permanent`, {
            method: 'DELETE'
        });
    } catch (error) {
        console.error('API Error - permanentlyDeleteInvoice:', error);
        return {
            success: false,
            error: 'Failed to permanently delete invoice',
            message: error instanceof Error ? error.message : 'Unknown error'
        } as ApiError as DeleteInvoiceResponse;
    }
}

/**
 * Get invoice statistics
 * Backend endpoint: GET /api/invoices/statistics
 */
export async function getInvoiceStats(): Promise<InvoiceStatsResponse> {
    try {
        return await apiClient<InvoiceStatsResponse>('/api/invoices/statistics', {
            method: 'GET'
        });
    } catch (error) {
        console.error('API Error - getInvoiceStats:', error);
        return {
            success: false,
            data: {
                total: 0,
                active: 0,
                cancelled: 0,
                deleted: 0,
                totalRevenue: 0,
                totalOutstanding: 0,
                totalPaid: 0
            },
            error: 'Failed to fetch invoice statistics',
            message: error instanceof Error ? error.message : 'Unknown error'
        } as any;
    }
}

/**
 * Add items to an invoice
 */
export async function addInvoiceItems(invoiceId: number, items: any[]): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
        const response = await fetch(`${API_BASE_URL}/invoices/${invoiceId}/items`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ items })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to add invoice items');
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('API Error - addInvoiceItems:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Failed to add invoice items'
        };
    }
}

/**
 * Update invoice item quantity
 */
export async function updateInvoiceItemQuantity(invoiceId: number, itemId: number, quantity: number, quantityString: string): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
        const response = await fetch(`${API_BASE_URL}/invoices/${invoiceId}/items/${itemId}/quantity`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ quantity, quantityString })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to update item quantity');
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('API Error - updateInvoiceItemQuantity:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Failed to update item quantity'
        };
    }
}

/**
 * Update invoice item unit price
 */
export async function updateInvoiceItemUnitPrice(itemId: number, unitPrice: number): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
        const response = await fetch(`${API_BASE_URL}/invoices/0/items/${itemId}/price`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ unitPrice })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to update item unit price');
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('API Error - updateInvoiceItemUnitPrice:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Failed to update item unit price'
        };
    }
}

/**
 * Update T-Iron item calculation
 */
export async function updateTIronItem(itemId: number, data: {
    pieces: number;
    lengthPerPiece: number;
    totalFeet: number;
    unit: string;
    pricePerFoot: number;
    totalPrice: number;
}): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
        const response = await fetch(`${API_BASE_URL}/invoices/0/items/${itemId}/t-iron`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to update T-Iron item');
        }

        const responseData = await response.json();
        return responseData;
    } catch (error) {
        console.error('API Error - updateTIronItem:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Failed to update T-Iron item'
        };
    }
}

/**
 * Remove items from an invoice
 */
export async function removeInvoiceItems(invoiceId: number, itemIds: number[]): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
        const response = await fetch(`${API_BASE_URL}/invoices/${invoiceId}/items`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ itemIds })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to remove invoice items');
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('API Error - removeInvoiceItems:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Failed to remove invoice items'
        };
    }
}

/**
 * Add payment to an invoice
 */
export async function addInvoicePayment(invoiceId: number, paymentData: {
    amount: number;
    payment_method: string;
    notes?: string;
}): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
        const response = await fetch(`${API_BASE_URL}/invoices/${invoiceId}/payments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(paymentData)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to add payment');
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('API Error - addInvoicePayment:', error);
        return {
            success: false,
            error: error instanceof Error ? error.message : 'Failed to add payment'
        };
    }
}

/**
 * Get payment channels
 */
export async function getPaymentChannels(): Promise<{ success: boolean; data?: any[]; error?: string }> {
    try {
        const response = await fetch(`${API_BASE_URL}/invoices/payment-channels`);

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to fetch payment channels');
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('API Error - getPaymentChannels:', error);
        return {
            success: false,
            data: [
                { id: 1, name: 'Cash', type: 'cash' },
                { id: 2, name: 'Bank Transfer', type: 'bank' }
            ],
            error: error instanceof Error ? error.message : 'Failed to fetch payment channels'
        };
    }
}

// ============================================
// EXPORT API NAMESPACE
// ============================================
// EXPORT API NAMESPACE
// ============================================

export const invoicesApi = {
    getInvoices,
    getInvoice,
    getInvoiceDetails,
    getInvoiceItems,
    createInvoice,
    updateInvoice,
    deleteInvoice,
    permanentlyDeleteInvoice,
    getInvoiceStats,
    addInvoiceItems,
    updateInvoiceItemQuantity,
    updateInvoiceItemUnitPrice,
    updateTIronItem,
    removeInvoiceItems,
    addInvoicePayment,
    getPaymentChannels
};
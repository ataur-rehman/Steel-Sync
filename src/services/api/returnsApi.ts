/**
 * Returns API Service
 * Frontend API layer for returns - communicates with backend via HTTP
 * 
 * This service makes HTTP calls to the backend server API.
 * Backend server must be running on http://localhost:3001
 * 
 * Start backend: npm run server:dev
 * 
 * API Endpoints:
 * - GET    /api/returns                           - Get all returns with optional filters
 * - GET    /api/returns/:id                       - Get single return by ID
 * - GET    /api/returns/:id/details                - Get return with items
 * - POST   /api/returns                           - Create new return
 * - GET    /api/returns/invoice-items/:itemId/returnable - Get returnable quantity
 */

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

export interface ReturnWithItems extends Return {
    items: ReturnItem[];
}

export interface CreateReturnRequest {
    customer_id: number;
    customer_name: string;
    original_invoice_id?: number;
    original_invoice_number?: string;
    total_amount: number;
    notes?: string;
    created_by?: string;
    items: Array<{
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
    }>;
}

export interface GetReturnsRequest {
    customer_id?: number;
    original_invoice_id?: number;
    from_date?: string;
    to_date?: string;
}

export interface ReturnsResponse {
    success: boolean;
    data: Return[];
    count?: number;
    error?: string;
    message?: string;
}

export interface ReturnResponse {
    success: boolean;
    data: Return | null;
    error?: string;
    message?: string;
}

export interface ReturnDetailsResponse {
    success: boolean;
    data: ReturnWithItems | null;
    error?: string;
    message?: string;
}

export interface ReturnableQuantityResponse {
    success: boolean;
    data: {
        original_quantity: number;
        returned_quantity: number;
        returnable_quantity: number;
    };
    error?: string;
    message?: string;
}

// ============================================
// RETURNS API FUNCTIONS
// ============================================

/**
 * Get all returns with optional filters
 * Backend endpoint: GET /api/returns?customer_id=...&original_invoice_id=...
 */
export async function getReturns(
    params: GetReturnsRequest = {}
): Promise<ReturnsResponse> {
    try {
        // Build query string from params
        const queryParams = new URLSearchParams();
        if (params.customer_id) queryParams.append('customer_id', params.customer_id.toString());
        if (params.original_invoice_id) queryParams.append('original_invoice_id', params.original_invoice_id.toString());
        if (params.from_date) queryParams.append('from_date', params.from_date);
        if (params.to_date) queryParams.append('to_date', params.to_date);

        const queryString = queryParams.toString();
        const endpoint = queryString ? `/api/returns?${queryString}` : '/api/returns';

        return await apiClient<ReturnsResponse>(endpoint, { method: 'GET' });
    } catch (error) {
        console.error('API Error - getReturns:', error);
        return {
            success: false,
            data: [],
            error: 'Failed to fetch returns',
            message: error instanceof Error ? error.message : 'Unknown error'
        };
    }
}

/**
 * Get a single return by ID
 * Backend endpoint: GET /api/returns/:id
 */
export async function getReturn(id: number): Promise<ReturnResponse> {
    try {
        return await apiClient<ReturnResponse>(`/api/returns/${id}`, { method: 'GET' });
    } catch (error) {
        console.error('API Error - getReturn:', error);
        return {
            success: false,
            data: null,
            error: 'Failed to fetch return',
            message: error instanceof Error ? error.message : 'Unknown error'
        };
    }
}

/**
 * Get return with all items
 * Backend endpoint: GET /api/returns/:id/details
 */
export async function getReturnDetails(id: number): Promise<ReturnDetailsResponse> {
    try {
        return await apiClient<ReturnDetailsResponse>(`/api/returns/${id}/details`, { method: 'GET' });
    } catch (error) {
        console.error('API Error - getReturnDetails:', error);
        return {
            success: false,
            data: null,
            error: 'Failed to fetch return details',
            message: error instanceof Error ? error.message : 'Unknown error'
        };
    }
}

/**
 * Create a new return
 * Backend endpoint: POST /api/returns
 */
export async function createReturn(
    returnData: CreateReturnRequest
): Promise<ReturnResponse> {
    try {
        return await apiClient<ReturnResponse>('/api/returns', {
            method: 'POST',
            body: JSON.stringify(returnData)
        });
    } catch (error) {
        console.error('API Error - createReturn:', error);
        return {
            success: false,
            data: null,
            error: 'Failed to create return',
            message: error instanceof Error ? error.message : 'Unknown error'
        };
    }
}

/**
 * Get returnable quantity for an invoice item
 * Backend endpoint: GET /api/returns/invoice-items/:itemId/returnable
 */
export async function getReturnableQuantity(itemId: number): Promise<ReturnableQuantityResponse> {
    try {
        return await apiClient<ReturnableQuantityResponse>(
            `/api/returns/invoice-items/${itemId}/returnable`,
            { method: 'GET' }
        );
    } catch (error) {
        console.error('API Error - getReturnableQuantity:', error);
        return {
            success: false,
            data: {
                original_quantity: 0,
                returned_quantity: 0,
                returnable_quantity: 0
            },
            error: 'Failed to fetch returnable quantity',
            message: error instanceof Error ? error.message : 'Unknown error'
        };
    }
}

// ============================================
// EXPORT API NAMESPACE
// ============================================

export const returnsApi = {
    getReturns,
    getReturn,
    getReturnDetails,
    createReturn,
    getReturnableQuantity
};

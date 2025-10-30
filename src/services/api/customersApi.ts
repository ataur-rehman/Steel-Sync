/**
 * Customers API Service
 * Frontend API layer for customers - communicates with backend via HTTP
 * 
 * This service makes HTTP calls to the backend server API.
 * Backend server must be running on http://localhost:3001
 * 
 * Start backend: npm run server:dev
 * 
 * API Endpoints:
 * - GET    /api/customers              - Get all customers with optional filters
 * - GET    /api/customers/:id          - Get single customer by ID
 * - POST   /api/customers              - Create new customer
 * - PUT    /api/customers/:id          - Update existing customer
 * - DELETE /api/customers/:id          - Soft delete customer
 * - DELETE /api/customers/:id/permanent - Permanently delete customer
 * - GET    /api/customers/stats        - Get customer statistics
 */

import type {
    CustomersResponse,
    CustomerResponse,
    DeleteCustomerResponse,
    CustomerStatsResponse,
    GetCustomersRequest,
    CreateCustomerRequest,
    UpdateCustomerRequest,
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
// CUSTOMERS API FUNCTIONS
// ============================================

/**
 * Get all customers with optional filters
 * Backend endpoint: GET /api/customers?search=...&balanceFilter=...
 */
export async function getCustomers(
    params: GetCustomersRequest = {}
): Promise<CustomersResponse> {
    try {
        // Build query string from params
        const queryParams = new URLSearchParams();
        if (params.search) queryParams.append('search', params.search);
        if (params.balanceFilter) queryParams.append('balanceFilter', params.balanceFilter);
        if (params.status) queryParams.append('status', params.status);
        if (params.limit) queryParams.append('limit', params.limit.toString());
        if (params.offset) queryParams.append('offset', params.offset.toString());
        if (params.orderBy) queryParams.append('orderBy', params.orderBy);
        if (params.orderDirection) queryParams.append('orderDirection', params.orderDirection);

        const queryString = queryParams.toString();
        const endpoint = queryString ? `/api/customers?${queryString}` : '/api/customers';

        return await apiClient<CustomersResponse>(endpoint, { method: 'GET' });
    } catch (error) {
        console.error('API Error - getCustomers:', error);
        return {
            success: false,
            data: [],
            error: 'Failed to fetch customers',
            message: error instanceof Error ? error.message : 'Unknown error'
        } as any;
    }
}

/**
 * Get a single customer by ID
 * Backend endpoint: GET /api/customers/:id
 */
export async function getCustomer(id: number): Promise<CustomerResponse> {
    try {
        return await apiClient<CustomerResponse>(`/api/customers/${id}`, { method: 'GET' });
    } catch (error) {
        console.error('API Error - getCustomer:', error);
        return {
            success: false,
            data: null,
            error: 'Failed to fetch customer',
            message: error instanceof Error ? error.message : 'Unknown error'
        } as any;
    }
}

/**
 * Create a new customer
 * Backend endpoint: POST /api/customers
 */
export async function createCustomer(
    customerData: CreateCustomerRequest
): Promise<CustomerResponse> {
    try {
        return await apiClient<CustomerResponse>('/api/customers', {
            method: 'POST',
            body: JSON.stringify(customerData)
        });
    } catch (error) {
        console.error('API Error - createCustomer:', error);
        return {
            success: false,
            data: null,
            error: 'Failed to create customer',
            message: error instanceof Error ? error.message : 'Unknown error'
        } as any;
    }
}

/**
 * Update an existing customer
 * Backend endpoint: PUT /api/customers/:id
 */
export async function updateCustomer(
    customerData: UpdateCustomerRequest
): Promise<CustomerResponse> {
    try {
        const { id, ...updateData } = customerData;
        return await apiClient<CustomerResponse>(`/api/customers/${id}`, {
            method: 'PUT',
            body: JSON.stringify(updateData)
        });
    } catch (error) {
        console.error('API Error - updateCustomer:', error);
        return {
            success: false,
            data: null,
            error: 'Failed to update customer',
            message: error instanceof Error ? error.message : 'Unknown error'
        } as any;
    }
}

/**
 * Delete a customer (soft delete - marks as inactive)
 * Backend endpoint: DELETE /api/customers/:id
 */
export async function deleteCustomer(id: number): Promise<DeleteCustomerResponse> {
    try {
        return await apiClient<DeleteCustomerResponse>(`/api/customers/${id}`, {
            method: 'DELETE'
        });
    } catch (error) {
        console.error('API Error - deleteCustomer:', error);
        return {
            success: false,
            error: 'Failed to delete customer',
            message: error instanceof Error ? error.message : 'Unknown error'
        } as ApiError as DeleteCustomerResponse;
    }
}

/**
 * Permanently delete a customer from database
 * Backend endpoint: DELETE /api/customers/:id/permanent
 * WARNING: This permanently removes the customer
 */
export async function permanentlyDeleteCustomer(id: number): Promise<DeleteCustomerResponse> {
    try {
        return await apiClient<DeleteCustomerResponse>(`/api/customers/${id}/permanent`, {
            method: 'DELETE'
        });
    } catch (error) {
        console.error('API Error - permanentlyDeleteCustomer:', error);
        return {
            success: false,
            error: 'Failed to permanently delete customer',
            message: error instanceof Error ? error.message : 'Unknown error'
        } as ApiError as DeleteCustomerResponse;
    }
}

/**
 * Get customer statistics
 * Backend endpoint: GET /api/customers/stats
 */
export async function getCustomerStats(): Promise<CustomerStatsResponse> {
    try {
        return await apiClient<CustomerStatsResponse>('/api/customers/stats', {
            method: 'GET'
        });
    } catch (error) {
        console.error('API Error - getCustomerStats:', error);
        return {
            success: false,
            data: {
                total: 0,
                active: 0,
                inactive: 0,
                withOutstanding: 0,
                totalOutstanding: 0
            },
            error: 'Failed to fetch customer statistics',
            message: error instanceof Error ? error.message : 'Unknown error'
        } as any;
    }
}

// ============================================
// EXPORT API NAMESPACE
// ============================================

export const customersApi = {
    getCustomers,
    getCustomer,
    createCustomer,
    updateCustomer,
    deleteCustomer,
    permanentlyDeleteCustomer,
    getCustomerStats
};

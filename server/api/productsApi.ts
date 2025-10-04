/**
 * Products API Service
 * Frontend API layer for products - communicates with backend via HTTP
 * 
 * This service makes HTTP calls to the backend server API.
 * Backend server must be running on http://localhost:3001
 * 
 * Start backend: npm run server:dev
 * 
 * API Endpoints:
 * - GET    /api/products              - Get all products with optional filters
 * - GET    /api/products/:id          - Get single product by ID
 * - POST   /api/products              - Create new product
 * - PUT    /api/products/:id          - Update existing product
 * - DELETE /api/products/:id          - Delete product
 * - GET    /api/products/categories   - Get list of product categories
 */

import type {
    ProductsResponse,
    ProductResponse,
    DeleteProductResponse,
    CategoriesResponse,
    GetProductsRequest,
    CreateProductRequest,
    UpdateProductRequest,
    ApiError
} from '../../src/types/api';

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
// PRODUCTS API FUNCTIONS
// ============================================

/**
 * Get all products with optional filters
 * Backend endpoint: GET /api/products?search=...&category=...
 */
export async function getProducts(
    params: GetProductsRequest = {}
): Promise<ProductsResponse> {
    try {
        // Build query string from params
        const queryParams = new URLSearchParams();
        if (params.search) queryParams.append('search', params.search);
        if (params.category) queryParams.append('category', params.category);

        const queryString = queryParams.toString();
        const endpoint = queryString ? `/api/products?${queryString}` : '/api/products';

        return await apiClient<ProductsResponse>(endpoint, { method: 'GET' });
    } catch (error) {
        console.error('API Error - getProducts:', error);
        return {
            success: false,
            data: [],
            error: 'Failed to fetch products',
            message: error instanceof Error ? error.message : 'Unknown error'
        } as any;
    }
}

/**
 * Get a single product by ID
 * Backend endpoint: GET /api/products/:id
 */
export async function getProduct(id: number): Promise<ProductResponse> {
    try {
        return await apiClient<ProductResponse>(`/api/products/${id}`, { method: 'GET' });
    } catch (error) {
        console.error('API Error - getProduct:', error);
        return {
            success: false,
            data: null,
            error: 'Failed to fetch product',
            message: error instanceof Error ? error.message : 'Unknown error'
        } as any;
    }
}

/**
 * Create a new product
 * Backend endpoint: POST /api/products
 */
export async function createProduct(
    productData: CreateProductRequest
): Promise<ProductResponse> {
    try {
        return await apiClient<ProductResponse>('/api/products', {
            method: 'POST',
            body: JSON.stringify(productData)
        });
    } catch (error) {
        console.error('API Error - createProduct:', error);
        return {
            success: false,
            data: null,
            error: 'Failed to create product',
            message: error instanceof Error ? error.message : 'Unknown error'
        } as any;
    }
}

/**
 * Update an existing product
 * Backend endpoint: PUT /api/products/:id
 */
export async function updateProduct(
    productData: UpdateProductRequest
): Promise<ProductResponse> {
    try {
        const { id, ...updateData } = productData;
        return await apiClient<ProductResponse>(`/api/products/${id}`, {
            method: 'PUT',
            body: JSON.stringify(updateData)
        });
    } catch (error) {
        console.error('API Error - updateProduct:', error);
        return {
            success: false,
            data: null,
            error: 'Failed to update product',
            message: error instanceof Error ? error.message : 'Unknown error'
        } as any;
    }
}

/**
 * Delete a product (soft delete)
 * Backend endpoint: DELETE /api/products/:id
 */
export async function deleteProduct(id: number): Promise<DeleteProductResponse> {
    try {
        return await apiClient<DeleteProductResponse>(`/api/products/${id}`, {
            method: 'DELETE'
        });
    } catch (error) {
        console.error('API Error - deleteProduct:', error);
        return {
            success: false,
            error: 'Failed to delete product',
            message: error instanceof Error ? error.message : 'Unknown error'
        } as ApiError as DeleteProductResponse;
    }
}

/**
 * Get all product categories
 * Backend endpoint: GET /api/products/categories
 */
export async function getProductCategories(): Promise<CategoriesResponse> {
    try {
        return await apiClient<CategoriesResponse>('/api/products/categories', {
            method: 'GET'
        });
    } catch (error) {
        console.error('API Error - getProductCategories:', error);
        return {
            success: false,
            data: [],
            error: 'Failed to fetch categories',
            message: error instanceof Error ? error.message : 'Unknown error'
        } as any;
    }
}

// ============================================
// EXPORT API NAMESPACE
// ============================================

export const productsApi = {
    getProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    getProductCategories
};

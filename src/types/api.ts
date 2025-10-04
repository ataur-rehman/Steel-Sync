/**
 * API Types for Frontend-Backend Communication
 * These types define the contract between frontend and backend
 */

// ============================================
// PRODUCTS API TYPES
// ============================================

export interface Product {
    id: number;
    name: string;
    category: string;
    unit_type: string;
    unit: string;
    rate_per_unit: number;
    min_stock_alert: string;
    size?: string;
    grade?: string;
    status: 'active' | 'inactive';
    current_stock: string;  // Changed from number to string to match database
    stock_value: number;
    track_inventory: number;
    created_at: string;
    updated_at: string;
    // Calculated fields (should come from backend API)
    is_low_stock?: boolean;  // Backend calculates low stock status
    formatted_stock?: string;  // Backend provides formatted stock display
}

export interface ProductsResponse {
    success: boolean;
    data: Product[];
    total?: number;
    message?: string;
}

export interface ProductResponse {
    success: boolean;
    data: Product | null;
    message?: string;
}

export interface DeleteProductResponse {
    success: boolean;
    message?: string;
}

export interface CategoriesResponse {
    success: boolean;
    data: string[];
    message?: string;
}

// ============================================
// API REQUEST TYPES
// ============================================

export interface GetProductsRequest {
    search?: string;
    category?: string;
    limit?: number;
    offset?: number;
}

export interface CreateProductRequest {
    name: string;
    category?: string;
    unit_type?: string;
    unit?: string;
    rate_per_unit?: number;
    min_stock_alert?: string;
    size?: string;
    grade?: string;
    track_inventory?: number;
}

export interface UpdateProductRequest extends Partial<CreateProductRequest> {
    id: number;
    status?: 'active' | 'inactive';
}

// ============================================
// GENERIC API TYPES
// ============================================

export interface ApiError {
    success: false;
    error: string;
    message: string;
    statusCode?: number;
}

export type ApiResponse<T> = T | ApiError;

// Type guard to check if response is an error
export function isApiError(response: any): response is ApiError {
    return response && response.success === false && 'error' in response;
}

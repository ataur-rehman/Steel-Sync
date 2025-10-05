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
// CUSTOMERS API TYPES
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

export interface CustomersResponse {
    success: boolean;
    data: Customer[];
    total?: number;
    message?: string;
}

export interface CustomerResponse {
    success: boolean;
    data: Customer | null;
    message?: string;
}

export interface DeleteCustomerResponse {
    success: boolean;
    message?: string;
}

export interface CustomerStatsResponse {
    success: boolean;
    data: {
        total: number;
        active: number;
        inactive: number;
        withOutstanding: number;
        totalOutstanding: number;
    };
    message?: string;
}

// ============================================
// CUSTOMERS API REQUEST TYPES
// ============================================

export interface GetCustomersRequest {
    search?: string;
    balanceFilter?: 'all' | 'clear' | 'outstanding';
    status?: 'active' | 'inactive';
    limit?: number;
    offset?: number;
    orderBy?: 'name' | 'created_at' | 'balance';
    orderDirection?: 'ASC' | 'DESC';
}

export interface CreateCustomerRequest {
    name: string;
    phone?: string;
    address?: string;
    cnic?: string;
}

export interface UpdateCustomerRequest extends Partial<CreateCustomerRequest> {
    id: number;
    status?: 'active' | 'inactive';
}

// ============================================
// INVOICES API TYPES
// ============================================

export interface InvoiceItem {
    id?: number;
    invoice_id?: number;
    product_id?: number | null;
    product_name: string;
    quantity: number;
    unit: string;
    unit_type?: string;
    unit_price: number;
    total_price: number;
    // T-Iron fields
    size?: string | null;
    grade?: string | null;
    feet?: number | null;
    inches?: number | null;
    pieces?: number | null;
    weight_per_piece?: number | null;
    total_weight?: number | null;
    // Misc/Non-stock fields
    misc_description?: string | null;
    is_misc_item?: number;
    is_non_stock_item?: number;
    created_at?: string;
    updated_at?: string;
}

export interface Invoice {
    id: number;
    bill_number: string;
    customer_id: number;
    customer_name: string;
    customer_phone?: string | null;
    customer_address?: string | null;
    subtotal: number;
    discount: number;
    grand_total: number;
    payment_amount: number;
    payment_method?: string | null;
    remaining_balance: number;
    notes?: string | null;
    invoice_date: string;
    status: 'active' | 'cancelled' | 'deleted';
    created_at: string;
    updated_at: string;
}

export interface InvoiceWithItems extends Invoice {
    items: InvoiceItem[];
}

export interface InvoicesResponse {
    success: boolean;
    data: Invoice[];
    total?: number;
    message?: string;
}

export interface InvoiceResponse {
    success: boolean;
    data: Invoice | null;
    message?: string;
}

export interface InvoiceDetailsResponse {
    success: boolean;
    data: InvoiceWithItems | null;
    message?: string;
}

export interface InvoiceItemsResponse {
    success: boolean;
    data: InvoiceItem[];
    message?: string;
}

export interface DeleteInvoiceResponse {
    success: boolean;
    message?: string;
}

export interface InvoiceStatsResponse {
    success: boolean;
    data: {
        total: number;
        active: number;
        cancelled: number;
        deleted: number;
        totalRevenue: number;
        totalOutstanding: number;
        totalPaid: number;
    };
    message?: string;
}

// ============================================
// INVOICES API REQUEST TYPES
// ============================================

export interface GetInvoicesRequest {
    search?: string;
    customer_id?: number;
    status?: 'active' | 'cancelled' | 'deleted';
    start_date?: string;
    end_date?: string;
    payment_status?: 'paid' | 'partial' | 'unpaid';
    limit?: number;
    offset?: number;
    orderBy?: 'invoice_date' | 'bill_number' | 'grand_total' | 'created_at';
    orderDirection?: 'ASC' | 'DESC';
}

export interface CreateInvoiceRequest {
    bill_number: string;
    customer_id: number;
    customer_name: string;
    customer_phone?: string;
    customer_address?: string;
    subtotal: number;
    discount?: number;
    grand_total: number;
    payment_amount?: number;
    payment_method?: string;
    remaining_balance?: number;
    notes?: string;
    invoice_date: string;
    items: Omit<InvoiceItem, 'id' | 'invoice_id' | 'created_at' | 'updated_at'>[];
}

export interface UpdateInvoiceRequest extends Partial<CreateInvoiceRequest> {
    id: number;
    status?: 'active' | 'cancelled' | 'deleted';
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

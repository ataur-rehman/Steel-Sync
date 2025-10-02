// Shared types for both frontend and backend

export interface Product {
    id: number;
    name: string;
    product_code?: string; // Enhanced: Product code for easy identification
    category?: string;
    unit_type: string;
    unit: string;
    rate_per_unit: number;
    cost_price?: number; // Enhanced: Cost price for profit calculation
    min_stock_alert: string;
    max_stock_limit?: string; // Enhanced: Maximum stock limit
    size?: string;
    grade?: string;
    brand?: string; // Enhanced: Brand information
    manufacturer?: string; // Enhanced: Manufacturer details
    barcode?: string; // Enhanced: Barcode for scanning
    description?: string; // Enhanced: Product description
    status: 'active' | 'inactive';
    current_stock: number;
    stock_value: number;
    reorder_point?: number; // Enhanced: Automatic reorder point
    reorder_quantity?: number; // Enhanced: Quantity to reorder
    location?: string; // Enhanced: Storage location
    shelf_life_days?: number; // Enhanced: Shelf life in days
    tax_rate?: number; // Enhanced: Tax rate for this product
    discount_rate?: number; // Enhanced: Default discount rate
    created_at: string;
    updated_at: string;
}export interface Customer {
    id: number;
    name: string;
    phone?: string;
    address?: string;
    email?: string;
    opening_balance: number;
    current_balance: number;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export interface Vendor {
    id: number;
    name: string;
    phone?: string;
    address?: string;
    email?: string;
    opening_balance: number;
    current_balance: number;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export interface Invoice {
    id: number;
    invoice_number: string;
    customer_id?: number;
    invoice_date: string;
    due_date?: string;
    subtotal: number;
    tax_amount: number;
    discount_amount: number;
    total_amount: number;
    paid_amount: number;
    balance_amount: number;
    status: 'pending' | 'paid' | 'cancelled';
    notes?: string;
    created_at: string;
    updated_at: string;
}

export interface InvoiceItem {
    id: number;
    invoice_id: number;
    product_id?: number;
    product_name: string;
    quantity: string;
    unit: string;
    unit_price: number;
    rate: number;
    line_total: number;
    total_price: number;
    amount: number;
    length?: number;
    pieces?: number;
    is_misc_item: boolean;
    misc_description?: string;
    is_non_stock_item: boolean;
    t_iron_pieces?: number;
    t_iron_length_per_piece?: number;
    t_iron_total_feet?: number;
    t_iron_unit?: string;
    selling_price: number;
    discount_type: string;
    discount_rate: number;
    discount_amount: number;
    tax_rate: number;
    tax_amount: number;
    cost_price: number;
    profit_margin: number;
    created_at: string;
    updated_at: string;
}

export interface Payment {
    id: number;
    invoice_id?: number;
    customer_id?: number;
    payment_method: string;
    amount: number;
    payment_date: string;
    reference_number?: string;
    notes?: string;
    created_at: string;
    updated_at: string;
}

export interface StockMovement {
    id: number;
    product_id: number;
    movement_type: 'in' | 'out' | 'adjustment';
    quantity: string;
    unit?: string;
    reference_type?: string;
    reference_id?: number;
    notes?: string;
    created_at: string;
}

export interface CustomerLedger {
    id: number;
    customer_id: number;
    transaction_type: 'debit' | 'credit';
    amount: number;
    balance: number;
    reference_type?: string;
    reference_id?: number;
    description?: string;
    transaction_date: string;
    created_at: string;
}

// API Response types
export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

// Create/Update DTOs (Data Transfer Objects)
export interface CreateProductDto {
    name: string;
    product_code?: string;
    category?: string;
    unit_type?: string;
    unit?: string;
    rate_per_unit?: number;
    cost_price?: number;
    min_stock_alert?: string;
    max_stock_limit?: string;
    size?: string;
    grade?: string;
    brand?: string;
    manufacturer?: string;
    barcode?: string;
    description?: string;
    current_stock?: number;
    stock_value?: number;
    reorder_point?: number;
    reorder_quantity?: number;
    location?: string;
    shelf_life_days?: number;
    tax_rate?: number;
    discount_rate?: number;
}export interface CreateCustomerDto {
    name: string;
    phone?: string;
    address?: string;
    email?: string;
    opening_balance?: number;
}

export interface CreateInvoiceDto {
    customer_id?: number;
    invoice_date: string;
    due_date?: string;
    items: CreateInvoiceItemDto[];
    notes?: string;
}

export interface CreateInvoiceItemDto {
    product_id?: number;
    product_name: string;
    quantity: string;
    unit?: string;
    unit_price: number;
    is_misc_item?: boolean;
    misc_description?: string;
    length?: number;
    pieces?: number;
}
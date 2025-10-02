-- Single Database Schema File - No Migrations Needed
-- This file contains the complete database schema that will be created once
-- Based on the actual schema from the original project database

-- App Information table
CREATE TABLE IF NOT EXISTS app_info (
    id INTEGER PRIMARY KEY,
    version TEXT,
    initialized_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Staff Management table
CREATE TABLE IF NOT EXISTS staff_management (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    staff_code TEXT UNIQUE,
    username TEXT UNIQUE,
    employee_id TEXT UNIQUE,
    full_name TEXT NOT NULL CHECK (length(full_name) > 0),
    email TEXT UNIQUE,
    role TEXT NOT NULL DEFAULT 'worker' CHECK (role IN ('admin', 'manager', 'salesperson', 'accountant', 'stock_manager', 'worker')),
    department TEXT DEFAULT 'general',
    hire_date TEXT NOT NULL DEFAULT (date('now')),
    joining_date TEXT,
    salary REAL DEFAULT 0 CHECK (salary >= 0),
    basic_salary REAL DEFAULT 0,
    position TEXT,
    address TEXT,
    phone TEXT,
    cnic TEXT UNIQUE,
    emergency_contact TEXT,
    employment_type TEXT DEFAULT 'full_time' CHECK (employment_type IN ('full_time', 'part_time', 'contract', 'temporary')),
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'terminated')),
    is_active INTEGER DEFAULT 1,
    last_login TEXT,
    permissions TEXT DEFAULT '[]',
    password_hash TEXT,
    notes TEXT,
    created_by TEXT DEFAULT 'system',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Products table
CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL CHECK (length(name) > 0),
    category TEXT DEFAULT 'general',
    unit_type TEXT DEFAULT 'piece',
    unit TEXT DEFAULT 'piece',
    rate_per_unit REAL DEFAULT 0.0 CHECK (rate_per_unit >= 0),
    min_stock_alert TEXT DEFAULT '0',
    size TEXT,
    grade TEXT,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    current_stock REAL DEFAULT 0.0,
    stock_value REAL DEFAULT 0.0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Customers table
CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL CHECK (length(name) > 0),
    phone TEXT,
    address TEXT,
    balance REAL DEFAULT 0.0,
    total_purchases REAL DEFAULT 0.0,
    last_purchase_date TEXT,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Vendors table
CREATE TABLE IF NOT EXISTS vendors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    vendor_code TEXT UNIQUE,
    name TEXT NOT NULL CHECK (length(name) > 0),
    company_name TEXT,
    contact_person TEXT,
    phone TEXT,
    email TEXT,
    address TEXT,
    city TEXT,
    payment_terms TEXT,
    notes TEXT,
    outstanding_balance REAL DEFAULT 0.0 CHECK (outstanding_balance >= 0),
    total_purchases REAL DEFAULT 0.0 CHECK (total_purchases >= 0),
    is_active INTEGER DEFAULT 1,
    deactivation_reason TEXT,
    last_purchase_date TEXT,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Invoices table
CREATE TABLE IF NOT EXISTS invoices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    bill_number TEXT UNIQUE NOT NULL,
    customer_id INTEGER NOT NULL,
    customer_name TEXT NOT NULL,
    total_amount REAL NOT NULL CHECK (total_amount >= 0),
    discount REAL DEFAULT 0.0 CHECK (discount >= 0),
    grand_total REAL NOT NULL CHECK (grand_total >= 0),
    payment_amount REAL DEFAULT 0.0 CHECK (payment_amount >= 0),
    payment_method TEXT DEFAULT 'cash',
    remaining_balance REAL DEFAULT 0.0,
    date TEXT NOT NULL DEFAULT (date('now')),
    time TEXT NOT NULL,
    notes TEXT,
    status TEXT DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'cancelled')),
    payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'partial', 'paid')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id)
);

-- Invoice Items table (with all fields from original schema)
CREATE TABLE IF NOT EXISTS invoice_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice_id INTEGER NOT NULL,
    product_id INTEGER DEFAULT NULL,
    product_name TEXT NOT NULL,
    quantity TEXT DEFAULT '1',
    unit_price REAL NOT NULL CHECK (unit_price >= 0),
    rate REAL NOT NULL CHECK (rate > 0),
    total_price REAL NOT NULL CHECK (total_price >= 0),
    amount REAL NOT NULL CHECK (amount >= 0),
    unit TEXT DEFAULT 'piece',
    length REAL DEFAULT NULL,
    pieces REAL DEFAULT NULL,
    is_misc_item BOOLEAN DEFAULT 0,
    misc_description TEXT DEFAULT NULL,
    ledger_entry_id INTEGER DEFAULT NULL,
    -- T-Iron calculation fields
    is_non_stock_item BOOLEAN DEFAULT 0,
    t_iron_pieces INTEGER DEFAULT NULL,
    t_iron_length_per_piece REAL DEFAULT NULL,
    t_iron_total_feet REAL DEFAULT NULL,
    t_iron_unit TEXT DEFAULT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    cost_price REAL DEFAULT 0,
    profit_margin REAL DEFAULT 0,
    discount_type VARCHAR(20) DEFAULT 'percentage',
    discount_rate REAL DEFAULT 0,
    discount_amount REAL DEFAULT 0,
    tax_rate REAL DEFAULT 0,
    tax_amount REAL DEFAULT 0,
    selling_price REAL,
    line_total REAL, -- The missing column that was causing errors
    FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (ledger_entry_id) REFERENCES ledger_entries(id) ON DELETE SET NULL
);

-- Stock Movements table
CREATE TABLE IF NOT EXISTS stock_movements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    product_name TEXT NOT NULL,
    movement_type TEXT NOT NULL CHECK (movement_type IN ('in', 'out', 'adjustment')),
    quantity REAL NOT NULL,
    previous_stock REAL NOT NULL DEFAULT 0,
    new_stock REAL NOT NULL DEFAULT 0,
    unit_price REAL DEFAULT 0.0 CHECK (unit_price >= 0),
    total_value REAL DEFAULT 0.0,
    reason TEXT NOT NULL,
    reference_type TEXT CHECK (reference_type IN ('invoice', 'adjustment', 'initial', 'purchase', 'return')),
    reference_id INTEGER,
    reference_number TEXT,
    customer_id INTEGER,
    customer_name TEXT,
    notes TEXT,
    date TEXT NOT NULL DEFAULT (date('now')),
    time TEXT NOT NULL,
    unit_type TEXT,
    created_by TEXT DEFAULT 'system',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Ledger Entries table
CREATE TABLE IF NOT EXISTS ledger_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL DEFAULT (date('now')),
    type TEXT NOT NULL CHECK (type IN ('incoming', 'outgoing')),
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    amount REAL NOT NULL CHECK (amount > 0),
    running_balance REAL DEFAULT 0,
    customer_id INTEGER,
    customer_name TEXT,
    product_id INTEGER,
    product_name TEXT,
    payment_method TEXT DEFAULT 'cash',
    payment_channel_id INTEGER,
    payment_channel_name TEXT,
    notes TEXT,
    is_manual INTEGER DEFAULT 0,
    time TEXT NOT NULL,
    reference_type TEXT,
    reference_id INTEGER,
    created_by TEXT DEFAULT 'system',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Payment Channels table
CREATE TABLE IF NOT EXISTS payment_channels (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE CHECK (length(name) > 0),
    type TEXT NOT NULL CHECK (type IN ('cash', 'bank', 'mobile_money', 'online', 'credit')),
    account_number TEXT,
    bank_name TEXT,
    branch TEXT,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Payments table
CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    payment_code TEXT UNIQUE,
    customer_id INTEGER NOT NULL,
    customer_name TEXT NOT NULL,
    amount REAL NOT NULL CHECK (amount > 0),
    payment_method TEXT DEFAULT 'cash',
    payment_channel_id INTEGER,
    payment_channel_name TEXT,
    payment_type TEXT NOT NULL CHECK (payment_type IN ('bill_payment', 'advance_payment', 'return_refund')),
    reference_invoice_id INTEGER,
    reference TEXT,
    notes TEXT,
    date TEXT NOT NULL DEFAULT (date('now')),
    payment_amount REAL DEFAULT 0.0 CHECK (payment_amount >= 0),
    payment_status TEXT DEFAULT 'completed' CHECK (payment_status IN ('pending', 'completed', 'cancelled')),
    created_by TEXT DEFAULT 'system',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id),
    FOREIGN KEY (payment_channel_id) REFERENCES payment_channels(id)
);

-- Customer Ledger Entries table
CREATE TABLE IF NOT EXISTS customer_ledger_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER NOT NULL,
    customer_name TEXT NOT NULL,
    entry_type TEXT NOT NULL CHECK (entry_type IN ('debit', 'credit', 'adjustment')),
    transaction_type TEXT NOT NULL CHECK (transaction_type IN ('invoice', 'payment', 'return', 'adjustment', 'discount', 'interest')),
    amount REAL NOT NULL,
    balance_before REAL NOT NULL DEFAULT 0,
    balance_after REAL NOT NULL DEFAULT 0,
    description TEXT NOT NULL,
    reference_type TEXT CHECK (reference_type IN ('invoice', 'payment', 'return', 'adjustment')),
    reference_id INTEGER,
    reference_number TEXT,
    invoice_id INTEGER,
    invoice_number TEXT,
    payment_id INTEGER,
    payment_number TEXT,
    payment_method TEXT,
    currency TEXT DEFAULT 'PKR',
    exchange_rate REAL DEFAULT 1.0,
    date TEXT NOT NULL,
    time TEXT NOT NULL,
    due_date TEXT,
    is_opening_balance INTEGER DEFAULT 0,
    notes TEXT,
    created_by TEXT NOT NULL DEFAULT 'system',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE RESTRICT
);

-- Create indexes for better performance (matching original schema)
CREATE INDEX IF NOT EXISTS idx_customers_name ON customers(name);
CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone);
CREATE INDEX IF NOT EXISTS idx_customers_balance ON customers(balance);
CREATE INDEX IF NOT EXISTS idx_customers_search_composite ON customers(name, phone, balance);
CREATE INDEX IF NOT EXISTS idx_customers_balance_filter ON customers(balance, name);

CREATE INDEX IF NOT EXISTS idx_products_name ON products(name);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_stock_status ON products(current_stock, min_stock_alert);

CREATE INDEX IF NOT EXISTS idx_invoices_customer_id ON invoices(customer_id);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);
CREATE INDEX IF NOT EXISTS idx_invoices_date ON invoices(date DESC);
CREATE INDEX IF NOT EXISTS idx_invoices_remaining_balance ON invoices(remaining_balance);
CREATE INDEX IF NOT EXISTS idx_invoices_customer_date ON invoices(customer_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_invoices_customer_stats ON invoices(customer_id, grand_total, date);

CREATE INDEX IF NOT EXISTS idx_payments_customer_id ON payments(customer_id);
CREATE INDEX IF NOT EXISTS idx_payments_date ON payments(date);
CREATE INDEX IF NOT EXISTS idx_payments_channel ON payments(payment_channel_id);
CREATE INDEX IF NOT EXISTS idx_payments_method ON payments(payment_method);
CREATE INDEX IF NOT EXISTS idx_payments_type ON payments(payment_type);
CREATE INDEX IF NOT EXISTS idx_payments_customer_date ON payments(customer_id, date DESC);

CREATE INDEX IF NOT EXISTS idx_stock_movements_product_id ON stock_movements(product_id);
CREATE INDEX IF NOT EXISTS idx_stock_movements_date ON stock_movements(date);
CREATE INDEX IF NOT EXISTS idx_stock_movements_type ON stock_movements(movement_type);
CREATE INDEX IF NOT EXISTS idx_stock_movements_product_date ON stock_movements(product_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_stock_movements_customer_date ON stock_movements(customer_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_stock_movements_type_date ON stock_movements(movement_type, date DESC);
CREATE INDEX IF NOT EXISTS idx_stock_movements_product_type_date ON stock_movements(product_id, movement_type, date DESC);
CREATE INDEX IF NOT EXISTS idx_stock_movements_product_reference ON stock_movements(product_id, reference_type, reference_id);
CREATE INDEX IF NOT EXISTS idx_stock_movements_search ON stock_movements(product_name, customer_name);

CREATE INDEX IF NOT EXISTS idx_customer_ledger_customer_id ON customer_ledger_entries(customer_id);
CREATE INDEX IF NOT EXISTS idx_customer_ledger_date ON customer_ledger_entries(date DESC, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_customer_ledger_balance ON customer_ledger_entries(customer_id, date, entry_type);
CREATE INDEX IF NOT EXISTS idx_customer_ledger_composite ON customer_ledger_entries(customer_id, entry_type, date DESC);

CREATE INDEX IF NOT EXISTS idx_ledger_date_customer ON ledger_entries(date, customer_id);
CREATE INDEX IF NOT EXISTS idx_ledger_date_type ON ledger_entries(date, type);
CREATE INDEX IF NOT EXISTS idx_ledger_payment_channel ON ledger_entries(payment_channel_id, date);
CREATE INDEX IF NOT EXISTS idx_ledger_date_time ON ledger_entries(date, time);
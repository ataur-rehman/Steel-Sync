-- Simplified schema for Product page testing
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

-- Basic indexes
CREATE INDEX IF NOT EXISTS idx_products_name ON products(name);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);

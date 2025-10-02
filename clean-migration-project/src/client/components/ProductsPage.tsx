import React, { useState, useEffect } from 'react';
import { Product, CreateProductDto, ApiResponse } from '../../shared/types';

interface ProductFormData extends CreateProductDto {
    id?: number;
}

export default function ProductsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [stockFilter, setStockFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [formData, setFormData] = useState<ProductFormData>({
        name: '',
        product_code: '',
        category: '',
        unit_type: 'piece',
        unit: 'piece',
        rate_per_unit: 0,
        cost_price: 0,
        min_stock_alert: '0',
        max_stock_limit: '',
        size: '',
        grade: '',
        brand: '',
        manufacturer: '',
        barcode: '',
        description: '',
        current_stock: 0,
        stock_value: 0,
        reorder_point: 0,
        reorder_quantity: 0,
        location: '',
        shelf_life_days: 0,
        tax_rate: 0,
        discount_rate: 0,
    });

    // Fetch products
    const fetchProducts = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/products');
            const result: ApiResponse<Product[]> = await response.json();

            if (result.success) {
                setProducts(result.data || []);
                setError(null);
            } else {
                setError(result.message || 'Failed to fetch products');
            }
        } catch (err) {
            setError('Network error occurred');
            console.error('Fetch products error:', err);
        } finally {
            setLoading(false);
        }
    };

    // Search products
    const searchProducts = async (query: string) => {
        if (!query.trim()) {
            fetchProducts();
            return;
        }

        try {
            setLoading(true);
            const response = await fetch(`/api/products/search?q=${encodeURIComponent(query)}`);
            const result: ApiResponse<Product[]> = await response.json();

            if (result.success) {
                setProducts(result.data || []);
                setError(null);
            } else {
                setError(result.message || 'Failed to search products');
            }
        } catch (err) {
            setError('Network error occurred');
            console.error('Search products error:', err);
        } finally {
            setLoading(false);
        }
    };

    // Handle form submission
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            const url = editingProduct ? `/api/products/${editingProduct.id}` : '/api/products';
            const method = editingProduct ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            const result: ApiResponse<Product> = await response.json();

            if (result.success) {
                await fetchProducts();
                resetForm();
                setError(null);
            } else {
                setError(result.message || 'Failed to save product');
            }
        } catch (err) {
            setError('Network error occurred');
            console.error('Save product error:', err);
        }
    };

    // Handle delete
    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this product?')) {
            return;
        }

        try {
            const response = await fetch(`/api/products/${id}`, {
                method: 'DELETE',
            });

            const result: ApiResponse<void> = await response.json();

            if (result.success) {
                await fetchProducts();
                setError(null);
            } else {
                setError(result.message || 'Failed to delete product');
            }
        } catch (err) {
            setError('Network error occurred');
            console.error('Delete product error:', err);
        }
    };

    // Reset form
    const resetForm = () => {
        setFormData({
            name: '',
            product_code: '',
            category: '',
            unit_type: 'piece',
            unit: 'piece',
            rate_per_unit: 0,
            cost_price: 0,
            min_stock_alert: '0',
            max_stock_limit: '',
            size: '',
            grade: '',
            brand: '',
            manufacturer: '',
            barcode: '',
            description: '',
            current_stock: 0,
            stock_value: 0,
            reorder_point: 0,
            reorder_quantity: 0,
            location: '',
            shelf_life_days: 0,
            tax_rate: 0,
            discount_rate: 0,
        });
        setEditingProduct(null);
        setShowForm(false);
    };

    // Edit product
    const editProduct = (product: Product) => {
        setFormData({
            name: product.name,
            product_code: product.product_code || '',
            category: product.category || '',
            unit_type: product.unit_type,
            unit: product.unit,
            rate_per_unit: product.rate_per_unit,
            cost_price: product.cost_price || 0,
            min_stock_alert: product.min_stock_alert,
            max_stock_limit: product.max_stock_limit || '',
            size: product.size || '',
            grade: product.grade || '',
            brand: product.brand || '',
            manufacturer: product.manufacturer || '',
            barcode: product.barcode || '',
            description: product.description || '',
            current_stock: product.current_stock,
            stock_value: product.stock_value,
            reorder_point: product.reorder_point || 0,
            reorder_quantity: product.reorder_quantity || 0,
            location: product.location || '',
            shelf_life_days: product.shelf_life_days || 0,
            tax_rate: product.tax_rate || 0,
            discount_rate: product.discount_rate || 0,
        });
        setEditingProduct(product);
        setShowForm(true);
    };

    // Handle search input change
    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const query = e.target.value;
        setSearchQuery(query);

        // Debounce search
        setTimeout(() => {
            if (searchQuery === query) {
                searchProducts(query);
            }
        }, 300);
    };

    // Apply filters
    const applyFilters = () => {
        let filtered = [...products];

        // Search filter
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(product =>
                product.name.toLowerCase().includes(query) ||
                product.product_code?.toLowerCase().includes(query) ||
                product.brand?.toLowerCase().includes(query) ||
                product.category?.toLowerCase().includes(query) ||
                product.description?.toLowerCase().includes(query)
            );
        }

        // Category filter
        if (categoryFilter) {
            filtered = filtered.filter(product => product.category === categoryFilter);
        }

        // Stock filter
        if (stockFilter === 'low') {
            filtered = filtered.filter(product =>
                product.current_stock <= parseFloat(product.min_stock_alert)
            );
        } else if (stockFilter === 'out') {
            filtered = filtered.filter(product => product.current_stock <= 0);
        } else if (stockFilter === 'available') {
            filtered = filtered.filter(product => product.current_stock > 0);
        }

        // Status filter
        if (statusFilter) {
            filtered = filtered.filter(product => product.status === statusFilter);
        }

        setFilteredProducts(filtered);
    };

    // Get unique categories for filter dropdown
    const getUniqueCategories = () => {
        const categories = products
            .map(product => product.category)
            .filter(Boolean)
            .filter((category, index, arr) => arr.indexOf(category) === index);
        return categories.sort();
    };

    useEffect(() => {
        applyFilters();
    }, [products, searchQuery, categoryFilter, stockFilter, statusFilter]);

    return (
        <div className="products-page">
            <div className="page-header">
                <h1>Product Management</h1>
                <button
                    className="btn-primary"
                    onClick={() => setShowForm(true)}
                >
                    Add Product
                </button>
            </div>

            {error && (
                <div className="error-message">
                    {error}
                    <button onClick={() => setError(null)}>×</button>
                </div>
            )}

            {/* Search and Filters */}
            <div className="search-and-filters">
                <div className="search-container">
                    <input
                        type="text"
                        placeholder="Search products by name, code, brand, category..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="search-input"
                    />
                </div>

                <div className="filters-container">
                    <div className="filter-group">
                        <label htmlFor="category-filter">Category:</label>
                        <select
                            id="category-filter"
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            className="filter-select"
                        >
                            <option value="">All Categories</option>
                            {getUniqueCategories().map(category => (
                                <option key={category} value={category}>{category}</option>
                            ))}
                        </select>
                    </div>

                    <div className="filter-group">
                        <label htmlFor="stock-filter">Stock Status:</label>
                        <select
                            id="stock-filter"
                            value={stockFilter}
                            onChange={(e) => setStockFilter(e.target.value)}
                            className="filter-select"
                        >
                            <option value="">All Stock</option>
                            <option value="available">In Stock</option>
                            <option value="low">Low Stock</option>
                            <option value="out">Out of Stock</option>
                        </select>
                    </div>

                    <div className="filter-group">
                        <label htmlFor="status-filter">Status:</label>
                        <select
                            id="status-filter"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="filter-select"
                        >
                            <option value="">All Status</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>

                    <button
                        onClick={() => {
                            setSearchQuery('');
                            setCategoryFilter('');
                            setStockFilter('');
                            setStatusFilter('');
                        }}
                        className="btn-clear-filters"
                    >
                        Clear Filters
                    </button>
                </div>

                <div className="results-summary">
                    Showing {filteredProducts.length} of {products.length} products
                </div>
            </div>

            {/* Product Form Modal */}
            {showForm && (
                <div className="modal-overlay">
                    <div className="modal">
                        <div className="modal-header">
                            <h2>{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
                            <button onClick={resetForm} className="close-btn">×</button>
                        </div>

                        <form onSubmit={handleSubmit} className="product-form">
                            {/* Basic Information */}
                            <div className="form-section">
                                <h3>Basic Information</h3>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label htmlFor="name">Product Name *</label>
                                        <input
                                            id="name"
                                            type="text"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="product_code">Product Code</label>
                                        <input
                                            id="product_code"
                                            type="text"
                                            value={formData.product_code}
                                            onChange={(e) => setFormData({ ...formData, product_code: e.target.value })}
                                            placeholder="e.g., PROD-001"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="category">Category</label>
                                        <input
                                            id="category"
                                            type="text"
                                            value={formData.category}
                                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                            placeholder="e.g., Hardware, Tools"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="brand">Brand</label>
                                        <input
                                            id="brand"
                                            type="text"
                                            value={formData.brand}
                                            onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                                            placeholder="e.g., Samsung, Apple"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="manufacturer">Manufacturer</label>
                                        <input
                                            id="manufacturer"
                                            type="text"
                                            value={formData.manufacturer}
                                            onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="barcode">Barcode</label>
                                        <input
                                            id="barcode"
                                            type="text"
                                            value={formData.barcode}
                                            onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                                            placeholder="Scan or enter barcode"
                                        />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label htmlFor="description">Description</label>
                                    <textarea
                                        id="description"
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        rows={3}
                                        placeholder="Product description..."
                                        style={{ width: '100%', padding: '8px 12px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '14px' }}
                                    />
                                </div>
                            </div>

                            {/* Pricing & Units */}
                            <div className="form-section">
                                <h3>Pricing & Units</h3>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label htmlFor="unit_type">Unit Type</label>
                                        <select
                                            id="unit_type"
                                            value={formData.unit_type}
                                            onChange={(e) => setFormData({ ...formData, unit_type: e.target.value })}
                                        >
                                            <option value="piece">Piece</option>
                                            <option value="kg-grams">Kg/Grams</option>
                                            <option value="meter">Meter</option>
                                            <option value="liter">Liter</option>
                                            <option value="box">Box</option>
                                            <option value="pack">Pack</option>
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="unit">Unit</label>
                                        <input
                                            id="unit"
                                            type="text"
                                            value={formData.unit}
                                            onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="rate_per_unit">Selling Price per Unit</label>
                                        <input
                                            id="rate_per_unit"
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={formData.rate_per_unit}
                                            onChange={(e) => setFormData({ ...formData, rate_per_unit: parseFloat(e.target.value) || 0 })}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="cost_price">Cost Price per Unit</label>
                                        <input
                                            id="cost_price"
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={formData.cost_price}
                                            onChange={(e) => setFormData({ ...formData, cost_price: parseFloat(e.target.value) || 0 })}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="tax_rate">Tax Rate (%)</label>
                                        <input
                                            id="tax_rate"
                                            type="number"
                                            min="0"
                                            max="100"
                                            step="0.01"
                                            value={formData.tax_rate}
                                            onChange={(e) => setFormData({ ...formData, tax_rate: parseFloat(e.target.value) || 0 })}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="discount_rate">Default Discount Rate (%)</label>
                                        <input
                                            id="discount_rate"
                                            type="number"
                                            min="0"
                                            max="100"
                                            step="0.01"
                                            value={formData.discount_rate}
                                            onChange={(e) => setFormData({ ...formData, discount_rate: parseFloat(e.target.value) || 0 })}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Physical Properties */}
                            <div className="form-section">
                                <h3>Physical Properties</h3>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label htmlFor="size">Size</label>
                                        <input
                                            id="size"
                                            type="text"
                                            value={formData.size}
                                            onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                                            placeholder="e.g., Large, 12 inch"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="grade">Grade</label>
                                        <input
                                            id="grade"
                                            type="text"
                                            value={formData.grade}
                                            onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                                            placeholder="e.g., A, Premium"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="location">Storage Location</label>
                                        <input
                                            id="location"
                                            type="text"
                                            value={formData.location}
                                            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                            placeholder="e.g., Warehouse A, Shelf 1"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="shelf_life_days">Shelf Life (days)</label>
                                        <input
                                            id="shelf_life_days"
                                            type="number"
                                            min="0"
                                            value={formData.shelf_life_days}
                                            onChange={(e) => setFormData({ ...formData, shelf_life_days: parseInt(e.target.value) || 0 })}
                                            placeholder="0 = No expiry"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Inventory Management */}
                            <div className="form-section">
                                <h3>Inventory Management</h3>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label htmlFor="current_stock">Current Stock</label>
                                        <input
                                            id="current_stock"
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={formData.current_stock}
                                            onChange={(e) => setFormData({ ...formData, current_stock: parseFloat(e.target.value) || 0 })}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="stock_value">Stock Value</label>
                                        <input
                                            id="stock_value"
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={formData.stock_value}
                                            onChange={(e) => setFormData({ ...formData, stock_value: parseFloat(e.target.value) || 0 })}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="min_stock_alert">Minimum Stock Alert</label>
                                        <input
                                            id="min_stock_alert"
                                            type="text"
                                            value={formData.min_stock_alert}
                                            onChange={(e) => setFormData({ ...formData, min_stock_alert: e.target.value })}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="max_stock_limit">Maximum Stock Limit</label>
                                        <input
                                            id="max_stock_limit"
                                            type="text"
                                            value={formData.max_stock_limit}
                                            onChange={(e) => setFormData({ ...formData, max_stock_limit: e.target.value })}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="reorder_point">Reorder Point</label>
                                        <input
                                            id="reorder_point"
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={formData.reorder_point}
                                            onChange={(e) => setFormData({ ...formData, reorder_point: parseFloat(e.target.value) || 0 })}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="reorder_quantity">Reorder Quantity</label>
                                        <input
                                            id="reorder_quantity"
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={formData.reorder_quantity}
                                            onChange={(e) => setFormData({ ...formData, reorder_quantity: parseFloat(e.target.value) || 0 })}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="form-actions">
                                <button type="button" onClick={resetForm} className="btn-secondary">
                                    Cancel
                                </button>
                                <button type="submit" className="btn-primary">
                                    {editingProduct ? 'Update' : 'Create'} Product
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Products Table */}
            <div className="table-container">
                {loading ? (
                    <div className="loading">Loading products...</div>
                ) : filteredProducts.length === 0 ? (
                    <div className="no-data">
                        {products.length === 0 ? 'No products found' : 'No products match the current filters'}
                    </div>
                ) : (
                    <table className="products-table">
                        <thead>
                            <tr>
                                <th>Code</th>
                                <th>Name</th>
                                <th>Brand</th>
                                <th>Category</th>
                                <th>Unit</th>
                                <th>Cost Price</th>
                                <th>Selling Price</th>
                                <th>Profit %</th>
                                <th>Stock</th>
                                <th>Stock Value</th>
                                <th>Location</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredProducts.map((product) => {
                                const profitMargin = product.cost_price && product.cost_price > 0
                                    ? ((product.rate_per_unit - product.cost_price) / product.cost_price * 100)
                                    : 0;
                                const stockStatus = product.current_stock <= parseFloat(product.min_stock_alert)
                                    ? 'low-stock'
                                    : 'normal-stock';

                                return (
                                    <tr key={product.id} className={stockStatus}>
                                        <td>{product.product_code || '-'}</td>
                                        <td className="product-name">
                                            <div>{product.name}</div>
                                            {product.description && (
                                                <small className="product-description">{product.description}</small>
                                            )}
                                        </td>
                                        <td>{product.brand || '-'}</td>
                                        <td>{product.category || '-'}</td>
                                        <td>{product.unit}</td>
                                        <td className="price">{product.cost_price ? `$${product.cost_price.toFixed(2)}` : '-'}</td>
                                        <td className="price">${product.rate_per_unit.toFixed(2)}</td>
                                        <td className={`profit ${profitMargin > 0 ? 'positive' : profitMargin < 0 ? 'negative' : ''}`}>
                                            {profitMargin.toFixed(1)}%
                                        </td>
                                        <td className={`stock ${stockStatus}`}>
                                            <div>{product.current_stock}</div>
                                            {stockStatus === 'low-stock' && (
                                                <small className="stock-alert">Low Stock!</small>
                                            )}
                                        </td>
                                        <td className="price">${product.stock_value.toFixed(2)}</td>
                                        <td>{product.location || '-'}</td>
                                        <td>
                                            <span className={`status-badge ${product.status}`}>
                                                {product.status}
                                            </span>
                                        </td>
                                        <td className="actions">
                                            <button
                                                onClick={() => editProduct(product)}
                                                className="btn-edit"
                                                title="Edit Product"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(product.id)}
                                                className="btn-delete"
                                                title="Delete Product"
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
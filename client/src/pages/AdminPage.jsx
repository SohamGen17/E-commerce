import { useEffect, useState } from 'react';
import { api } from '../api';
import { formatPrice } from '../utils/currency';

const EMPTY_PRODUCT = {
  name: '',
  description: '',
  price: '',
  stock: '',
  image_url: '/images/placeholder.svg',
  category_id: '',
};

const IMAGE_PRESETS = [
  { label: 'Default Placeholder', value: '/images/placeholder.svg' },
  { label: 'Headphones', value: '/images/headphones.svg' },
  { label: 'Smart Watch', value: '/images/smartwatch.svg' },
  { label: 'T-Shirt', value: '/images/tshirt.svg' },
  { label: 'Jacket', value: '/images/jacket.svg' },
  { label: 'Coffee Mug', value: '/images/mug.svg' },
  { label: 'Desk Lamp', value: '/images/lamp.svg' },
  { label: 'Backpack', value: '/images/backpack.svg' },
  { label: 'Sunglasses', value: '/images/sunglasses.svg' },
];

const ORDER_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminPage() {
  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Product form state
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [editingId, setEditingId] = useState(null);

  // Category form state
  const [categoryForm, setCategoryForm] = useState({ name: '', description: '' });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [prodData, catData, ordData] = await Promise.all([
        api.getProducts(),
        api.getCategories(),
        api.getOrders(),
      ]);
      setProducts(prodData);
      setCategories(catData);
      setOrders(ordData);
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const flash = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 3500);
  };

  // --- Product handlers ---
  const handleProductSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...productForm,
        price: Number(productForm.price),
        stock: Number(productForm.stock || 0),
        category_id: productForm.category_id || null,
      };
      if (editingId) {
        await api.updateProduct(editingId, payload);
        flash('success', 'Product updated successfully.');
      } else {
        await api.createProduct(payload);
        flash('success', 'Product created successfully.');
      }
      setProductForm(EMPTY_PRODUCT);
      setEditingId(null);
      await loadAll();
    } catch (err) {
      flash('error', err.message);
    }
  };

  const startEditProduct = (product) => {
    setEditingId(product.id);
    setProductForm({
      name: product.name || '',
      description: product.description || '',
      price: String(product.price),
      stock: String(product.stock),
      image_url: product.image_url || '/images/placeholder.svg',
      category_id: product.category_id ? String(product.category_id) : '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try {
      await api.deleteProduct(id);
      flash('success', 'Product deleted.');
      await loadAll();
    } catch (err) {
      flash('error', err.message);
    }
  };

  // --- Category handlers ---
  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    try {
      await api.createCategory(categoryForm);
      setCategoryForm({ name: '', description: '' });
      flash('success', 'Category added.');
      await loadAll();
    } catch (err) {
      flash('error', err.message);
    }
  };

  const handleDeleteCategory = async (id, name) => {
    if (!window.confirm(`Delete category "${name}"? Products in it will become uncategorized.`)) {
      return;
    }
    try {
      await api.deleteCategory(id);
      flash('success', 'Category deleted.');
      await loadAll();
    } catch (err) {
      flash('error', err.message);
    }
  };

  // --- Order status handler ---
  const handleOrderStatusChange = async (orderId, status) => {
    try {
      await api.updateOrderStatus(orderId, status);
      setOrders((prev) =>
        prev.map((order) => (order.id === orderId ? { ...order, status } : order))
      );
      flash('success', `Order #${orderId} updated to ${status}.`);
    } catch (err) {
      flash('error', err.message);
    }
  };

  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + Number(o.total_amount), 0);

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Manage products, categories, and customer orders stored in MySQL.</p>
        </div>
        <button className="btn btn-outline btn-sm" onClick={loadAll}>
          Refresh Data
        </button>
      </div>

      {/* Summary stats */}
      <div className="stats-grid">
        <div className="card stat-card">
          <div className="stat-label">Total Products</div>
          <div className="stat-value">{products.length}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-label">Categories</div>
          <div className="stat-value">{categories.length}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-label">Customer Orders</div>
          <div className="stat-value">{orders.length}</div>
        </div>
        <div className="card stat-card">
          <div className="stat-label">Total Revenue</div>
          <div className="stat-value">{formatPrice(totalRevenue)}</div>
        </div>
      </div>

      {message.text && (
        <div className={`alert ${message.type === 'error' ? 'alert-error' : 'alert-success'}`}>
          {message.text}
        </div>
      )}

      {/* Tabs */}
      <div className="tabs">
        <button
          className={`tab-btn${tab === 'products' ? ' active' : ''}`}
          onClick={() => setTab('products')}
        >
          Products ({products.length})
        </button>
        <button
          className={`tab-btn${tab === 'categories' ? ' active' : ''}`}
          onClick={() => setTab('categories')}
        >
          Categories ({categories.length})
        </button>
        <button
          className={`tab-btn${tab === 'orders' ? ' active' : ''}`}
          onClick={() => setTab('orders')}
        >
          Orders ({orders.length})
        </button>
      </div>

      {loading ? (
        <div className="card empty-state">Loading dashboard data...</div>
      ) : tab === 'products' ? (
        <div style={{ display: 'grid', gap: 22 }}>
          {/* Add / Edit Product Form */}
          <form className="card" onSubmit={handleProductSubmit}>
            <div className="card-body">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 14,
                }}
              >
                <h2 style={{ margin: 0, fontSize: '1.15rem' }}>
                  {editingId ? `Edit Product #${editingId}` : 'Add New Product'}
                </h2>
                {editingId && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      setEditingId(null);
                      setProductForm(EMPTY_PRODUCT);
                    }}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Product Name *</label>
                  <input
                    className="input"
                    required
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    placeholder="e.g. Bluetooth Speaker"
                  />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <select
                    className="select"
                    value={productForm.category_id}
                    onChange={(e) =>
                      setProductForm({ ...productForm, category_id: e.target.value })
                    }
                  >
                    <option value="">Uncategorized</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Price (₹) *</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="input"
                    required
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    placeholder="999.00"
                  />
                </div>
                <div className="form-group">
                  <label>Stock Quantity *</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    className="input"
                    required
                    value={productForm.stock}
                    onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                    placeholder="20"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Image URL</label>
                  <input
                    className="input"
                    value={productForm.image_url}
                    onChange={(e) =>
                      setProductForm({ ...productForm, image_url: e.target.value })
                    }
                    placeholder="/images/placeholder.svg or https://..."
                  />
                </div>
                <div className="form-group">
                  <label>Or Pick Built-in Image</label>
                  <select
                    className="select"
                    value={
                      IMAGE_PRESETS.some((p) => p.value === productForm.image_url)
                        ? productForm.image_url
                        : ''
                    }
                    onChange={(e) => {
                      if (e.target.value) {
                        setProductForm({ ...productForm, image_url: e.target.value });
                      }
                    }}
                  >
                    <option value="">Custom URL</option>
                    {IMAGE_PRESETS.map((preset) => (
                      <option key={preset.value} value={preset.value}>
                        {preset.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  className="textarea"
                  value={productForm.description}
                  onChange={(e) =>
                    setProductForm({ ...productForm, description: e.target.value })
                  }
                  placeholder="Short product description..."
                />
              </div>

              <button type="submit" className="btn btn-primary">
                {editingId ? 'Save Changes' : 'Add Product'}
              </button>
            </div>
          </form>

          {/* Products Table */}
          <div className="card">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                        No products yet. Add your first product above.
                      </td>
                    </tr>
                  ) : (
                    products.map((product) => (
                      <tr key={product.id}>
                        <td>
                          <img
                            src={product.image_url || '/images/placeholder.svg'}
                            alt={product.name}
                            className="table-thumb"
                            onError={(e) => {
                              e.currentTarget.src = '/images/placeholder.svg';
                            }}
                          />
                        </td>
                        <td>
                          <strong>{product.name}</strong>
                        </td>
                        <td>
                          <span className="badge">{product.category_name || 'Uncategorized'}</span>
                        </td>
                        <td>{formatPrice(product.price)}</td>
                        <td>{product.stock}</td>
                        <td>
                          <div className="actions-cell">
                            <button
                              className="btn btn-outline btn-sm"
                              onClick={() => startEditProduct(product)}
                            >
                              Edit
                            </button>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDeleteProduct(product.id, product.name)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : tab === 'categories' ? (
        <div style={{ display: 'grid', gap: 22 }}>
          <form className="card" onSubmit={handleCategorySubmit}>
            <div className="card-body">
              <h2 style={{ margin: '0 0 14px', fontSize: '1.15rem' }}>Add Category</h2>
              <div className="form-row">
                <div className="form-group">
                  <label>Category Name *</label>
                  <input
                    className="input"
                    required
                    value={categoryForm.name}
                    onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                    placeholder="e.g. Books"
                  />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <input
                    className="input"
                    value={categoryForm.description}
                    onChange={(e) =>
                      setCategoryForm({ ...categoryForm, description: e.target.value })
                    }
                    placeholder="Optional short description"
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary">
                Add Category
              </button>
            </div>
          </form>

          <div className="card">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Description</th>
                    <th>Products</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((cat) => (
                    <tr key={cat.id}>
                      <td>
                        <strong>{cat.name}</strong>
                      </td>
                      <td>{cat.description || '—'}</td>
                      <td>{cat.product_count}</td>
                      <td>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDeleteCategory(cat.id, cat.name)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                      No customer orders yet. Place a test order from the checkout page.
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <strong>#{order.id}</strong>
                      </td>
                      <td>
                        <div>{order.customer_name}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {order.customer_email}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {order.shipping_address}
                        </div>
                      </td>
                      <td>
                        {order.items.map((item) => (
                          <div key={item.id} style={{ fontSize: '0.85rem' }}>
                            {item.product_name} × {item.quantity}
                          </div>
                        ))}
                      </td>
                      <td>
                        <strong>{formatPrice(order.total_amount)}</strong>
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                          <span className={`badge badge-${order.status.toLowerCase()}`}>
                            {order.status}
                          </span>
                          <select
                            className="select"
                            style={{ padding: '4px 8px', fontSize: '0.8rem', minWidth: 120 }}
                            value={order.status}
                            onChange={(e) => handleOrderStatusChange(order.id, e.target.value)}
                          >
                            {ORDER_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        {new Date(order.created_at).toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

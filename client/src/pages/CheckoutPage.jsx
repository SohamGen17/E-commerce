import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/currency';

export default function CheckoutPage() {
  const { items, totalAmount, clearCart } = useCart();

  const [form, setForm] = useState({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    shipping_address: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const order = await api.createOrder({
        ...form,
        items: items.map((item) => ({
          product_id: item.id,
          quantity: item.quantity,
        })),
      });
      setPlacedOrder(order);
      clearCart();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="container" style={{ maxWidth: 640 }}>
        <div className="card">
          <div className="card-body" style={{ textAlign: 'center', padding: 36 }}>
            <div className="alert alert-success" style={{ display: 'inline-block' }}>
              Order Confirmed — Saved to MySQL
            </div>
            <h1 style={{ margin: '8px 0', fontSize: '1.75rem' }}>
              Thank you, {placedOrder.customer_name}!
            </h1>
            <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>
              Your order <strong>#{placedOrder.id}</strong> has been placed with status{' '}
              <strong>{placedOrder.status}</strong>.
            </p>

            <div
              style={{
                textAlign: 'left',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)',
                padding: 16,
                marginBottom: 24,
              }}
            >
              {placedOrder.items.map((item, idx) => (
                <div className="summary-row" key={idx}>
                  <span>
                    {item.product_name} × {item.quantity}
                  </span>
                  <span>{formatPrice(item.line_total)}</span>
                </div>
              ))}
              <div className="summary-row total">
                <span>Total Paid (Demo)</span>
                <span>{formatPrice(placedOrder.total_amount)}</span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
              <Link to="/" className="btn btn-primary">
                Back to Shop
              </Link>
              <Link to="/admin" className="btn btn-outline">
                View in Admin Orders
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container">
        <div className="card empty-state">
          <h2>No items to checkout</h2>
          <p>Add products to your cart before proceeding to checkout.</p>
          <Link to="/" className="btn btn-primary" style={{ marginTop: 10 }}>
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>Checkout</h1>
          <p>Enter your shipping details to place your order.</p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="split-layout">
        <form className="card" onSubmit={handleSubmit}>
          <div className="card-body">
            <h2 style={{ margin: '0 0 16px', fontSize: '1.15rem' }}>Customer Information</h2>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="customer_name">Full Name *</label>
                <input
                  id="customer_name"
                  name="customer_name"
                  className="input"
                  required
                  value={form.customer_name}
                  onChange={handleChange}
                  placeholder="Jane Doe"
                />
              </div>
              <div className="form-group">
                <label htmlFor="customer_email">Email Address *</label>
                <input
                  id="customer_email"
                  name="customer_email"
                  type="email"
                  className="input"
                  required
                  value={form.customer_email}
                  onChange={handleChange}
                  placeholder="jane@example.com"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="customer_phone">Phone Number</label>
              <input
                id="customer_phone"
                name="customer_phone"
                className="input"
                value={form.customer_phone}
                onChange={handleChange}
                placeholder="+1 555 010 2030"
              />
            </div>

            <div className="form-group">
              <label htmlFor="shipping_address">Shipping Address *</label>
              <textarea
                id="shipping_address"
                name="shipping_address"
                className="textarea"
                required
                value={form.shipping_address}
                onChange={handleChange}
                placeholder="123 Main Street, Apt 4B, City, Postal Code"
              />
            </div>

            <div className="alert alert-info" style={{ marginTop: 8 }}>
              Payment gateway is simulated for this demo. Clicking Place Order saves the order
              directly to MySQL and updates product stock.
            </div>

            <button
              type="submit"
              className="btn btn-accent btn-block"
              disabled={submitting}
            >
              {submitting ? 'Placing Order...' : `Place Order (${formatPrice(totalAmount)})`}
            </button>
          </div>
        </form>

        <aside className="card">
          <div className="card-body">
            <h2 style={{ margin: '0 0 14px', fontSize: '1.15rem' }}>Order Summary</h2>
            {items.map((item) => (
              <div className="summary-row" key={item.id}>
                <span>
                  {item.name} × {item.quantity}
                </span>
                <span>{formatPrice(item.price * item.quantity)}</span>
              </div>
            ))}
            <div className="summary-row">
              <span>Shipping</span>
              <span>Free</span>
            </div>
            <div className="summary-row total">
              <span>Total</span>
              <span>{formatPrice(totalAmount)}</span>
            </div>
            <Link to="/cart" className="btn btn-outline btn-block" style={{ marginTop: 14 }}>
              Edit Cart
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/currency';

export default function CartPage() {
  const { items, itemCount, totalAmount, updateQuantity, removeFromCart, clearCart } = useCart();

  if (items.length === 0) {
    return (
      <div className="container">
        <div className="page-header">
          <h1>Shopping Cart</h1>
        </div>
        <div className="card empty-state">
          <h2>Your cart is empty</h2>
          <p>Browse our products and add something you like.</p>
          <Link to="/" className="btn btn-primary" style={{ marginTop: 10 }}>
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>Shopping Cart</h1>
          <p>
            {itemCount} {itemCount === 1 ? 'item' : 'items'} in your cart
          </p>
        </div>
        <button className="btn btn-outline btn-sm" onClick={clearCart}>
          Clear Cart
        </button>
      </div>

      <div className="split-layout">
        <div className="card">
          <div className="card-body">
            {items.map((item) => {
              const lineTotal = item.price * item.quantity;
              return (
                <div className="cart-item" key={item.id}>
                  <img
                    src={item.image_url || '/images/placeholder.svg'}
                    alt={item.name}
                    className="cart-thumb"
                    onError={(e) => {
                      e.currentTarget.src = '/images/placeholder.svg';
                    }}
                  />

                  <div>
                    <h3 style={{ margin: '0 0 4px', fontSize: '1rem' }}>{item.name}</h3>
                    <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                      {formatPrice(item.price)} each · Max {item.stock} available
                    </div>
                  </div>

                  <div
                    className="cart-item-actions"
                    style={{ display: 'flex', alignItems: 'center', gap: 14 }}
                  >
                    <div className="qty-control">
                      <button
                        className="qty-btn"
                        aria-label="Decrease quantity"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      >
                        −
                      </button>
                      <input
                        type="number"
                        className="qty-input"
                        min="1"
                        max={item.stock}
                        value={item.quantity}
                        onChange={(e) => updateQuantity(item.id, e.target.value)}
                      />
                      <button
                        className="qty-btn"
                        aria-label="Increase quantity"
                        disabled={item.quantity >= item.stock}
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>

                    <div style={{ minWidth: 74, textAlign: 'right', fontWeight: 600 }}>
                      {formatPrice(lineTotal)}
                    </div>

                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => removeFromCart(item.id)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <aside className="card">
          <div className="card-body">
            <h2 style={{ margin: '0 0 14px', fontSize: '1.15rem' }}>Order Summary</h2>
            <div className="summary-row">
              <span>Items ({itemCount})</span>
              <span>{formatPrice(totalAmount)}</span>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              <span>Free</span>
            </div>
            <div className="summary-row total">
              <span>Total</span>
              <span>{formatPrice(totalAmount)}</span>
            </div>

            <Link
              to="/checkout"
              className="btn btn-accent btn-block"
              style={{ marginTop: 16 }}
            >
              Proceed to Checkout
            </Link>
            <Link
              to="/"
              className="btn btn-outline btn-block"
              style={{ marginTop: 8 }}
            >
              Continue Shopping
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/currency';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const outOfStock = Number(product.stock) <= 0;

  const handleAdd = () => {
    addToCart(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <article className="card product-card">
      <div className="product-image-wrap">
        <img
          src={product.image_url || '/images/placeholder.svg'}
          alt={product.name}
          onError={(e) => {
            e.currentTarget.src = '/images/placeholder.svg';
          }}
        />
      </div>

      <div className="product-content">
        <div>
          <span className="badge">{product.category_name || 'General'}</span>
        </div>
        <h3 className="product-title">{product.name}</h3>
        <p className="product-desc">{product.description || 'Quality everyday item.'}</p>

        <div className="product-meta">
          <span className="product-price">{formatPrice(product.price)}</span>
          <span className={`product-stock${outOfStock ? ' out' : ''}`}>
            {outOfStock ? 'Out of stock' : `${product.stock} in stock`}
          </span>
        </div>

        <button
          className={`btn ${added ? 'btn-accent' : 'btn-primary'} btn-block`}
          onClick={handleAdd}
          disabled={outOfStock}
        >
          {outOfStock ? 'Unavailable' : added ? 'Added to Cart' : 'Add to Cart'}
        </button>
      </div>
    </article>
  );
}

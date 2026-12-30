import { useEffect, useState } from 'react';
import { api } from '../api';
import ProductCard from '../components/ProductCard';

export default function ShopPage() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search & filter state
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    api
      .getCategories()
      .then(setCategories)
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const data = await api.getProducts({
          search,
          category: selectedCategory,
          maxPrice,
          sort,
        });
        if (active) setProducts(data);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, selectedCategory, maxPrice, sort]);

  const clearFilters = () => {
    setSearch('');
    setSelectedCategory('all');
    setMaxPrice('');
    setSort('newest');
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>Products</h1>
          <p>Browse items by category, search by keyword, and add to your cart.</p>
        </div>
        <span className="badge">
          {products.length} {products.length === 1 ? 'product' : 'products'}
        </span>
      </div>

      {/* Search & filter controls */}
      <div className="card filter-bar">
        <input
          type="text"
          className="input filter-search"
          placeholder="Search products by name or description..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <input
          type="number"
          min="0"
          step="1"
          className="input filter-control"
          placeholder="Max price (₹)"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
        />

        <select
          className="select filter-control"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="newest">Sort: Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="name_asc">Name: A to Z</option>
        </select>

        {(search || selectedCategory !== 'all' || maxPrice || sort !== 'newest') && (
          <button className="btn btn-outline btn-sm" onClick={clearFilters}>
            Reset
          </button>
        )}
      </div>

      {/* Category pills */}
      <div className="category-pills">
        <button
          className={`pill${selectedCategory === 'all' ? ' active' : ''}`}
          onClick={() => setSelectedCategory('all')}
        >
          All Categories
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            className={`pill${String(selectedCategory) === String(cat.id) ? ' active' : ''}`}
            onClick={() => setSelectedCategory(String(cat.id))}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="card empty-state">Loading products...</div>
      ) : products.length === 0 ? (
        <div className="card empty-state">
          <h3>No matching products found</h3>
          <p>Try adjusting your search query or filters.</p>
          <button className="btn btn-outline" onClick={clearFilters}>
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

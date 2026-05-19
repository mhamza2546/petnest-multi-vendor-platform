import React, { useState, useEffect, useContext, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { ProductService } from '../services/api';
import { AppContext } from '../context/AppContext';
import { CartContext } from '../context/CartContext';
import ProductCard from '../components/ProductCard';

/* ─── inline styles injected once ─── */
const shopStyles = `
  @keyframes fadeInUp {
    from { opacity: 0; transform: translateY(24px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes slideDown {
    from { opacity: 0; transform: translateY(-10px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes pulse-ring {
    0%   { box-shadow: 0 0 0 0 rgba(255,107,107,.4); }
    70%  { box-shadow: 0 0 0 10px rgba(255,107,107,0); }
    100% { box-shadow: 0 0 0 0 rgba(255,107,107,0); }
  }

  .shop-product-card {
    background: #fff;
    border-radius: 20px;
    box-shadow: 0 4px 20px rgba(0,0,0,.06);
    transition: transform .3s ease, box-shadow .3s ease;
    cursor: pointer;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    animation: fadeInUp .5s ease both;
  }
  .shop-product-card:hover {
    transform: translateY(-8px);
    box-shadow: 0 16px 40px rgba(0,0,0,.12);
  }
  .shop-product-card .card-img-wrap {
    height: 200px;
    overflow: hidden;
    background: #f8f9ff;
    display: flex; align-items: center; justify-content: center;
  }
  .shop-product-card .card-img-wrap img {
    width: 100%; height: 100%; object-fit: cover;
    transition: transform .45s ease;
  }
  .shop-product-card:hover .card-img-wrap img {
    transform: scale(1.08);
  }
  .shop-product-card .card-body-inner {
    padding: 18px 18px 16px;
    display: flex; flex-direction: column; flex: 1;
  }

  /* ── Category Dropdown ── */
  .cat-dropdown-wrapper { position: relative; }
  .cat-toggle-btn {
    display: inline-flex; align-items: center; gap: 10px;
    background: #fff;
    border: 1.5px solid #e8e8f0;
    border-radius: 50px;
    padding: 10px 22px;
    font-weight: 600;
    font-size: .95rem;
    color: #2d2d3e;
    cursor: pointer;
    transition: border-color .25s, box-shadow .25s, background .25s;
    box-shadow: 0 3px 12px rgba(0,0,0,.06);
    white-space: nowrap;
  }
  .cat-toggle-btn:hover,
  .cat-toggle-btn.open {
    border-color: var(--primary, #ff6b6b);
    background: #fff7f7;
    box-shadow: 0 4px 18px rgba(255,107,107,.15);
  }
  .cat-toggle-btn .chevron {
    display: inline-block;
    transition: transform .3s ease;
  }
  .cat-toggle-btn.open .chevron { transform: rotate(180deg); }

  .cat-dropdown-menu {
    position: absolute;
    top: calc(100% + 10px);
    right: 0;
    min-width: 220px;
    background: #fff;
    border-radius: 18px;
    box-shadow: 0 12px 48px rgba(0,0,0,.14);
    padding: 10px;
    z-index: 9999;
    animation: slideDown .25s ease;
    border: 1px solid #f0f0f8;
  }
  .cat-dropdown-menu .cat-item {
    display: flex; align-items: center; gap: 12px;
    padding: 11px 16px;
    border-radius: 12px;
    cursor: pointer;
    font-size: .92rem;
    font-weight: 500;
    color: #555;
    transition: background .2s, color .2s, transform .15s;
  }
  .cat-dropdown-menu .cat-item:hover {
    background: #f8f7ff;
    color: var(--primary, #ff6b6b);
    transform: translateX(3px);
  }
  .cat-dropdown-menu .cat-item.active {
    background: linear-gradient(135deg, #ff6b6b11, #ff8e5311);
    color: var(--primary, #ff6b6b);
    font-weight: 700;
  }
  .cat-dropdown-menu .cat-item .cat-dot {
    width: 10px; height: 10px;
    border-radius: 50%;
    background: #ddd;
    flex-shrink: 0;
    transition: background .2s, transform .2s;
  }
  .cat-dropdown-menu .cat-item.active .cat-dot,
  .cat-dropdown-menu .cat-item:hover .cat-dot {
    background: var(--primary, #ff6b6b);
    transform: scale(1.3);
  }

  /* Add to cart button */
  .btn-add-cart {
    width: 40px; height: 40px;
    border-radius: 50%;
    background: #2d2d3e;
    color: #fff;
    border: none;
    display: flex; align-items: center; justify-content: center;
    font-size: .88rem;
    transition: background .25s, transform .2s;
    flex-shrink: 0;
  }
  .btn-add-cart:hover {
    background: var(--primary, #ff6b6b);
    transform: scale(1.12);
    animation: pulse-ring 1s ease;
  }

  /* Active category badge */
  .active-cat-badge {
    display: inline-flex; align-items: center; gap: 6px;
    background: linear-gradient(135deg, #ff6b6b22, #ff8e5322);
    color: var(--primary, #ff6b6b);
    border-radius: 50px;
    padding: 4px 14px;
    font-size: .82rem;
    font-weight: 700;
    border: 1px solid #ff6b6b33;
  }
`;

const categoryMeta = {
  'All':         { icon: '🛍️', label: 'All Products' },
  'Food':        { icon: '🍖', label: 'Food' },
  'Toys':        { icon: '🧸', label: 'Toys' },
  'Medication':  { icon: '💊', label: 'Medication' },
  'Accessories': { icon: '🎀', label: 'Accessories' },
  'Grooming':    { icon: '✂️', label: 'Grooming' },
  'Other':       { icon: '📦', label: 'Other' },
};

const Shop = () => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const initialCategory = queryParams.get('category') || 'All';

  const { user, searchQuery, setSearchQuery } = useContext(AppContext);
  const { addToCart } = useContext(CartContext);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);
  const dropdownRef = useRef(null);

  const categories = ['All', 'Food', 'Toys', 'Accessories', 'Grooming', 'Other'];

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    const loadProducts = async () => {
      setLoading(true);
      try {
        const filters = {};
        if (selectedCategory !== 'All') filters.category = selectedCategory;
        if (debouncedSearch) filters.search = debouncedSearch;
        if (minPrice) filters.minPrice = minPrice;
        if (maxPrice) filters.maxPrice = maxPrice;

        const data = await ProductService.getAllProducts(filters);
        setProducts(data);
      } catch (err) {
        console.error('Failed to fetch products', err);
      } finally {
        setLoading(false);
      }
    };
    loadProducts();
  }, [selectedCategory, debouncedSearch, minPrice, maxPrice]);

  const selectCategory = (cat) => {
    setSelectedCategory(cat);
    setDropdownOpen(false);
  };

  return (
    <>
      {/* Inject styles once */}
      <style>{shopStyles}</style>

      <div style={{ background: '#f5f6fa', minHeight: '100vh', paddingTop: '48px', paddingBottom: '60px' }}>
        <div className="container">

          {/* ── Page Header ── */}
          <div className="text-center mb-4" style={{ animation: 'fadeInUp .5s ease' }}>
            <h1 className="display-4 fw-bold" style={{ color: 'var(--text-dark, #2d2d3e)' }}>
              PetNest Shop
            </h1>
            <p className="lead text-muted">The best premium supplies for your furry friends.</p>
          </div>

          {/* ── Toolbar Row: result count (left) + filters (right) ── */}
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-4"
               style={{ animation: 'fadeInUp .5s ease .1s both', position: 'relative', zIndex: 1000 }}>

            {/* Left: count + active filters badge */}
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <span className="text-muted fw-semibold" style={{ fontSize: '.92rem' }}>
                {loading ? 'Loading…' : `${products.length} product${products.length !== 1 ? 's' : ''}`}
              </span>
              {selectedCategory !== 'All' && (
                <span className="active-cat-badge">
                  {categoryMeta[selectedCategory]?.icon} {selectedCategory}
                  <button
                    onClick={() => setSelectedCategory('All')}
                    style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', lineHeight: 1, color: 'inherit', fontSize: '1rem', marginLeft: '6px' }}
                    title="Clear filter"
                  >✕</button>
                </span>
              )}
              {searchQuery && (
                <span className="active-cat-badge">
                  🔍 "{searchQuery}"
                  <button
                    onClick={() => setSearchQuery('')}
                    style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', lineHeight: 1, color: 'inherit', fontSize: '1rem', marginLeft: '6px' }}
                    title="Clear search"
                  >✕</button>
                </span>
              )}
            </div>

            {/* Right: Price filters + category dropdown */}
            <div className="d-flex align-items-center gap-3 flex-wrap">
              <div className="d-flex align-items-center gap-2 bg-white px-3 py-2 rounded-pill shadow-sm border">
                <span className="small fw-bold text-muted">$</span>
                <input
                  type="number"
                  placeholder="Min"
                  className="border-0 shadow-none small"
                  style={{ width: '60px', outline: 'none', fontSize: '0.85rem' }}
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                />
                <span className="text-muted mx-1">/</span>
                <input
                  type="number"
                  placeholder="Max"
                  className="border-0 shadow-none small"
                  style={{ width: '60px', outline: 'none', fontSize: '0.85rem' }}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                />
              </div>

              <div className="cat-dropdown-wrapper" ref={dropdownRef}>
                <button
                  className={`cat-toggle-btn ${dropdownOpen ? 'open' : ''}`}
                  onClick={() => setDropdownOpen(v => !v)}
                >
                  <span>{categoryMeta[selectedCategory]?.icon}</span>
                  <span>{categoryMeta[selectedCategory]?.label}</span>
                  <span className="chevron">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="6 9 12 15 18 9"/>
                    </svg>
                  </span>
                </button>

                {dropdownOpen && (
                  <div className="cat-dropdown-menu">
                    {categories.map((cat) => (
                      <div
                        key={cat}
                        className={`cat-item ${selectedCategory === cat ? 'active' : ''}`}
                        onClick={() => selectCategory(cat)}
                      >
                        <span className="cat-dot"></span>
                        <span style={{ fontSize: '1.1rem' }}>{categoryMeta[cat]?.icon}</span>
                        <span>{categoryMeta[cat]?.label}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── Products Grid ── */}
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-danger" role="status"></div>
              <p className="mt-3 text-muted">Fetching products…</p>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-5" style={{ animation: 'fadeInUp .5s ease' }}>
              <span style={{ fontSize: '3.5rem' }}>🐾</span>
              <p className="mt-3 text-muted fw-semibold">No products in this category yet.</p>
            </div>
          ) : (
            <div className="row g-4">
              {products.map((product, idx) => (
                <div
                  key={product.id}
                  className="col-6 col-md-4 col-lg-3"
                  style={{ animationDelay: `${idx * 0.07}s` }}
                >
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Shop;

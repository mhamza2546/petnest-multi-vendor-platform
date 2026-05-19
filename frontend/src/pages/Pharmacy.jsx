import React, { useState, useEffect, useContext, useRef } from 'react';
import { ProductService } from '../services/api';
import { AppContext } from '../context/AppContext';
import { CartContext } from '../context/CartContext';
import ProductCard from '../components/ProductCard';

/* ─── inline styles for Pharmacy ─── */
const pharmacyStyles = `
  .pharmacy-hero {
    background: linear-gradient(135deg, #00b09b 0%, #96c93d 100%);
    color: white;
    padding: 60px 0;
    border-radius: 0 0 50px 50px;
    margin-bottom: 40px;
    box-shadow: 0 10px 30px rgba(0,176,155,0.2);
  }
  .med-badge {
    background: #e8f5e9;
    color: #2e7d32;
    font-weight: 700;
    border-radius: 50px;
    padding: 5px 15px;
    font-size: 0.8rem;
    text-transform: uppercase;
  }
`;

const Pharmacy = () => {
  const { searchQuery, setSearchQuery } = useContext(AppContext);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  useEffect(() => {
    const loadMeds = async () => {
      setLoading(true);
      try {
        const filters = { category: 'Medication' };
        if (searchQuery) filters.search = searchQuery;
        if (minPrice) filters.minPrice = minPrice;
        if (maxPrice) filters.maxPrice = maxPrice;

        const data = await ProductService.getAllProducts(filters);
        setProducts(data);
      } catch (err) {
        console.error('Failed to fetch medications', err);
      } finally {
        setLoading(false);
      }
    };
    loadMeds();
  }, [searchQuery, minPrice, maxPrice]);

  return (
    <>
      <style>{pharmacyStyles}</style>

      <div style={{ background: '#f0f4f8', minHeight: '100vh', paddingBottom: '80px' }}>
        
        {/* Pharmacy Hero */}
        <div className="pharmacy-hero text-center">
            <div className="container">
                <span className="badge bg-white text-success rounded-pill px-3 py-2 mb-3 fw-bold shadow-sm">
                    <i className="fa-solid fa-staff-snake me-2"></i>PetNest Pharmacy
                </span>
                <h1 className="display-4 fw-bold mb-3">Healthcare for your Pets</h1>
                <p className="lead opacity-90">Trusted medications, supplements, and wellness products from top vendors.</p>
            </div>
        </div>

        <div className="container">
          {/* Filters Row */}
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-5 px-3">
            <div className="d-flex align-items-center gap-3">
                <h4 className="fw-bold m-0 text-dark">Available Medicines</h4>
                <span className="badge bg-white text-muted border rounded-pill px-3 py-2">
                    {loading ? '...' : products.length} Products
                </span>
            </div>

            <div className="d-flex align-items-center gap-3">
                <div className="d-flex align-items-center gap-2 bg-white px-3 py-2 rounded-pill shadow-sm border">
                    <span className="small fw-bold text-muted">$</span>
                    <input type="number" placeholder="Min" className="border-0 shadow-none small" style={{ width: '60px', outline: 'none' }} value={minPrice} onChange={(e) => setMinPrice(e.target.value)} />
                    <span className="text-muted mx-1">/</span>
                    <input type="number" placeholder="Max" className="border-0 shadow-none small" style={{ width: '60px', outline: 'none' }} value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
                </div>
            </div>
          </div>

          {/* Grid */}
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-success" role="status"></div>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-5 bg-white rounded-5 shadow-sm">
              <i className="fa-solid fa-notes-medical fa-4x text-muted opacity-25 mb-4"></i>
              <p className="text-muted fw-semibold">No medications found matching your criteria.</p>
              <button className="btn btn-outline-success rounded-pill px-4 mt-2" onClick={() => {setSearchQuery(''); setMinPrice(''); setMaxPrice('');}}>Reset Filters</button>
            </div>
          ) : (
            <div className="row g-4">
              {products.map((product) => (
                <div key={product.id} className="col-6 col-md-4 col-lg-3">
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

export default Pharmacy;

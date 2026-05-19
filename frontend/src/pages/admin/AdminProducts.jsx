import React, { useState, useEffect } from 'react';
import { AdminService } from '../../services/api';

const AdminProducts = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const data = await AdminService.getAllProducts();
            setProducts(data);
        } catch (err) {
            console.error('Failed to load products:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchProducts(); }, []);

    const handleDelete = async (id) => {
        if (!window.confirm('Permanently delete this product from the platform?')) return;
        try {
            await AdminService.deleteProduct(id);
            setProducts(prev => prev.filter(p => p.id !== id));
        } catch (err) {
            alert('Failed to delete: ' + err.message);
        }
    };

    const filtered = products.filter(p =>
        p.name?.toLowerCase().includes(search.toLowerCase()) ||
        p.vendor_name?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="animate-on-load">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="fw-bold m-0">All Products</h2>
                <span className="badge bg-dark rounded-pill px-3 py-2 fs-6">{products.length} Total</span>
            </div>

            <div className="card border-0 shadow-sm rounded-4">
                <div className="card-header bg-white border-bottom-0 pt-4 px-4 pb-0">
                    <div className="position-relative w-50">
                        <i className="fa-solid fa-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
                        <input type="text" className="form-control rounded-pill ps-5 bg-light border-0"
                            placeholder="Search by product name or vendor..."
                            value={search} onChange={e => setSearch(e.target.value)} />
                    </div>
                </div>
                <div className="card-body p-4">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle">
                            <thead className="text-muted text-uppercase small" style={{ letterSpacing: '1px' }}>
                                <tr>
                                    <th>Product</th>
                                    <th>Category</th>
                                    <th>Vendor</th>
                                    <th>Price</th>
                                    <th>Stock</th>
                                    <th className="text-end">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan="6" className="text-center py-5"><div className="spinner-border text-primary"></div></td></tr>
                                ) : filtered.length === 0 ? (
                                    <tr><td colSpan="6" className="text-center py-5 text-muted">No products found.</td></tr>
                                ) : filtered.map(prod => (
                                    <tr key={prod.id}>
                                        <td>
                                            <div className="d-flex align-items-center gap-3">
                                                {prod.image_url
                                                    ? <img src={prod.image_url} alt={prod.name} className="rounded-3 object-fit-cover" style={{ width: '48px', height: '48px' }} />
                                                    : <div className="rounded-3 bg-light d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}><i className="fa-solid fa-box text-muted"></i></div>
                                                }
                                                <span className="fw-bold">{prod.name}</span>
                                            </div>
                                        </td>
                                        <td><span className="badge bg-light text-dark border">{prod.category}</span></td>
                                        <td className="text-muted">{prod.vendor_name}</td>
                                        <td className="fw-bold">${Number(prod.price).toFixed(2)}</td>
                                        <td>
                                            {prod.stock > 0
                                                ? <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-3">{prod.stock} in stock</span>
                                                : <span className="badge bg-danger bg-opacity-10 text-danger rounded-pill px-3">Out of stock</span>
                                            }
                                        </td>
                                        <td className="text-end">
                                            <button onClick={() => handleDelete(prod.id)} className="btn btn-sm btn-light rounded-circle shadow-sm" title="Delete Product">
                                                <i className="fa-solid fa-trash text-danger"></i>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminProducts;

import React, { useState, useEffect } from 'react';
import { ProductService, VendorService } from '../../services/api';

const VendorMedications = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({ name: '', price: '', description: '', category: 'Medication', image_url: '', stock: '', is_available: true });
    const [formError, setFormError] = useState('');
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploading(true);
        const uploadData = new FormData();
        uploadData.append('image', file);

        try {
            const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
            const res = await fetch(`${API_URL}/upload`, {
                method: 'POST',
                body: uploadData
            });
            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || 'Failed to upload');
            }
            const data = await res.json();
            setFormData(prev => ({ ...prev, image_url: data.url }));
        } catch (err) {
            console.error('Upload Error:', err);
            alert(`Failed to upload image: ${err.message}`);
        } finally {
            setUploading(false);
        }
    };

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const data = await VendorService.getProducts();
            // Filter only medications
            const meds = data.filter(p => p.category === 'Medication');
            setProducts(meds);
        } catch (err) {
            console.error("Failed to load medications:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchProducts(); }, []);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleEditClick = (prod) => {
        setEditingProduct(prod);
        setFormData({
            name: prod.name || '',
            price: prod.price || '',
            description: prod.description || '',
            category: 'Medication',
            image_url: prod.image_url || '',
            stock: prod.stock || '',
            is_available: prod.is_available === undefined ? true : prod.is_available
        });
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleAddProduct = async (e) => {
        e.preventDefault();
        setSaving(true);
        setFormError('');
        try {
            if (editingProduct) {
                await VendorService.updateProduct(editingProduct.id, formData);
            } else {
                await VendorService.createProduct(formData);
            }
            setShowForm(false);
            setEditingProduct(null);
            setFormData({ name: '', price: '', description: '', category: 'Medication', image_url: '', stock: '', is_available: true });
            fetchProducts();
        } catch (err) {
            setFormError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this medication?')) return;
        try {
            await VendorService.deleteProduct(id);
            fetchProducts();
        } catch (err) {
            alert(err.message);
        }
    };

    const filtered = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

    return (
        <div className="animate-on-load">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="fw-bold m-0"><i className="fa-solid fa-pills me-2 text-primary"></i>Medications Management</h2>
                <button className="btn btn-premium shadow-sm" onClick={() => {
                    setShowForm(!showForm);
                    if (showForm) {
                        setEditingProduct(null);
                        setFormData({ name: '', price: '', description: '', category: 'Medication', image_url: '', stock: '', is_available: true });
                    }
                }}>
                    <i className={`fa-solid ${showForm ? 'fa-times' : 'fa-plus'} me-2`}></i>{showForm ? 'Cancel' : 'List New Medication'}
                </button>
            </div>

            {showForm && (
                <div className="card border-0 shadow-sm rounded-4 mb-4 p-4 animate-on-load">
                    <h5 className="fw-bold mb-3">{editingProduct ? 'Edit Medication' : 'New Medication'}</h5>
                    {formError && <div className="alert alert-danger py-2 small">{formError}</div>}
                    <form onSubmit={handleAddProduct} className="row g-3">
                        <div className="col-md-6"><label className="small fw-bold text-muted ms-2">Medicine Name *</label><input name="name" className="form-control rounded-pill" placeholder="e.g. Advantix Flea Treatment" value={formData.name} onChange={handleChange} required /></div>
                        <div className="col-md-3"><label className="small fw-bold text-muted ms-2">Price ($) *</label><input name="price" type="number" step="0.01" className="form-control rounded-pill" placeholder="0.00" value={formData.price} onChange={handleChange} required /></div>
                        <div className="col-md-3"><label className="small fw-bold text-muted ms-2">Stock Units</label><input name="stock" type="number" className="form-control rounded-pill" placeholder="Available units" value={formData.stock} onChange={handleChange} /></div>
                        
                        <div className="col-md-6 d-flex align-items-center gap-3 mt-4">
                            <div className="flex-grow-1">
                                <label className="form-label ms-2 small text-muted mb-1">Medication Image</label>
                                <input type="file" accept="image/*" className="form-control rounded-pill" onChange={handleImageUpload} />
                            </div>
                            {uploading && <div className="spinner-border spinner-border-sm text-primary mt-4"></div>}
                            {formData.image_url && <span className="small text-success text-nowrap mt-4"><i className="fa-solid fa-check-circle me-1"></i>Uploaded</span>}
                        </div>
                        <div className="col-md-6 mt-4">
                             <label className="form-label ms-2 small text-muted mb-1">Availability Status</label>
                             <select name="is_available" className="form-select rounded-pill" value={formData.is_available} onChange={(e) => setFormData({ ...formData, is_available: e.target.value === 'true' })}>
                                <option value="true">In Stock / Available</option>
                                <option value="false">Out of Stock / Hide</option>
                            </select>
                        </div>
                        <div className="col-12 mt-3"><textarea name="description" className="form-control rounded-3" rows="3" placeholder="Usage instructions, dosage info, or side effects..." value={formData.description} onChange={handleChange}></textarea></div>
                        <div className="col-12 text-end">
                            <button type="submit" className="btn btn-premium rounded-pill px-5 py-2 fw-bold" disabled={saving}>{saving ? 'Saving...' : 'Save Medication'}</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="card border-0 shadow-sm rounded-4">
                <div className="card-header bg-white border-bottom-0 pt-4 px-4 pb-0 d-flex justify-content-between">
                    <div className="position-relative w-50">
                        <i className="fa-solid fa-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
                        <input type="text" className="form-control rounded-pill ps-5 bg-light border-0" placeholder="Search medications..." value={search} onChange={e => setSearch(e.target.value)} />
                    </div>
                </div>
                <div className="card-body p-4">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle">
                            <thead className="text-muted text-uppercase small" style={{ letterSpacing: '1px' }}>
                                <tr>
                                    <th>Medicine</th><th>Price</th><th>Stock</th><th>Status</th><th className="text-end">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan="5" className="text-center py-5 text-muted"><i className="fa-solid fa-spinner fa-spin me-2"></i>Loading...</td></tr>
                                ) : filtered.length === 0 ? (
                                    <tr><td colSpan="5" className="text-center py-5 text-muted">No medications listed yet.</td></tr>
                                ) : filtered.map((prod) => (
                                    <tr key={prod.id}>
                                        <td>
                                            <div className="d-flex align-items-center gap-3">
                                                {prod.image_url
                                                    ? <img src={prod.image_url} alt="Medicine" className="rounded-3 object-fit-cover" style={{ width: '50px', height: '50px' }} />
                                                    : <div className="rounded-3 bg-light d-flex align-items-center justify-content-center" style={{ width: '50px', height: '50px' }}><i className="fa-solid fa-prescription-bottle-medical text-muted"></i></div>
                                                }
                                                <span className="fw-bold">{prod.name}</span>
                                            </div>
                                        </td>
                                        <td className="fw-bold">${Number(prod.price).toFixed(2)}</td>
                                        <td>{prod.stock > 0 ? <span className="text-dark">{prod.stock} units</span> : <span className="text-danger fw-bold">Out of stock</span>}</td>
                                        <td>
                                            {prod.is_available ? (
                                                <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-3 py-2">Available</span>
                                            ) : (
                                                <span className="badge bg-warning bg-opacity-10 text-warning rounded-pill px-3 py-2">Unavailable</span>
                                            )}
                                        </td>
                                        <td className="text-end text-nowrap">
                                            <button onClick={() => handleEditClick(prod)} className="btn btn-sm btn-light rounded-circle me-2" title="Edit"><i className="fa-solid fa-pen text-primary"></i></button>
                                            <button onClick={() => handleDelete(prod.id)} className="btn btn-sm btn-light rounded-circle" title="Delete"><i className="fa-solid fa-trash text-danger"></i></button>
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

export default VendorMedications;

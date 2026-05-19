import React, { useState, useEffect } from 'react';
import { PetService, VendorService } from '../../services/api';

const VendorPets = () => {
    const [pets, setPets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({ name: '', breed: '', age: '', gender: 'Male', health_status: '', vaccination: false, price: '', image_url: '', is_available: true });
    const [formError, setFormError] = useState('');
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [editingPet, setEditingPet] = useState(null);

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

    const fetchPets = async () => {
        setLoading(true);
        try {
            const data = await VendorService.getPets();
            setPets(data);
        } catch (err) {
            console.error("Failed to load pets:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchPets(); }, []);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleEditClick = (pet) => {
        setEditingPet(pet);
        setFormData({
            name: pet.name || '',
            breed: pet.breed || '',
            age: pet.age || '',
            gender: pet.gender || 'Male',
            health_status: pet.health_status || '',
            vaccination: pet.vaccination ? true : false,
            price: pet.price || '',
            image_url: pet.image_url || '',
            is_available: pet.is_available === undefined ? true : pet.is_available
        });
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleAddPet = async (e) => {
        e.preventDefault();
        setSaving(true);
        setFormError('');
        try {
            if (editingPet) {
                await VendorService.updatePet(editingPet.id, formData);
            } else {
                await VendorService.createPet(formData);
            }
            setShowForm(false);
            setEditingPet(null);
            setFormData({ name: '', breed: '', age: '', gender: 'Male', health_status: '', vaccination: false, price: '', image_url: '', is_available: true });
            fetchPets();
        } catch (err) {
            setFormError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to remove this pet listing?')) return;
        try {
            await VendorService.deletePet(id);
            fetchPets();
        } catch (err) {
            alert(err.message);
        }
    };

    const filtered = pets.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.breed.toLowerCase().includes(search.toLowerCase()));

    return (
        <div className="animate-on-load">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="fw-bold m-0">Adoption Listings</h2>
                <button className="btn btn-premium shadow-sm" onClick={() => {
                    setShowForm(!showForm);
                    if (showForm) {
                        setEditingPet(null);
                        setFormData({ name: '', breed: '', age: '', gender: 'Male', health_status: '', vaccination: false, price: '', image_url: '', is_available: true });
                    }
                }}>
                    <i className={`fa-solid ${showForm ? 'fa-times' : 'fa-plus'} me-2`}></i>{showForm ? 'Cancel' : 'List New Pet'}
                </button>
            </div>

            {/* ADD PET FORM */}
            {showForm && (
                <div className="card border-0 shadow-sm rounded-4 mb-4 p-4 animate-on-load">
                    <h5 className="fw-bold mb-3">{editingPet ? 'Edit Pet Listing' : 'New Pet Listing'}</h5>
                    {formError && <div className="alert alert-danger py-2 small">{formError}</div>}
                    <form onSubmit={handleAddPet} className="row g-3">
                        <div className="col-md-4"><input name="name" className="form-control rounded-pill" placeholder="Pet Name *" value={formData.name} onChange={handleChange} required /></div>
                        <div className="col-md-4"><input name="breed" className="form-control rounded-pill" placeholder="Breed *" value={formData.breed} onChange={handleChange} required /></div>
                        <div className="col-md-4"><input name="age" className="form-control rounded-pill" placeholder="Age (e.g. 6 Months) *" value={formData.age} onChange={handleChange} required /></div>
                        <div className="col-md-4">
                            <select name="gender" className="form-select rounded-pill" value={formData.gender} onChange={handleChange}>
                                <option>Male</option><option>Female</option><option>Unknown</option>
                            </select>
                        </div>
                        <div className="col-md-4"><input name="health_status" className="form-control rounded-pill" placeholder="Health Status" value={formData.health_status} onChange={handleChange} /></div>
                        <div className="col-md-4"><input name="price" type="number" step="0.01" className="form-control rounded-pill" placeholder="Price (0 = Free)" value={formData.price} onChange={handleChange} /></div>
                        <div className="col-md-4">
                            <select name="vaccination" className="form-select rounded-pill" value={formData.vaccination} onChange={(e) => setFormData({ ...formData, vaccination: e.target.value === 'true' })}>
                                <option value="false">Not Vaccinated</option>
                                <option value="true">Fully Vaccinated</option>
                            </select>
                        </div>
                        <div className="col-md-4">
                            <select name="is_available" className="form-select rounded-pill" value={formData.is_available} onChange={(e) => setFormData({ ...formData, is_available: e.target.value === 'true' })}>
                                <option value="true">Available</option>
                                <option value="false">Unavailable / Pending</option>
                            </select>
                        </div>
                        <div className="col-12 d-flex align-items-center gap-3">
                            <div className="flex-grow-1">
                                <label className="form-label ms-2 small text-muted mb-1">Browse Pet Image</label>
                                <input type="file" accept="image/*" className="form-control rounded-pill" onChange={handleImageUpload} />
                            </div>
                            {uploading && <div className="spinner-border spinner-border-sm text-primary mt-4"></div>}
                            {formData.image_url && <span className="small text-success text-nowrap mt-4"><i className="fa-solid fa-check-circle me-1"></i>Uploaded</span>}
                        </div>
                        <div className="col-12 text-end mt-4">
                            <button type="submit" className="btn btn-premium rounded-pill px-4" disabled={saving}>{saving ? 'Saving...' : 'Save Pet'}</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="card border-0 shadow-sm rounded-4">
                <div className="card-header bg-white border-bottom-0 pt-4 px-4 pb-0 d-flex justify-content-between">
                    <div className="position-relative w-50">
                        <i className="fa-solid fa-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
                        <input type="text" className="form-control rounded-pill ps-5 bg-light border-0" placeholder="Search pets..." value={search} onChange={e => setSearch(e.target.value)} />
                    </div>
                </div>
                <div className="card-body p-4">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle">
                            <thead className="text-muted text-uppercase small" style={{ letterSpacing: '1px' }}>
                                <tr>
                                    <th>Pet Name</th><th>Breed</th><th>Age & Gender</th><th>Health</th><th>Status</th><th className="text-end">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan="6" className="text-center py-5 text-muted"><i className="fa-solid fa-spinner fa-spin me-2"></i>Loading...</td></tr>
                                ) : filtered.length === 0 ? (
                                    <tr><td colSpan="6" className="text-center py-5 text-muted">No pets listed yet.</td></tr>
                                ) : filtered.map((pet) => (
                                    <tr key={pet.id}>
                                        <td>
                                            <div className="d-flex align-items-center gap-3">
                                                {pet.image_url
                                                    ? <img src={pet.image_url} alt="Pet" className="rounded-circle object-fit-cover shadow-sm" style={{ width: '50px', height: '50px' }} />
                                                    : <div className="rounded-circle bg-light d-flex align-items-center justify-content-center" style={{ width: '50px', height: '50px' }}><i className="fa-solid fa-paw text-muted"></i></div>
                                                }
                                                <span className="fw-bold">{pet.name}</span>
                                            </div>
                                        </td>
                                        <td className="text-muted">{pet.breed}</td>
                                        <td>
                                            <span className="d-block text-dark">{pet.age}</span>
                                            <span className="small text-muted">{pet.gender}</span>
                                        </td>
                                        <td><span className="badge bg-light text-dark border"><i className="fa-solid fa-notes-medical text-primary me-1"></i>{pet.health_status ? pet.health_status.split(',')[0] : 'N/A'}</span></td>
                                        <td><span className={`badge rounded-pill px-3 py-2 ${pet.is_available ? 'bg-success bg-opacity-10 text-success' : 'bg-warning bg-opacity-10 text-warning'}`}>{pet.is_available ? 'Available' : 'Pending'}</span></td>
                                        <td className="text-end text-nowrap">
                                            <button onClick={() => handleEditClick(pet)} className="btn btn-sm btn-light rounded-circle me-2" title="Edit"><i className="fa-solid fa-pen text-primary"></i></button>
                                            <button onClick={() => handleDelete(pet.id)} className="btn btn-sm btn-light rounded-circle" title="Delete"><i className="fa-solid fa-trash text-danger"></i></button>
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

export default VendorPets;

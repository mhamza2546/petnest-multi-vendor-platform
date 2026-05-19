import React, { useState, useEffect } from 'react';
import { MedicationService } from '../services/api';
import { Link } from 'react-router-dom';

const MyPetMedications = () => {
    const [medications, setMedications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showAddModal, setShowAddModal] = useState(false);
    const [formData, setFormData] = useState({
        pet_name: '',
        medication_name: '',
        dosage: '',
        frequency: '',
        start_date: '',
        end_date: '',
        notes: ''
    });

    const fetchMedications = async () => {
        setLoading(true);
        try {
            const data = await MedicationService.getMedications();
            setMedications(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMedications();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await MedicationService.addMedication(formData);
            setShowAddModal(false);
            setFormData({ pet_name: '', medication_name: '', dosage: '', frequency: '', start_date: '', end_date: '', notes: '' });
            fetchMedications();
            alert("Medication added successfully!");
        } catch (err) {
            alert(err.message);
        }
    };

    const handleUpdateStatus = async (id, status) => {
        try {
            await MedicationService.updateStatus(id, status);
            fetchMedications();
        } catch (err) {
            alert(err.message);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this record?")) return;
        try {
            await MedicationService.deleteMedication(id);
            fetchMedications();
        } catch (err) {
            alert(err.message);
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'active': return <span className="badge bg-success rounded-pill px-3">Active</span>;
            case 'completed': return <span className="badge bg-secondary rounded-pill px-3">Completed</span>;
            case 'discontinued': return <span className="badge bg-danger rounded-pill px-3">Discontinued</span>;
            default: return null;
        }
    };

    return (
        <div style={{ background: '#f8f9fa', minHeight: '100vh', paddingBottom: '80px' }}>
            <div className="bg-white border-bottom py-5 mb-5 shadow-sm">
                <div className="container">
                    <div className="row align-items-center">
                        <div className="col-md-6">
                            <h1 className="display-5 fw-bold mb-2">Pet Medication Tracker</h1>
                            <p className="lead text-muted mb-0">Manage and track your pets' healthcare routines.</p>
                        </div>
                        <div className="col-md-6 text-md-end mt-4 mt-md-0">
                            <button className="btn btn-premium rounded-pill px-4 py-3 fw-bold shadow-sm" onClick={() => setShowAddModal(true)}>
                                <i className="fa-solid fa-plus-circle me-2"></i> Add New Medication
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container">
                {loading ? (
                    <div className="text-center py-5">
                        <div className="spinner-border text-primary" role="status"></div>
                    </div>
                ) : medications.length === 0 ? (
                    <div className="bg-white rounded-4 shadow-sm p-5 text-center border">
                        <i className="fa-solid fa-pills fa-4x text-muted opacity-25 mb-4"></i>
                        <h3>No Medications Tracked</h3>
                        <p className="text-muted">Keep your pets healthy by tracking their medication schedules here.</p>
                        <button className="btn btn-primary rounded-pill px-4 py-2 mt-3" onClick={() => setShowAddModal(true)}>Get Started</button>
                    </div>
                ) : (
                    <div className="row g-4">
                        {medications.map(med => (
                            <div className="col-lg-4 col-md-6" key={med.id}>
                                <div className="card border-0 shadow-sm rounded-4 h-100 transition-all hover-float">
                                    <div className="card-body p-4">
                                        <div className="d-flex justify-content-between align-items-start mb-3">
                                            <div>
                                                <h5 className="fw-bold text-dark mb-0">{med.medication_name}</h5>
                                                <span className="text-primary small fw-bold"><i className="fa-solid fa-paw me-1"></i> {med.pet_name}</span>
                                            </div>
                                            {getStatusBadge(med.status)}
                                        </div>
                                        
                                        <div className="bg-light rounded-3 p-3 mb-3 border-start border-4 border-primary">
                                            <div className="row g-2">
                                                <div className="col-6">
                                                    <small className="text-muted d-block text-uppercase fw-bold" style={{ fontSize: '0.65rem' }}>Dosage</small>
                                                    <span className="small fw-bold">{med.dosage || 'N/A'}</span>
                                                </div>
                                                <div className="col-6 text-end">
                                                    <small className="text-muted d-block text-uppercase fw-bold" style={{ fontSize: '0.65rem' }}>Frequency</small>
                                                    <span className="small fw-bold">{med.frequency || 'N/A'}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mb-3">
                                            <small className="text-muted d-block mb-1"><i className="fa-solid fa-calendar-alt me-1"></i> Duration</small>
                                            <p className="small mb-0 fw-bold">
                                                {med.start_date ? new Date(med.start_date).toLocaleDateString() : '?'} 
                                                <i className="fa-solid fa-arrow-right mx-2 text-muted" style={{ fontSize: '0.7rem' }}></i>
                                                {med.end_date ? new Date(med.end_date).toLocaleDateString() : 'Continuous'}
                                            </p>
                                        </div>

                                        {med.notes && (
                                            <div className="mb-4">
                                                <small className="text-muted d-block mb-1"><i className="fa-solid fa-sticky-note me-1"></i> Notes</small>
                                                <p className="small text-muted mb-0 italic">"{med.notes}"</p>
                                            </div>
                                        )}

                                        <div className="dropdown mt-auto">
                                            <button className="btn btn-light btn-sm w-100 rounded-pill dropdown-toggle" data-bs-toggle="dropdown">
                                                Manage Record
                                            </button>
                                            <ul className="dropdown-menu dropdown-menu-end border-0 shadow-sm p-2 rounded-3">
                                                <li><button className="dropdown-item py-2 small" onClick={() => handleUpdateStatus(med.id, 'active')}>Set Active</button></li>
                                                <li><button className="dropdown-item py-2 small" onClick={() => handleUpdateStatus(med.id, 'completed')}>Mark Completed</button></li>
                                                <li><button className="dropdown-item py-2 small" onClick={() => handleUpdateStatus(med.id, 'discontinued')}>Discontinue</button></li>
                                                <li><hr className="dropdown-divider" /></li>
                                                <li><button className="dropdown-item py-2 small text-danger" onClick={() => handleDelete(med.id)}>Delete Record</button></li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Add Medication Modal */}
            {showAddModal && (
                <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 rounded-4 shadow-lg">
                            <div className="modal-header border-0 pb-0">
                                <h5 className="fw-bold">Add Medication Record</h5>
                                <button type="button" className="btn-close" onClick={() => setShowAddModal(false)}></button>
                            </div>
                            <form onSubmit={handleSubmit}>
                                <div className="modal-body p-4">
                                    <div className="row g-3">
                                        <div className="col-md-6">
                                            <label className="form-label small fw-bold">Pet's Name</label>
                                            <input type="text" className="form-control rounded-3" name="pet_name" value={formData.pet_name} onChange={handleChange} required placeholder="e.g. Buddy" />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label small fw-bold">Medication Name</label>
                                            <input type="text" className="form-control rounded-3" name="medication_name" value={formData.medication_name} onChange={handleChange} required placeholder="e.g. Advantix" />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label small fw-bold">Dosage</label>
                                            <input type="text" className="form-control rounded-3" name="dosage" value={formData.dosage} onChange={handleChange} placeholder="e.g. 5ml / 1 pill" />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label small fw-bold">Frequency</label>
                                            <input type="text" className="form-control rounded-3" name="frequency" value={formData.frequency} onChange={handleChange} placeholder="e.g. Twice a day" />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label small fw-bold">Start Date</label>
                                            <input type="date" className="form-control rounded-3" name="start_date" value={formData.start_date} onChange={handleChange} />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label small fw-bold">End Date (Optional)</label>
                                            <input type="date" className="form-control rounded-3" name="end_date" value={formData.end_date} onChange={handleChange} />
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label small fw-bold">Notes</label>
                                            <textarea className="form-control rounded-3" name="notes" rows="3" value={formData.notes} onChange={handleChange} placeholder="Any special instructions..."></textarea>
                                        </div>
                                    </div>
                                </div>
                                <div className="modal-footer border-0 pt-0">
                                    <button type="button" className="btn btn-light rounded-pill px-4" onClick={() => setShowAddModal(false)}>Cancel</button>
                                    <button type="submit" className="btn btn-primary rounded-pill px-4 fw-bold">Save Record</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                .hover-float:hover { transform: translateY(-5px); box-shadow: 0 10px 20px rgba(0,0,0,0.1) !important; }
                .btn-premium {
                    background: linear-gradient(135deg, var(--primary) 0%, #ff8e53 100%);
                    color: white;
                    border: none;
                }
                .btn-premium:hover { color: white; opacity: 0.9; }
                .italic { font-style: italic; }
            `}</style>
        </div>
    );
};

export default MyPetMedications;

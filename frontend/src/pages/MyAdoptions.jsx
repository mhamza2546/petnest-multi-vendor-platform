import React, { useState, useEffect } from 'react';
import { AdoptionService } from '../services/api';
import { Link } from 'react-router-dom';

const MyAdoptions = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchRequests = async () => {
            try {
                const data = await AdoptionService.getRequests();
                setRequests(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchRequests();
    }, []);

    const getStatusColor = (status) => {
        switch (status) {
            case 'Pending': return 'warning';
            case 'Approved': return 'success';
            case 'Rejected': return 'danger';
            default: return 'secondary';
        }
    };

    return (
        <div style={{ background: '#f5f6fa', minHeight: '100vh', paddingBottom: '80px' }}>
            {/* Header */}
            <div className="bg-white border-bottom py-5 mb-5 shadow-sm">
                <div className="container">
                    <div className="row align-items-center">
                        <div className="col-md-6">
                            <h1 className="display-5 fw-bold mb-2">My Adoptions</h1>
                            <p className="lead text-muted mb-0">Track your requests to bring a new friend home.</p>
                        </div>
                        <div className="col-md-6 text-md-end mt-4 mt-md-0">
                            <Link to="/adopt" className="btn btn-premium rounded-pill px-4 py-2 fw-bold shadow-sm">
                                <i className="fa-solid fa-paw me-2"></i> Browse More Pets
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container">
                {loading ? (
                    <div className="text-center py-5">
                        <div className="spinner-border text-primary" role="status"></div>
                    </div>
                ) : error ? (
                    <div className="alert alert-danger rounded-4 p-4 shadow-sm border-0">
                        <i className="fa-solid fa-circle-exclamation me-2"></i> {error}
                    </div>
                ) : requests.length === 0 ? (
                    <div className="bg-white rounded-4 shadow-sm p-5 text-center border">
                        <div className="mb-4">
                            <i className="fa-solid fa-heart-crack fa-4x text-muted opacity-25"></i>
                        </div>
                        <h3>No Adoption Requests Yet</h3>
                        <p className="text-muted">You haven't submitted any adoption requests yet. Start your journey today!</p>
                        <Link to="/adopt" className="btn btn-primary rounded-pill px-5 py-3 mt-3 fw-bold">Explore Pets</Link>
                    </div>
                ) : (
                    <div className="row g-4">
                        {requests.map(req => (
                            <div className="col-md-6 col-lg-4" key={req.id}>
                                <div className="card border-0 rounded-4 shadow-sm overflow-hidden hover-float h-100">
                                    <div className="position-relative" style={{ height: '200px' }}>
                                        <img 
                                            src={req.pet_image || 'https://via.placeholder.com/400x300?text=Pet+Image'} 
                                            alt={req.pet_name} 
                                            className="w-100 h-100" 
                                            style={{ objectFit: 'cover' }}
                                        />
                                        <div className="position-absolute top-0 end-0 m-3">
                                            <span className={`badge bg-${getStatusColor(req.status)} rounded-pill px-3 py-2 shadow-sm fw-bold`}>
                                                {req.status}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="card-body p-4">
                                        <div className="d-flex justify-content-between align-items-start mb-2">
                                            <div>
                                                <h5 className="fw-bold text-dark mb-0">{req.pet_name}</h5>
                                                <span className="text-muted small">{req.pet_breed}</span>
                                            </div>
                                            <span className="text-muted small">
                                                {new Date(req.created_at).toLocaleDateString()}
                                            </span>
                                        </div>
                                        <div className="bg-light rounded-3 p-3 mt-3">
                                            <p className="small fw-bold text-muted mb-2 text-uppercase tracking-wider">Your Reason:</p>
                                            <p className="small text-dark mb-0 leading-relaxed text-truncate-3">
                                                "{req.reason}"
                                            </p>
                                        </div>
                                    </div>
                                    <div className="card-footer bg-white border-0 p-4 pt-0 text-center">
                                        {req.status === 'Approved' ? (
                                            <button className="btn btn-success w-100 rounded-pill fw-bold" onClick={() => alert("The vendor will contact you for the next steps!")}>
                                                Contact Vendor
                                            </button>
                                        ) : req.status === 'Pending' ? (
                                            <p className="small text-muted mb-0 italic">Waiting for vendor review...</p>
                                        ) : (
                                            <p className="small text-danger mb-0 fw-bold">Request Rejected</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <style>{`
                .hover-float { transition: transform 0.3s ease, box-shadow 0.3s ease; }
                .hover-float:hover { transform: translateY(-5px); box-shadow: 0 15px 30px rgba(0,0,0,0.1) !important; }
                .text-truncate-3 {
                    display: -webkit-box;
                    -webkit-line-clamp: 3;
                    -webkit-box-orient: vertical;
                    overflow: hidden;
                }
                .tracking-wider { letter-spacing: 0.05em; }
                .btn-premium {
                    background: linear-gradient(135deg, var(--primary) 0%, #ff8e53 100%);
                    color: white;
                    border: none;
                }
                .btn-premium:hover { color: white; opacity: 0.9; }
            `}</style>
        </div>
    );
};

export default MyAdoptions;

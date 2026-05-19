import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { PetService, AdoptionService } from '../services/api';
import { AppContext } from '../context/AppContext';
import { WishlistContext } from '../context/WishlistContext';

const PetDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useContext(AppContext);
    const { addToWishlist, removeFromWishlist, isInWishlist, getWishlistId } = useContext(WishlistContext);

    const [pet, setPet] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [reason, setReason] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        const fetchPet = async () => {
            try {
                const data = await PetService.getPetById(id);
                setPet(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchPet();
    }, [id]);

    const handleWishlistToggle = async (e) => {
        e.preventDefault();
        if (!user) {
            navigate('/login');
            return;
        }

        try {
            if (isInWishlist(pet.id, true)) {
                const wishlistId = getWishlistId(pet.id, true);
                await removeFromWishlist(wishlistId);
            } else {
                await addToWishlist({ pet_id: pet.id });
            }
        } catch (err) {
            console.error("Wishlist error:", err);
        }
    };

    const handleAdoptionSubmit = async (e) => {
        e.preventDefault();
        if (!user) {
            navigate('/login');
            return;
        }

        setSubmitting(true);
        try {
            await AdoptionService.submitRequest(pet.id, reason);
            setSuccess(true);
            setReason('');
        } catch (err) {
            alert(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return (
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
            <div className="spinner-border text-primary" role="status"></div>
        </div>
    );

    if (error || !pet) return (
        <div className="container py-5 text-center">
            <h2 className="text-danger">Pet Not Found</h2>
            <p className="text-muted">{error || "The pet you are looking for does not exist."}</p>
            <Link to="/adopt" className="btn btn-primary rounded-pill px-4">Back to Adoption</Link>
        </div>
    );

    const isFavorited = isInWishlist(pet.id, true);

    return (
        <div style={{ background: '#f8f9fa', minHeight: '100vh', paddingBottom: '80px' }}>
            {/* Breadcrumb */}
            <div className="bg-white border-bottom py-3 mb-4">
                <div className="container">
                    <nav aria-label="breadcrumb">
                        <ol className="breadcrumb mb-0">
                            <li className="breadcrumb-item"><Link to="/">Home</Link></li>
                            <li className="breadcrumb-item"><Link to="/adopt">Adopt</Link></li>
                            <li className="breadcrumb-item active">{pet.name}</li>
                        </ol>
                    </nav>
                </div>
            </div>

            <div className="container">
                <div className="row g-5">
                    {/* Left: Image Section */}
                    <div className="col-lg-6">
                        <div className="position-relative">
                            <div className="bg-white rounded-4 shadow-sm overflow-hidden border" style={{ minHeight: '400px' }}>
                                {pet.image_url ? (
                                    <img 
                                        src={pet.image_url} 
                                        alt={pet.name} 
                                        className="img-fluid w-100" 
                                        style={{ height: '500px', objectFit: 'cover' }}
                                    />
                                ) : (
                                    <div className="d-flex align-items-center justify-content-center" style={{ height: '500px' }}>
                                        <i className="fa-solid fa-paw fa-6x text-muted opacity-25"></i>
                                    </div>
                                )}
                            </div>
                            
                            {/* Wishlist Button Overlay */}
                            <button 
                                onClick={handleWishlistToggle}
                                className={`btn btn-white rounded-circle shadow-sm position-absolute top-0 end-0 m-4 d-flex align-items-center justify-content-center`}
                                style={{ width: '50px', height: '50px', zIndex: 10 }}
                            >
                                <i className={`fa-heart fs-4 ${isFavorited ? 'fa-solid text-danger' : 'fa-regular text-muted'}`}></i>
                            </button>

                            {/* Status Badge */}
                            <span className="badge bg-success rounded-pill px-3 py-2 position-absolute top-0 start-0 m-4 shadow-sm">
                                Available for Adoption
                            </span>
                        </div>
                    </div>

                    {/* Right: Info Section */}
                    <div className="col-lg-6">
                        <div className="bg-white rounded-4 shadow-sm p-4 p-md-5 border h-100">
                            <div className="mb-4">
                                <span className="text-primary fw-bold text-uppercase small tracking-widest d-block mb-2">{pet.breed}</span>
                                <h1 className="display-5 fw-bold text-dark mb-2">{pet.name}</h1>
                                <div className="d-flex align-items-center gap-3">
                                    <span className="badge bg-light text-dark border rounded-pill px-3 py-2">
                                        <i className="fa-solid fa-cake-candles me-2 text-warning"></i>{pet.age}
                                    </span>
                                    <span className="badge bg-light text-dark border rounded-pill px-3 py-2">
                                        <i className="fa-solid fa-venus-mars me-2 text-primary"></i>{pet.gender}
                                    </span>
                                </div>
                            </div>

                            <div className="row g-3 mb-4">
                                <div className="col-6">
                                    <div className="p-3 rounded-4 bg-light border text-center">
                                        <p className="small text-muted mb-1 text-uppercase fw-bold">Health Status</p>
                                        <p className="fw-bold mb-0 text-dark">{pet.health_status || 'Excellent'}</p>
                                    </div>
                                </div>
                                <div className="col-6">
                                    <div className="p-3 rounded-4 bg-light border text-center">
                                        <p className="small text-muted mb-1 text-uppercase fw-bold">Vaccinated</p>
                                        <p className={`fw-bold mb-0 ${pet.vaccination ? 'text-success' : 'text-danger'}`}>
                                            {pet.vaccination ? 'Yes' : 'No'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="mb-4">
                                <h5 className="fw-bold mb-3">About {pet.name}</h5>
                                <p className="text-muted leading-relaxed">
                                    {pet.name} is a friendly and energetic {pet.breed}. This lovable {pet.gender.toLowerCase()} is currently {pet.age} old and looking for a forever home where they can share endless joy and companionship. 
                                    They are {pet.vaccination ? 'fully vaccinated' : 'not yet fully vaccinated'} and have been described as having a {pet.health_status || 'perfect'} health condition.
                                </p>
                            </div>

                            <hr className="my-4 opacity-50" />

                            {success ? (
                                <div className="alert alert-success rounded-4 p-4 border-0 shadow-sm animate-fade-in">
                                    <div className="d-flex align-items-center gap-3">
                                        <div className="bg-success text-white rounded-circle d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>
                                            <i className="fa-solid fa-check"></i>
                                        </div>
                                        <div>
                                            <h6 className="fw-bold mb-1">Request Submitted!</h6>
                                            <p className="small mb-0 opacity-75">We've sent your request to the vendor. They will contact you shortly.</p>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <form onSubmit={handleAdoptionSubmit}>
                                    <h5 className="fw-bold mb-3">Adopt {pet.name}</h5>
                                    <div className="mb-4">
                                        <label className="form-label small fw-bold text-muted">Why do you want to adopt {pet.name}?</label>
                                        <textarea 
                                            className="form-control rounded-4 border-light shadow-none bg-light p-3" 
                                            rows="4" 
                                            placeholder="Tell us a bit about yourself and your home..."
                                            value={reason}
                                            onChange={(e) => setReason(e.target.value)}
                                            required
                                        ></textarea>
                                    </div>
                                    <button 
                                        type="submit" 
                                        className="btn btn-premium w-100 py-3 rounded-pill fw-bold shadow"
                                        disabled={submitting}
                                    >
                                        {submitting ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2"></span>
                                                Submitting...
                                            </>
                                        ) : (
                                            <>
                                                <i className="fa-solid fa-heart me-2"></i> Submit Adoption Request
                                            </>
                                        )}
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Custom Styles */}
            <style>{`
                .tracking-widest { letter-spacing: 0.1em; }
                .leading-relaxed { line-height: 1.6; }
                .btn-premium {
                    background: linear-gradient(135deg, var(--primary) 0%, #ff8e53 100%);
                    color: white;
                    border: none;
                    transition: all 0.3s ease;
                }
                .btn-premium:hover {
                    transform: translateY(-3px);
                    box-shadow: 0 10px 20px rgba(255, 107, 107, 0.3) !important;
                }
                .animate-fade-in {
                    animation: fadeIn 0.5s ease;
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
};

export default PetDetail;

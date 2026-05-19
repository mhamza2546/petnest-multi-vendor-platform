import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ProductService } from '../services/api';
import { AppContext } from '../context/AppContext';
import { CartContext } from '../context/CartContext';
import { WishlistContext } from '../context/WishlistContext';
import ProductCard from '../components/ProductCard';

const ProductDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useContext(AppContext);
    const { addToCart } = useContext(CartContext);
    const { addToWishlist, removeFromWishlist, isInWishlist, getWishlistId } = useContext(WishlistContext);

    const [product, setProduct] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
    const [submittingReview, setSubmittingReview] = useState(false);
    const [activeTab, setActiveTab] = useState('description');

    useEffect(() => {
        const fetchProductData = async () => {
            setLoading(true);
            try {
                const productData = await ProductService.getProductById(id);
                setProduct(productData);
                
                const reviewsData = await ProductService.getReviews(id);
                setReviews(reviewsData);

                const recs = await ProductService.getRecommendations();
                setRecommendations(recs.filter(r => r.id !== parseInt(id)).slice(0, 4));
            } catch (err) {
                console.error("Failed to fetch product data", err);
            } finally {
                setLoading(false);
            }
        };
        fetchProductData();
        window.scrollTo(0, 0);
    }, [id]);

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        if (!user) {
            alert("Please login to leave a review");
            return;
        }
        setSubmittingReview(true);
        try {
            await ProductService.addReview(id, reviewForm);
            const reviewsData = await ProductService.getReviews(id);
            setReviews(reviewsData);
            setReviewForm({ rating: 5, comment: '' });
            alert("Review submitted successfully!");
        } catch (err) {
            alert(err.message || "Failed to submit review");
        } finally {
            setSubmittingReview(false);
        }
    };

    if (loading) {
        return (
            <div className="container py-5 text-center">
                <div className="spinner-border text-primary" role="status"></div>
                <p className="mt-3">Loading product details...</p>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="container py-5 text-center">
                <h3>Product not found</h3>
                <button className="btn btn-primary mt-3" onClick={() => navigate('/shop')}>Back to Shop</button>
            </div>
        );
    }

    const itemIsInWishlist = isInWishlist('product', product.id);

    return (
        <div className="product-detail-page py-5" style={{ background: '#fcfcfc' }}>
            <div className="container">
                {/* Breadcrumbs */}
                <nav aria-label="breadcrumb" className="mb-4">
                    <ol className="breadcrumb">
                        <li className="breadcrumb-item"><a href="/" className="text-decoration-none text-muted">Home</a></li>
                        <li className="breadcrumb-item"><a href="/shop" className="text-decoration-none text-muted">Shop</a></li>
                        <li className="breadcrumb-item active" aria-current="page">{product.name}</li>
                    </ol>
                </nav>

                <div className="row g-5">
                    {/* Product Image Section */}
                    <div className="col-lg-6">
                        <div className="product-image-container glass-effect p-3 rounded-4 shadow-sm bg-white overflow-hidden">
                            <img 
                                src={product.image_url || 'https://via.placeholder.com/600'} 
                                alt={product.name} 
                                className="img-fluid rounded-4 w-100"
                                style={{ maxHeight: '500px', objectFit: 'cover' }}
                            />
                        </div>
                    </div>

                    {/* Product Info Section */}
                    <div className="col-lg-6">
                        <div className="product-info ps-lg-4">
                            <span className="badge bg-primary bg-opacity-10 text-primary mb-3 px-3 py-2 rounded-pill">
                                {product.category}
                            </span>
                            <h1 className="display-5 fw-bold mb-3">{product.name}</h1>
                            
                            <div className="d-flex align-items-center mb-4">
                                <div className="text-warning me-2">
                                    {[...Array(5)].map((_, i) => (
                                        <i key={i} className={`fa-solid fa-star ${i < Math.round(product.average_rating || 5) ? '' : 'text-light'}`}></i>
                                    ))}
                                </div>
                                <span className="text-muted small">({reviews.length} Customer Reviews)</span>
                            </div>

                            <h2 className="fw-bold text-primary mb-4">${Number(product.price).toFixed(2)}</h2>

                            <div className="mb-4">
                                {product.stock > 0 ? (
                                    <span className="text-success fw-bold"><i className="fa-solid fa-check-circle me-2"></i>In Stock ({product.stock} units)</span>
                                ) : (
                                    <span className="text-danger fw-bold"><i className="fa-solid fa-times-circle me-2"></i>Out of Stock</span>
                                )}
                            </div>

                            <p className="text-muted mb-5" style={{ fontSize: '1.1rem', lineHeight: '1.7' }}>
                                {product.description}
                            </p>

                            <div className="d-flex gap-3 mb-5">
                                <button 
                                    className="btn btn-premium flex-grow-1 py-3 fw-bold"
                                    disabled={product.stock < 1}
                                    onClick={() => addToCart(product)}
                                >
                                    <i className="fa-solid fa-cart-plus me-2"></i> Add to Cart
                                </button>
                                <button 
                                    className={`btn ${itemIsInWishlist ? 'btn-danger' : 'btn-outline-danger'} px-4 py-3`}
                                    onClick={() => itemIsInWishlist ? removeFromWishlist(getWishlistId('product', product.id)) : addToWishlist('product', product.id)}
                                >
                                    <i className={`fa-${itemIsInWishlist ? 'solid' : 'regular'} fa-heart`}></i>
                                </button>
                            </div>

                            <div className="product-meta pt-4 border-top">
                                <div className="d-flex mb-2">
                                    <span className="fw-bold text-muted me-2" style={{ minWidth: '100px' }}>Category:</span>
                                    <span>{product.category}</span>
                                </div>
                                <div className="d-flex">
                                    <span className="fw-bold text-muted me-2" style={{ minWidth: '100px' }}>Vendor:</span>
                                    <span>{product.store_name || 'PetNest Official'}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabs Section */}
                <div className="mt-5 pt-5">
                    <ul className="nav nav-tabs border-0 gap-4 mb-4" id="productTabs" role="tablist">
                        <li className="nav-item" role="presentation">
                            <button 
                                className={`nav-link border-0 px-4 py-2 fw-bold ${activeTab === 'description' ? 'active text-primary border-bottom border-primary border-3' : 'text-muted'}`} 
                                onClick={() => setActiveTab('description')}
                            >
                                Description
                            </button>
                        </li>
                        <li className="nav-item" role="presentation">
                            <button 
                                className={`nav-link border-0 px-4 py-2 fw-bold ${activeTab === 'reviews' ? 'active text-primary border-bottom border-primary border-3' : 'text-muted'}`} 
                                onClick={() => setActiveTab('reviews')}
                            >
                                Reviews ({reviews.length})
                            </button>
                        </li>
                    </ul>

                    <div className="tab-content bg-white p-4 rounded-4 shadow-sm border">
                        {activeTab === 'description' ? (
                            <div className="animate-fade-in">
                                <h5 className="fw-bold mb-4">Detailed Description</h5>
                                <p className="text-muted" style={{ whiteSpace: 'pre-line' }}>
                                    {product.description}
                                    {"\n\n"}
                                    Our products are sourced from the best vendors to ensure your pets get the quality they deserve. This item is carefully checked for safety and quality standards.
                                </p>
                            </div>
                        ) : (
                            <div className="animate-fade-in">
                                <div className="row g-4">
                                    <div className="col-lg-7">
                                        <h5 className="fw-bold mb-4">Customer Reviews</h5>
                                        {reviews.length === 0 ? (
                                            <p className="text-muted italic">No reviews yet. Be the first to review this product!</p>
                                        ) : (
                                            <div className="review-list">
                                                {reviews.map((rev, idx) => (
                                                    <div key={idx} className="review-item pb-4 mb-4 border-bottom last-child-border-0">
                                                        <div className="d-flex justify-content-between align-items-center mb-2">
                                                            <h6 className="fw-bold mb-0">{rev.user_name}</h6>
                                                            <div className="text-warning small">
                                                                {[...Array(5)].map((_, i) => (
                                                                    <i key={i} className={`fa-solid fa-star ${i < rev.rating ? '' : 'text-light'}`}></i>
                                                                ))}
                                                            </div>
                                                        </div>
                                                        <p className="text-muted small mb-0">{rev.comment}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <div className="col-lg-5">
                                        <div className="bg-light p-4 rounded-4 sticky-top" style={{ top: '100px' }}>
                                            <h5 className="fw-bold mb-4">Leave a Review</h5>
                                            {user ? (
                                                <form onSubmit={handleReviewSubmit}>
                                                    <div className="mb-3">
                                                        <label className="form-label small fw-bold">Your Rating</label>
                                                        <div className="d-flex gap-2 text-warning fs-4">
                                                            {[1, 2, 3, 4, 5].map(star => (
                                                                <i 
                                                                    key={star} 
                                                                    className={`fa-solid fa-star cursor-pointer ${star <= reviewForm.rating ? '' : 'text-secondary opacity-25'}`}
                                                                    onClick={() => setReviewForm({...reviewForm, rating: star})}
                                                                    style={{ cursor: 'pointer' }}
                                                                ></i>
                                                            ))}
                                                        </div>
                                                    </div>
                                                    <div className="mb-4">
                                                        <label className="form-label small fw-bold">Your Comment</label>
                                                        <textarea 
                                                            className="form-control border-0 shadow-sm" 
                                                            rows="4" 
                                                            placeholder="Share your experience..."
                                                            value={reviewForm.comment}
                                                            onChange={(e) => setReviewForm({...reviewForm, comment: e.target.value})}
                                                            required
                                                        ></textarea>
                                                    </div>
                                                    <button type="submit" className="btn btn-dark w-100 py-2 rounded-pill fw-bold" disabled={submittingReview}>
                                                        {submittingReview ? 'Submitting...' : 'Post Review'}
                                                    </button>
                                                </form>
                                            ) : (
                                                <div className="text-center py-3">
                                                    <p className="text-muted">Please log in to share your review.</p>
                                                    <a href="/login" className="btn btn-outline-primary btn-sm rounded-pill px-4">Login Now</a>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Recommendations Section */}
                {recommendations.length > 0 && (
                    <div className="mt-5 pt-5">
                        <div className="d-flex justify-content-between align-items-end mb-4">
                            <div>
                                <h6 className="text-primary fw-bold text-uppercase" style={{ letterSpacing: '2px' }}>You Might Also Like</h6>
                                <h2 className="fw-bold">Related Products</h2>
                            </div>
                            <a href="/shop" className="text-decoration-none fw-bold text-muted">View Shop <i className="fa-solid fa-arrow-right ms-2"></i></a>
                        </div>
                        <div className="row g-4">
                            {recommendations.map(prod => (
                                <div className="col-md-3" key={prod.id}>
                                    <ProductCard product={prod} />
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
            
            <style>{`
                .nav-link.active {
                    color: var(--primary) !important;
                    background: transparent !important;
                }
                .cursor-pointer { cursor: pointer; }
                .animate-fade-in {
                    animation: fadeIn 0.4s ease-in-out;
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
};

export default ProductDetail;

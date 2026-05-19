import React, { useContext } from 'react';
import { WishlistContext } from '../context/WishlistContext';
import { CartContext } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import { useNavigate } from 'react-router-dom';

const Wishlist = () => {
    const { wishlistProducts, wishlistPets, loading, removeFromWishlist } = useContext(WishlistContext);
    const { addToCart } = useContext(CartContext);
    const navigate = useNavigate();

    if (loading) {
        return (
            <div className="container py-5 text-center">
                <div className="spinner-border text-primary" role="status"></div>
                <p className="mt-3">Loading your wishlist...</p>
            </div>
        );
    }

    const isEmpty = wishlistProducts.length === 0 && wishlistPets.length === 0;

    return (
        <div className="wishlist-page py-5" style={{ minHeight: '80vh', background: '#f8f9fa' }}>
            <div className="container">
                <div className="text-center mb-5">
                    <h1 className="display-4 fw-bold mb-2">My Wishlist</h1>
                    <p className="text-muted">Items you've saved for later</p>
                </div>

                {isEmpty ? (
                    <div className="text-center py-5 bg-white rounded-4 shadow-sm">
                        <div className="mb-4">
                            <i className="fa-regular fa-heart text-muted" style={{ fontSize: '5rem', opacity: 0.3 }}></i>
                        </div>
                        <h3>Your wishlist is empty</h3>
                        <p className="text-muted mb-4">Start adding some items you love!</p>
                        <div className="d-flex justify-content-center gap-3">
                            <button className="btn btn-primary px-4 py-2 rounded-pill fw-bold" onClick={() => navigate('/shop')}>Explore Shop</button>
                            <button className="btn btn-outline-primary px-4 py-2 rounded-pill fw-bold" onClick={() => navigate('/adopt')}>Adopt a Pet</button>
                        </div>
                    </div>
                ) : (
                    <div className="row g-5">
                        {/* Products Section */}
                        {wishlistProducts.length > 0 && (
                            <div className="col-12">
                                <h4 className="fw-bold mb-4 border-bottom pb-2">Saved Products ({wishlistProducts.length})</h4>
                                <div className="row g-4">
                                    {wishlistProducts.map(product => (
                                        <div className="col-md-6 col-lg-3" key={product.id}>
                                            <div className="position-relative">
                                                <ProductCard product={product} />
                                                <button 
                                                    className="btn btn-danger btn-sm position-absolute top-0 end-0 m-3 rounded-circle shadow"
                                                    style={{ width: '30px', height: '30px', zIndex: 10 }}
                                                    onClick={() => removeFromWishlist(product.wishlist_id)}
                                                    title="Remove from wishlist"
                                                >
                                                    <i className="fa-solid fa-times"></i>
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Pets Section */}
                        {wishlistPets.length > 0 && (
                            <div className="col-12">
                                <h4 className="fw-bold mb-4 border-bottom pb-2">Saved Pets ({wishlistPets.length})</h4>
                                <div className="row g-4">
                                    {wishlistPets.map(pet => (
                                        <div className="col-md-6 col-lg-3" key={pet.id}>
                                            <div className="card border-0 shadow-sm rounded-4 overflow-hidden h-100 hover-float position-relative">
                                                <img 
                                                    src={pet.image_url || 'https://via.placeholder.com/300x200?text=Pet'} 
                                                    className="card-img-top" 
                                                    alt={pet.name} 
                                                    style={{ height: '200px', objectFit: 'cover' }}
                                                />
                                                <button 
                                                    className="btn btn-danger btn-sm position-absolute top-0 end-0 m-3 rounded-circle shadow"
                                                    style={{ width: '30px', height: '30px', zIndex: 10 }}
                                                    onClick={() => removeFromWishlist(pet.wishlist_id)}
                                                >
                                                    <i className="fa-solid fa-times"></i>
                                                </button>
                                                <div className="card-body text-center p-4">
                                                    <h5 className="fw-bold mb-1">{pet.name}</h5>
                                                    <p className="text-muted small mb-3">{pet.breed} • {pet.age}</p>
                                                    <button 
                                                        className="btn btn-outline-dark rounded-pill w-100 fw-bold"
                                                        onClick={() => navigate('/adopt')}
                                                    >
                                                        View Details
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Wishlist;

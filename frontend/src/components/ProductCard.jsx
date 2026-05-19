import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { WishlistContext } from '../context/WishlistContext';

/**
 * ProductCard.jsx
 * A unified card component for the Petly Template. It handles both "Pets" and regular "Products".
 * Uses soft pastel palettes, rounded corners, and health badges.
 */
const ProductCard = ({ product, isPet = false }) => {
    const item = product; // backward compatibility
    const navigate = useNavigate();
    const { addToWishlist, removeFromWishlist, isInWishlist, getWishlistId } = useContext(WishlistContext);

    const colors = {
        primary: '#FFB6B9',
        accent: '#BBDED6',
        textDark: '#4A4A4A',
        badgeSuccess: '#81C784',
        badgeWarning: '#FFD54F'
    };

    const itemIsInWishlist = isInWishlist(isPet ? 'pet' : 'product', item.id);

    const handleWishlistClick = (e) => {
        e.stopPropagation();
        if (itemIsInWishlist) {
            removeFromWishlist(getWishlistId(isPet ? 'pet' : 'product', item.id));
        } else {
            addToWishlist(isPet ? 'pet' : 'product', item.id);
        }
    };

    const handleCardClick = () => {
        if (isPet) {
            navigate(`/adopt/${item.id}`);
        } else {
            navigate(`/shop/${item.id}`);
        }
    };

    return (
        <div className="card h-100 border-0 shadow-sm transition-all product-card" style={{ borderRadius: '25px', overflow: 'hidden', cursor: 'pointer' }} onClick={handleCardClick}>

            {/* Image Container with Badge Overlay */}
            <div className="position-relative" style={{ height: '220px', backgroundColor: '#F8F9FA' }}>
                <img
                    src={item.image_url || 'https://via.placeholder.com/400x300?text=No+Image'}
                    alt={item.name}
                    className="w-100 h-100"
                    style={{ objectFit: 'cover' }}
                />

                {/* Wishlist Heart Icon */}
                <button 
                    className="position-absolute top-0 end-0 m-3 btn btn-white rounded-circle shadow-sm p-0 d-flex align-items-center justify-content-center"
                    style={{ width: '35px', height: '35px', zIndex: 10, background: 'white' }}
                    onClick={handleWishlistClick}
                >
                    <i className={`fa-${itemIsInWishlist ? 'solid' : 'regular'} fa-heart ${itemIsInWishlist ? 'text-danger' : 'text-muted'}`}></i>
                </button>

                {/* Health Badge Validation for Pets */}
                {isPet && item.vaccination !== undefined && (
                    <span
                        className="position-absolute bottom-0 start-0 m-3 badge rounded-pill shadow-sm px-3 py-2"
                        style={{ backgroundColor: item.vaccination ? colors.badgeSuccess : colors.badgeWarning, color: item.vaccination ? '#fff' : colors.textDark }}
                    >
                        {item.vaccination ? '🐾 Fully Vaccinated' : '⚠️ Needs Vaccination'}
                    </span>
                )}

                {/* Category Badge for Products */}
                {!isPet && item.category && (
                    <span className="position-absolute bottom-0 start-0 m-3 badge rounded-pill shadow-sm px-3 py-2 text-dark" style={{ backgroundColor: 'rgba(255,255,255,0.9)' }}>
                        {item.category}
                    </span>
                )}
            </div>

            {/* Card Body */}
            <div className="card-body d-flex flex-column p-4 text-center">
                <h5 className="card-title fw-bold mb-2" style={{ color: colors.textDark }}>
                    {item.name} {isPet && item.breed && <small className="text-muted d-block mt-1" style={{ fontSize: '0.85rem' }}>{item.breed}</small>}
                </h5>

                <p className="card-text text-muted small mb-3 flex-grow-1 text-truncate-2">
                    {/* Render different descriptions based on isPet */}
                    {isPet ? (
                        <>Age: {item.age} • Gender: {item.gender} <br /> Health: {item.health_status}</>
                    ) : (
                        item.description
                    )}
                </p>

                <div className="d-flex align-items-center justify-content-between mt-auto">
                    <span className="fw-bold fs-5" style={{ color: colors.primary }}>
                        ${parseFloat(item.price).toFixed(2)}
                    </span>
                    <button 
                        className="btn rounded-pill px-4 shadow-sm fw-semibold" 
                        style={{ backgroundColor: colors.accent, color: colors.textDark }}
                        onClick={(e) => { e.stopPropagation(); handleCardClick(); }}
                    >
                        {isPet ? 'Adopt' : 'Details'}
                    </button>
                </div>
            </div>

            {/* Hover Effects injected globally or inline */}
            <style>{`
                .product-card { transition: transform 0.3s ease, box-shadow 0.3s ease; }
                .product-card:hover { transform: translateY(-8px); box-shadow: 0 15px 30px rgba(0,0,0,0.1) !important; }
                .text-truncate-2 {
                    display: -webkit-box;
                    -webkit-line-clamp: 2;
                    -webkit-box-orient: vertical;
                    overflow: hidden;
                }
            `}</style>
        </div>
    );
};

export default ProductCard;

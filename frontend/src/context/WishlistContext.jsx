import React, { createContext, useState, useEffect, useContext } from 'react';
import { WishlistService } from '../services/api';
import { AppContext } from './AppContext';

export const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
    const { user } = useContext(AppContext);
    const [wishlistProducts, setWishlistProducts] = useState([]);
    const [wishlistPets, setWishlistPets] = useState([]);
    const [loading, setLoading] = useState(false);

    const fetchWishlist = async () => {
        if (!user) return;
        setLoading(true);
        try {
            const data = await WishlistService.getWishlist();
            setWishlistProducts(data.products || []);
            setWishlistPets(data.pets || []);
        } catch (err) {
            console.error("Failed to fetch wishlist:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user) {
            fetchWishlist();
        } else {
            setWishlistProducts([]);
            setWishlistPets([]);
        }
    }, [user]);

    const addToWishlist = async (type, id) => {
        if (!user) {
            alert("Please login to add to wishlist");
            return;
        }
        try {
            const data = type === 'product' ? { product_id: id } : { pet_id: id };
            await WishlistService.addToWishlist(data);
            await fetchWishlist(); // Refresh
        } catch (err) {
            alert(err.message || "Failed to add to wishlist");
        }
    };

    const removeFromWishlist = async (wishlistId) => {
        try {
            await WishlistService.removeFromWishlist(wishlistId);
            await fetchWishlist(); // Refresh
        } catch (err) {
            alert(err.message || "Failed to remove from wishlist");
        }
    };

    const isInWishlist = (type, id) => {
        if (type === 'product') {
            return wishlistProducts.some(p => p.id === id);
        }
        return wishlistPets.some(p => p.id === id);
    };

    const getWishlistId = (type, id) => {
        if (type === 'product') {
            const item = wishlistProducts.find(p => p.id === id);
            return item ? item.wishlist_id : null;
        }
        const item = wishlistPets.find(p => p.id === id);
        return item ? item.wishlist_id : null;
    };

    return (
        <WishlistContext.Provider value={{
            wishlistProducts,
            wishlistPets,
            loading,
            addToWishlist,
            removeFromWishlist,
            isInWishlist,
            getWishlistId,
            refreshWishlist: fetchWishlist
        }}>
            {children}
        </WishlistContext.Provider>
    );
};

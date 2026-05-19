import React, { createContext, useState, useEffect } from 'react';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
    // Initialize from local storage if available
    const [cart, setCart] = useState(() => {
        const savedCart = localStorage.getItem('petnest_cart');
        return savedCart ? JSON.parse(savedCart) : [];
    });

    // Save to local storage whenever cart changes
    useEffect(() => {
        localStorage.setItem('petnest_cart', JSON.stringify(cart));
    }, [cart]);

    const addToCart = (product) => {
        setCart(prevCart => {
            const existing = prevCart.find(item => item.id === product.id);
            if (existing) {
                // If it's already in the cart, increase quantity but don't exceed stock
                if (existing.quantity >= product.stock) {
                    alert(`Sorry, only ${product.stock} items are available in stock.`);
                    return prevCart;
                }
                alert("Added to cart!");
                return prevCart.map(item =>
                    item.id === product.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }
            // Add new item with qty 1 if there's stock
            if (product.stock < 1) {
                alert("Sorry, this item is out of stock.");
                return prevCart;
            }
            alert("Added to cart!");
            return [...prevCart, { ...product, quantity: 1 }];
        });
    };

    const removeFromCart = (productId) => {
        setCart(prevCart => prevCart.filter(item => item.id !== productId));
    };

    const updateQuantity = (productId, newQuantity) => {
        if (newQuantity < 1) return;
        setCart(prevCart => prevCart.map(item => {
            if (item.id === productId) {
                if (newQuantity > item.stock) {
                    alert(`Sorry, only ${item.stock} items are available.`);
                    return { ...item, quantity: item.stock };
                }
                return { ...item, quantity: newQuantity };
            }
            return item;
        }));
    };

    const clearCart = () => {
        setCart([]);
    };

    const cartTotal = cart.reduce((total, item) => total + (Number(item.price) * item.quantity), 0);
    const cartCount = cart.reduce((count, item) => count + item.quantity, 0);

    return (
        <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, cartTotal, cartCount }}>
            {children}
        </CartContext.Provider>
    );
};

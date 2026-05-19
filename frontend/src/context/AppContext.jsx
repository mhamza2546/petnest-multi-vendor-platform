import React, { createContext, useState } from 'react';

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
    // Attempt to load from JSON
    const loadUser = () => {
        try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
    };

    const [user, setUser] = useState(loadUser());
    const [token, setToken] = useState(localStorage.getItem('token') || null);
    const [cart, setCart] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');

    const loginUser = (newToken, userData) => {
        localStorage.setItem('token', newToken);
        localStorage.setItem('user', JSON.stringify(userData));
        setToken(newToken);
        setUser(userData);
    };

    const logoutUser = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
    };

    return (
        <AppContext.Provider value={{ user, token, cart, setCart, loginUser, logoutUser, searchQuery, setSearchQuery }}>
            {children}
        </AppContext.Provider>
    );
};

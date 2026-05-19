import React, { useState, useContext, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { CartContext } from '../context/CartContext';
import { NotificationService } from '../services/api';
import logo from '../assets/logo.png';

const Navbar = () => {
    const { user, logoutUser, searchQuery, setSearchQuery } = useContext(AppContext);
    const { cartCount } = useContext(CartContext);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        if (user && user.role === 'customer') {
            fetchNotifications();
            const interval = setInterval(fetchNotifications, 15000); 
            return () => clearInterval(interval);
        }
    }, [user]);

    const fetchNotifications = async () => {
        try {
            const data = await NotificationService.getNotifications();
            setNotifications(data);
            setUnreadCount(data.filter(n => !n.is_read).length);
        } catch (err) {
            console.error("Notif fetch failed", err);
        }
    };

    const handleMarkAsRead = async () => {
        if (unreadCount === 0) return;
        try {
            await NotificationService.markAsRead();
            setUnreadCount(0);
            setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
        } catch (err) {
            console.error("Failed to mark as read", err);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        // If not on Shop or Adopt page, redirect to Shop to show results
        if (location.pathname !== '/shop' && location.pathname !== '/adopt') {
            navigate('/shop');
        }
    };

    const handleLogout = () => {
        logoutUser();
        navigate('/');
    };

    return (
        <nav className="navbar navbar-expand-lg sticky-top glass-effect py-2" style={{ zIndex: 1000 }}>
            <div className="container">
                {/* Logo Section */}
                <Link className="navbar-brand d-flex align-items-center animate-on-load" to="/">
                    <img
                        src={logo}
                        alt="PetNest Logo"
                        style={{ width: '70px', height: '70px', objectFit: 'contain' }}
                        className="me-2 rounded-circle"
                    />
                    <span className="fw-bold fs-4" style={{ color: 'var(--text-dark)', letterSpacing: '-0.5px' }}>PetNest</span>
                </Link>

                {/* Mobile Toggle Button */}
                <button className="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
                    <span className="navbar-toggler-icon"></span>
                </button>

                {/* Navbar Links & Search */}
                <div className="collapse navbar-collapse" id="navbarNav">
                    {/* Navigation Links */}
                    <ul className="navbar-nav mx-auto mb-2 mb-lg-0 fw-semibold animate-on-load animate-delay-1">
                        <li className="nav-item mx-2"><Link className="nav-link text-dark hover-float" to="/">Home</Link></li>
                        <li className="nav-item mx-2"><Link className="nav-link text-dark hover-float" to="/shop">Shop</Link></li>
                        <li className="nav-item mx-2"><Link className="nav-link text-dark hover-float" to="/pharmacy">Pharmacy</Link></li>
                        <li className="nav-item mx-2"><Link className="nav-link text-dark hover-float" to="/adopt">Adopt</Link></li>
                        <li className="nav-item mx-2"><Link className="nav-link text-dark hover-float" to="/blogs">Blog</Link></li>
                        <li className="nav-item mx-2"><Link className="nav-link text-dark hover-float" to="/contact">Contact</Link></li>
                    </ul>

                    {/* Search Bar & Actions */}
                    <div className="d-flex align-items-center gap-3 animate-on-load animate-delay-2">
                        <form className="position-relative" onSubmit={handleSearch}>
                            <input
                                type="text"
                                className="form-control rounded-pill ps-4 pe-5 shadow-sm border-0"
                                placeholder="Search pets, foods..."
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    if (location.pathname !== '/shop' && location.pathname !== '/adopt' && e.target.value.length > 0) {
                                        navigate('/shop');
                                    }
                                }}
                                style={{ width: '220px', background: 'rgba(255,255,255,0.8)' }}
                            />
                            <button type="submit" className="btn position-absolute end-0 top-0 h-100 rounded-pill border-0 text-muted" style={{ zIndex: 10 }}>
                                <i className="fa-solid fa-magnifying-glass"></i>
                            </button>
                        </form>

                        {user && user.role === 'customer' && (
                            <div className="dropdown">
                                <button 
                                    className="btn btn-light rounded-circle shadow-sm position-relative me-1" 
                                    style={{ width: '45px', height: '45px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                    type="button"
                                    data-bs-toggle="dropdown"
                                    onClick={handleMarkAsRead}
                                >
                                    <i className="fa-solid fa-bell text-dark"></i>
                                    {unreadCount > 0 && (
                                        <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{ fontSize: '0.65rem' }}>
                                            {unreadCount}
                                        </span>
                                    )}
                                </button>
                                <ul className="dropdown-menu dropdown-menu-end shadow border-0 mt-2 p-0 rounded-4 overflow-hidden" style={{ width: '320px' }}>
                                    <li className="bg-primary text-white p-3 d-flex justify-content-between align-items-center">
                                        <h6 className="m-0 fw-bold">Notifications</h6>
                                        <span className="badge bg-white text-primary rounded-pill small">{unreadCount} New</span>
                                    </li>
                                    <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
                                        {notifications.length === 0 ? (
                                            <li className="p-4 text-center text-muted small">
                                                <i className="fa-solid fa-bell-slash d-block mb-2 fs-3 opacity-25"></i>
                                                No notifications yet
                                            </li>
                                        ) : (
                                            notifications.map((notif) => (
                                                <li key={notif.id} className={`border-bottom ${!notif.is_read ? 'bg-light bg-opacity-50' : ''}`}>
                                                    <Link 
                                                        to={notif.type === 'order' ? '/my-orders' : notif.type === 'appointment' ? '/my-appointments' : '/'} 
                                                        className="dropdown-item p-3 d-flex align-items-start whitespace-normal"
                                                    >
                                                        <div className={`rounded-circle p-2 me-3 
                                                            ${notif.type === 'order' ? 'bg-primary' : 
                                                              notif.type === 'adoption' ? 'bg-info' : 
                                                              notif.type === 'appointment' ? 'bg-success' : 'bg-warning'} bg-opacity-10`}>
                                                            <i className={`fa-solid 
                                                                ${notif.type === 'order' ? 'fa-box text-primary' : 
                                                                  notif.type === 'adoption' ? 'fa-paw text-info' : 
                                                                  notif.type === 'appointment' ? 'fa-calendar-check text-success' : 'fa-tag text-warning'} small`}></i>
                                                        </div>
                                                        <div>
                                                            <div className="small fw-bold text-dark">{notif.type.charAt(0).toUpperCase() + notif.type.slice(1)} Update</div>
                                                            <div className="small text-muted" style={{ fontSize: '0.75rem', lineHeight: '1.2' }}>{notif.message}</div>
                                                            <div className="text-muted mt-1" style={{ fontSize: '0.6rem' }}>{new Date(notif.created_at).toLocaleString([], {hour: '2-digit', minute:'2-digit'})}</div>
                                                        </div>
                                                    </Link>
                                                </li>
                                            ))
                                        )}
                                    </div>
                                    <li className="bg-light">
                                        <Link className="dropdown-item text-center py-2 small fw-bold text-primary" to="/my-appointments">Manage All Activities</Link>
                                    </li>
                                </ul>
                            </div>
                        )}


                        <Link to="/cart" className="btn btn-light rounded-circle shadow-sm position-relative" style={{ width: '45px', height: '45px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <i className="fa-solid fa-cart-shopping text-dark"></i>
                            {cartCount > 0 && (
                                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{ fontSize: '0.65rem' }}>
                                    {cartCount}
                                </span>
                            )}
                        </Link>

                        {user ? (
                            <div className="dropdown d-flex align-items-center">
                                <button className="btn p-0 border-0 dropdown-toggle no-caret d-flex align-items-center" type="button" data-bs-toggle="dropdown" style={{ height: '45px' }}>
                                    <div className="d-flex align-items-center bg-white rounded-pill px-2 py-1 shadow-sm border">
                                        <img 
                                            src={user.profile_pic || `https://ui-avatars.com/api/?name=${user.name}&background=ff6b6b&color=fff&size=32`} 
                                            alt="User" 
                                            className="rounded-circle me-2"
                                            style={{ width: '32px', height: '32px', objectFit: 'cover' }}
                                        />
                                        <span className="fw-bold text-dark small me-1 d-none d-md-inline">{user.name.split(' ')[0]}</span>
                                    </div>
                                </button>
                                <ul className="dropdown-menu dropdown-menu-end shadow-sm border-0 mt-2 rounded-3 overflow-hidden">
                                    <li className="px-3 py-2 bg-light border-bottom">
                                        <div className="fw-bold small text-dark">{user.name}</div>
                                        <div className="text-muted" style={{ fontSize: '0.7rem' }}>{user.email}</div>
                                    </li>
                                    {user.role === 'admin' && <li><Link className="dropdown-item py-2" to="/admin"><i className="fa-solid fa-chart-pie me-2 text-primary"></i>Admin Dashboard</Link></li>}
                                    {user.role === 'vendor' && <li><Link className="dropdown-item py-2" to="/vendor"><i className="fa-solid fa-store me-2 text-primary"></i>Vendor Portal</Link></li>}
                                    <li><Link className="dropdown-item py-2" to="/profile"><i className="fa-solid fa-user-circle me-2 text-primary"></i>My Profile</Link></li>
                                    {user.role === 'customer' && (
                                        <>
                                            <li><Link className="dropdown-item py-2" to="/my-orders"><i className="fa-solid fa-receipt me-2 text-primary"></i>My Orders</Link></li>
                                            <li><Link className="dropdown-item py-2" to="/my-adoptions"><i className="fa-solid fa-heart-pulse me-2 text-primary"></i>My Adoptions</Link></li>
                                            <li><Link className="dropdown-item py-2" to="/my-medications"><i className="fa-solid fa-pills me-2 text-primary"></i>My Pet Medications</Link></li>
                                            <li><Link className="dropdown-item py-2" to="/my-appointments"><i className="fa-solid fa-calendar-check me-2 text-primary"></i>My Appointments</Link></li>
                                            <li><Link className="dropdown-item py-2" to="/wishlist"><i className="fa-solid fa-heart me-2 text-primary"></i>My Wishlist</Link></li>
                                        </>
                                    )}
                                    <li><hr className="dropdown-divider m-0" /></li>
                                    <li><button className="dropdown-item text-danger py-2" onClick={handleLogout}><i className="fa-solid fa-sign-out-alt me-2"></i>Logout</button></li>
                                </ul>
                            </div>
                        ) : (
                            <Link to="/login" className="btn btn-premium shadow-sm">
                                Login <i className="fa-solid fa-arrow-right-to-bracket ms-1"></i>
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;

import React, { useContext, useState, useEffect } from 'react';
import { Outlet, Navigate, Link, useLocation } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import { VendorService, AdminService, AppointmentService } from '../services/api';
import logo from '../assets/logo.png';

const DashboardLayout = ({ role, links }) => {
    const location = useLocation();
    const { user, logoutUser } = useContext(AppContext);

    // Strict redirect to login if roles don't match or not logged in
    if (!user) return <Navigate to="/login" replace />;
    if (user.role !== role) {
        // Redirect standard user away from portals
        return <Navigate to="/" replace />;
    }

    const handleLogout = () => {
        logoutUser();
    };

    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        if (role === 'vendor') {
            const fetchNotifs = async () => {
                try {
                    const orders = await VendorService.getOrders();
                    const pendingOrders = orders.filter(o => o.status === 'Pending');
                    
                    const newNotifs = [];
                    if (pendingOrders.length > 0) {
                        newNotifs.push({
                            id: 'orders',
                            text: `You have ${pendingOrders.length} pending order(s) waiting for shipment!`,
                            link: '/vendor/orders'
                        });
                    }
                    setNotifications(newNotifs);
                } catch (err) {
                    console.error("Failed to fetch notifications:", err);
                }
            };
            fetchNotifs();
            const interval = setInterval(fetchNotifs, 10000); // Poll every 10s
            return () => clearInterval(interval);
        } else if (role === 'admin') {
             const fetchNotifs = async () => {
                try {
                    const [orders, appts] = await Promise.all([
                        AdminService.getAllOrders(),
                        AppointmentService.getAppointments()
                    ]);

                    const pendingOrders = orders.filter(o => o.status === 'Pending');
                    const pendingAppts = appts.filter(a => a.status === 'pending');
                    
                    const newNotifs = [];
                    if (pendingOrders.length > 0) {
                        newNotifs.push({
                            id: 'admin_orders',
                            text: `There are ${pendingOrders.length} pending platform orders.`,
                            link: '/admin/orders'
                        });
                    }
                    if (pendingAppts.length > 0) {
                        newNotifs.push({
                            id: 'admin_appts',
                            text: `You have ${pendingAppts.length} new service appointment requests!`,
                            link: '/admin/appointments'
                        });
                    }
                    setNotifications(newNotifs);
                } catch (err) {
                    console.error("Failed to fetch notifications:", err);
                }
            };
            fetchNotifs();
            const interval = setInterval(fetchNotifs, 10000);
            return () => clearInterval(interval);
        }
    }, [role]);

    return (
        <div className="d-flex" style={{ minHeight: '100vh', background: '#f5f6fa' }}>
            {/* Sidebar */}
            <div className="bg-white shadow-sm" style={{ width: '250px', zIndex: 10 }}>
                <div className="p-4 border-bottom text-center">
                    <h4 className="fw-bold m-0" style={{ color: 'var(--primary)' }}>
                        <img
                            src={logo}
                            alt="PetNest Logo"
                            style={{ width: '60px', height: '60px', objectFit: 'contain' }}
                            className="me-2 rounded-circle shadow-sm"
                        />
                        PetNest
                    </h4>
                    <span className="badge bg-dark mt-2 text-uppercase">{role} Portal</span>
                </div>
                <div className="p-3">
                    <span className="text-muted small fw-bold text-uppercase px-3">Menu</span>
                    <ul className="nav flex-column mt-2">
                        {links.map((link, idx) => (
                            <li className="nav-item mb-1" key={idx}>
                                <Link
                                    to={link.path}
                                    className={`nav-link rounded-3 px-3 py-2 text-dark ${location.pathname === link.path ? 'bg-light fw-bold shadow-sm' : 'hover-bg-light'}`}
                                    style={location.pathname === link.path ? { color: 'var(--primary) !important', borderLeft: '4px solid var(--primary)' } : {}}
                                >
                                    <i className={`fa-solid ${link.icon} me-3 opacity-75`}></i>
                                    {link.name}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className="p-3 mt-auto position-absolute bottom-0" style={{ width: '250px' }}>
                    <button onClick={handleLogout} className="btn btn-outline-danger w-100 rounded-3 fw-bold">
                        <i className="fa-solid fa-power-off me-2"></i>Sign Out
                    </button>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-grow-1 overflow-auto" style={{ height: '100vh' }}>
                {/* Topbar */}
                <div className="bg-white shadow-sm px-4 py-3 d-flex justify-content-between align-items-center sticky-top">
                    <h5 className="fw-bold m-0 text-dark text-capitalize">{location.pathname.split('/').pop() || 'Dashboard'} Overview</h5>
                    <div className="d-flex align-items-center gap-3">
                        <div className="position-relative dropdown">
                            <button className="btn border-0 shadow-none p-0" data-bs-toggle="dropdown" aria-expanded="false">
                                <i className="fa-solid fa-bell fs-5 text-muted hover-float"></i>
                                {notifications.length > 0 && (
                                    <span className="position-absolute top-0 start-100 translate-middle p-1 bg-danger border border-light rounded-circle">
                                        <span className="visually-hidden">New alerts</span>
                                    </span>
                                )}
                            </button>
                            <ul className="dropdown-menu dropdown-menu-end shadow border-0 mt-2 p-0 rounded-4 overflow-hidden" style={{ minWidth: '280px', zIndex: 1050 }}>
                                <li className="bg-light p-3 border-bottom fw-bold text-muted small text-uppercase">Notifications</li>
                                {notifications.length === 0 ? (
                                    <li className="p-4 text-center text-muted small">No new notifications</li>
                                ) : (
                                    notifications.map(n => (
                                        <li key={n.id}>
                                            <a href={n.link} className="dropdown-item py-3 border-bottom text-wrap text-dark" style={{ fontSize: '0.85rem', whiteSpace: 'normal' }}>
                                                <i className="fa-solid fa-circle-exclamation text-primary me-2 mt-1 float-start"></i>
                                                <div className="ms-4">{n.text}</div>
                                            </a>
                                        </li>
                                    ))
                                )}
                            </ul>
                        </div>
                        <div className="dropdown border-start ps-3">
                            <button className="btn border-0 d-flex align-items-center gap-2 dropdown-toggle" type="button" data-bs-toggle="dropdown">
                                <div className="bg-primary rounded-circle text-white d-flex align-items-center justify-content-center fw-bold" style={{ width: '40px', height: '40px' }}>
                                    {user.name.charAt(0)}
                                </div>
                                <div className="d-none d-md-block text-start">
                                    <p className="m-0 fw-bold small text-dark">{user.name}</p>
                                    <p className="m-0 small text-muted text-capitalize" style={{ fontSize: '0.75rem' }}>{user.role}</p>
                                </div>
                            </button>
                            <ul className="dropdown-menu dropdown-menu-end shadow-sm border-0 mt-2">
                                <li><a className="dropdown-item py-2" href="/"><i className="fa-solid fa-eye me-2"></i>View Public Site</a></li>
                                <li><Link className="dropdown-item py-2" to="/profile"><i className="fa-solid fa-user-circle me-2"></i>My Profile</Link></li>
                                <li><hr className="dropdown-divider" /></li>
                                <li><button className="dropdown-item text-danger py-2" onClick={handleLogout}><i className="fa-solid fa-power-off me-2"></i>Sign Out</button></li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Dynamic Page Content */}
                <div className="p-4">
                    <Outlet />
                </div>
            </div>
        </div>
    );
};

export default DashboardLayout;

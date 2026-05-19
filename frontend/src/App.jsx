import React, { useContext, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AppContext } from './context/AppContext';

// Public Pages
import PublicLayout from './layouts/PublicLayout';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Shop from './pages/Shop';
import Adopt from './pages/Adopt';
import Contact from './pages/Contact';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import ForgotPassword from './pages/ForgotPassword';
import CustomerOrders from './pages/CustomerOrders';
import MyAppointments from './pages/MyAppointments';
import Blogs from './pages/Blogs';
import BlogDetail from './pages/BlogDetail';
import ProductDetail from './pages/ProductDetail';
import PetDetail from './pages/PetDetail';
import MyAdoptions from './pages/MyAdoptions';
import MyPetMedications from './pages/MyPetMedications';
import Wishlist from './pages/Wishlist';
import Profile from './pages/Profile';
import Pharmacy from './pages/Pharmacy';

// Dashboards
import DashboardLayout from './components/DashboardLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminVendors from './pages/admin/AdminVendors';
import AdminOrders from './pages/admin/AdminOrders';
import AdminProducts from './pages/admin/AdminProducts';
import AdminAppointments from './pages/admin/AdminAppointments';
import AdminMedications from './pages/admin/AdminMedications';
import VendorDashboard from './pages/vendor/VendorDashboard';
import VendorProducts from './pages/vendor/VendorProducts';
import VendorPets from './pages/vendor/VendorPets';
import VendorMedications from './pages/vendor/VendorMedications';
import VendorOrders from './pages/vendor/VendorOrders';

function App() {
    const { user } = useContext(AppContext);

    // Global Scroll Reveal Animation Logic
    useEffect(() => {
        const revealOnScroll = () => {
            const reveals = document.querySelectorAll('.reveal');
            for (let i = 0; i < reveals.length; i++) {
                const windowHeight = window.innerHeight;
                const elementTop = reveals[i].getBoundingClientRect().top;
                const elementVisible = 150;
                if (elementTop < windowHeight - elementVisible) {
                    reveals[i].classList.add('active');
                }
            }
        };
        window.addEventListener('scroll', revealOnScroll);
        revealOnScroll(); // Initial check
        return () => window.removeEventListener('scroll', revealOnScroll);
    }, []);

    // Defines links for the admin sidebar
    const adminLinks = [
        { name: 'Dashboard', path: '/admin', icon: 'fa-chart-pie' },
        { name: 'Users List', path: '/admin/users', icon: 'fa-users' },
        { name: 'Vendors', path: '/admin/vendors', icon: 'fa-store' },
        { name: 'All Orders', path: '/admin/orders', icon: 'fa-receipt' },
        { name: 'Appointments', path: '/admin/appointments', icon: 'fa-calendar-check' },
        { name: 'All Products', path: '/admin/products', icon: 'fa-box' },
        { name: 'All Medicines', path: '/admin/medications', icon: 'fa-pills' },
    ];

    // Defines links for the vendor sidebar
    const vendorLinks = [
        { name: 'Store Overview', path: '/vendor', icon: 'fa-chart-bar' },
        { name: 'Products', path: '/vendor/products', icon: 'fa-box' },
        { name: 'Pets', path: '/vendor/pets', icon: 'fa-paw' },
        { name: 'Medications', path: '/vendor/medications', icon: 'fa-pills' },
        { name: 'Orders', path: '/vendor/orders', icon: 'fa-receipt' },
    ];

    return (
        <Router>
            <Routes>
                {/* --- PUBLIC & PROTECTED CUSTOMER ROUTES WITH PERSISTENT LAYOUT --- */}
                <Route element={<PublicLayout children={<Outlet />} />}>
                    <Route path="/" element={user ? <Home /> : <Navigate to="/login" replace />} />
                    <Route path="/shop" element={<Shop />} />
                    <Route path="/shop/:id" element={<ProductDetail />} />
                    <Route path="/pharmacy" element={<Pharmacy />} />
                    <Route path="/adopt" element={<Adopt />} />
                    <Route path="/adopt/:id" element={<PetDetail />} />
                    <Route path="/contact" element={<Contact />} />
                    <Route path="/cart" element={<Cart />} />
                    <Route path="/wishlist" element={<Wishlist />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/checkout" element={<Checkout />} />
                    <Route path="my-orders" element={<CustomerOrders />} />
                    <Route path="my-adoptions" element={<MyAdoptions />} />
                    <Route path="my-medications" element={<MyPetMedications />} />
                    <Route path="my-appointments" element={<MyAppointments />} />
                    <Route path="/blogs" element={<Blogs />} />
                    <Route path="/blogs/:id" element={<BlogDetail />} />
                </Route>

                <Route path="/forgot-password" element={user ? <Navigate to="/" replace /> : <ForgotPassword />} />
                <Route path="/login" element={user ? <Navigate to={user.role === 'vendor' ? '/vendor' : user.role === 'admin' ? '/admin' : '/'} replace /> : <Login />} />
                <Route path="/signup" element={user ? <Navigate to={user.role === 'vendor' ? '/vendor' : user.role === 'admin' ? '/admin' : '/'} replace /> : <Signup />} />

                {/* --- ADMIN DASHBOARD ROUTES --- */}
                <Route path="/admin" element={<DashboardLayout role="admin" links={adminLinks} />}>
                    <Route index element={<AdminDashboard />} />
                    <Route path="users" element={<AdminUsers />} />
                    <Route path="vendors" element={<AdminVendors />} />
                    <Route path="orders" element={<AdminOrders />} />
                    <Route path="appointments" element={<AdminAppointments />} />
                    <Route path="products" element={<AdminProducts />} />
                    <Route path="medications" element={<AdminMedications />} />
                </Route>

                {/* --- VENDOR DASHBOARD ROUTES --- */}
                <Route path="/vendor" element={<DashboardLayout role="vendor" links={vendorLinks} />}>
                    <Route index element={<VendorDashboard />} />
                    <Route path="products" element={<VendorProducts />} />
                    <Route path="pets" element={<VendorPets />} />
                    <Route path="medications" element={<VendorMedications />} />
                    <Route path="orders" element={<VendorOrders />} />
                </Route>
            </Routes>
        </Router>
    );
}

export default App;

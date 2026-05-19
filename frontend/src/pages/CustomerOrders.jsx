import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { OrderService } from '../services/api';

const CustomerOrders = () => {
    const { user } = useContext(AppContext);
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }

        const fetchOrders = async () => {
            try {
                const data = await OrderService.getOrders();
                setOrders(Array.isArray(data) ? data : []);
            } catch (err) {
                console.error(err);
                setError('Could not load your orders. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, [user, navigate]);

    if (loading) return <div className="text-center py-5 mt-5"><span className="spinner-border text-primary"></span></div>;

    return (
        <div style={{ background: '#f5f6fa', minHeight: '100vh', paddingTop: '40px' }}>
            <div className="container mb-5">
                <div className="text-center mb-5 animate-on-load">
                    <h1 className="display-4 fw-bold" style={{ color: 'var(--text-dark)' }}>My Orders</h1>
                    <p className="lead text-muted">View your past purchases and track their status.</p>
                </div>

                <div className="row justify-content-center">
                    <div className="col-lg-10">
                        {error && <div className="alert alert-danger">{error}</div>}

                        {orders.length === 0 ? (
                            <div className="bg-white p-5 rounded-4 shadow-sm text-center animate-on-load">
                                <i className="fa-solid fa-box-open fa-3x text-muted mb-3"></i>
                                <h4>No Orders Yet!</h4>
                                <p className="text-muted">You haven't bought anything from the marketplace yet.</p>
                                <button onClick={() => navigate('/shop')} className="btn btn-premium rounded-pill mt-3 px-4 py-2">Start Shopping</button>
                            </div>
                        ) : (
                            <div className="d-flex flex-column gap-4">
                                {orders.map((order, idx) => (
                                    <div key={order.id} className="bg-white rounded-4 shadow-sm overflow-hidden animate-on-load" style={{ animationDelay: `${idx * 0.1}s` }}>
                                        {/* Header */}
                                        <div className="bg-light p-4 d-flex justify-content-between align-items-center border-bottom">
                                            <div>
                                                <div className="text-muted small fw-bold text-uppercase">Order ID</div>
                                                <div className="fw-bold">#ORD-{order.id}</div>
                                            </div>
                                            <div>
                                                <div className="text-muted small fw-bold text-uppercase text-end">Total</div>
                                                <div className="fw-bold fs-5" style={{ color: 'var(--primary)' }}>${Number(order.total).toFixed(2)}</div>
                                            </div>
                                            <div>
                                                <span className={`badge rounded-pill px-3 py-2 ${order.status === 'Pending' ? 'bg-warning text-dark' : order.status === 'Completed' ? 'bg-success' : 'bg-primary'}`}>
                                                    {order.status}
                                                </span>
                                            </div>
                                        </div>
                                        {/* Body */}
                                        <div className="p-4">
                                            <h6 className="fw-bold mb-3 border-bottom pb-2">Items Purchased</h6>
                                            {(order.items || []).map(item => (
                                                <div key={item.id} className="d-flex justify-content-between align-items-center mb-2">
                                                    <div className="d-flex align-items-center gap-2">
                                                        {item.image_url ? (
                                                            <img src={item.image_url} alt={item.name} className="rounded" style={{ width: '40px', height: '40px', objectFit: 'cover' }} />
                                                        ) : (
                                                            <div className="bg-light rounded p-2 text-center" style={{ width: '40px', height: '40px' }}><i className="fa-solid fa-box text-muted"></i></div>
                                                        )}
                                                        <div>
                                                            <div className="fw-bold small">{item.name}</div>
                                                            <div className="text-muted" style={{ fontSize: '0.75rem' }}>Qty: {item.quantity}</div>
                                                        </div>
                                                    </div>
                                                    <div className="fw-bold small">${(item.price * item.quantity).toFixed(2)}</div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CustomerOrders;

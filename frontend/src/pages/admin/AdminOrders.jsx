import React, { useState, useEffect } from 'react';
import { AdminService } from '../../services/api';

const STATUS_OPTIONS = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

const AdminOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [updatingId, setUpdatingId] = useState(null);

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const data = await AdminService.getAllOrders();
            setOrders(data);
        } catch (err) {
            console.error('Failed to load orders:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchOrders(); }, []);

    const handleStatusChange = async (orderId, newStatus) => {
        setUpdatingId(orderId);
        try {
            await AdminService.updateOrderStatus(orderId, newStatus);
            setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
        } catch (err) {
            alert('Failed to update status: ' + err.message);
        } finally {
            setUpdatingId(null);
        }
    };

    const filtered = orders.filter(o =>
        o.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
        String(o.id).includes(search)
    );

    const statusBadge = (status) => {
        const map = {
            Pending: 'warning', Processing: 'info', Shipped: 'primary',
            Delivered: 'success', Cancelled: 'danger'
        };
        return `bg-${map[status] || 'secondary'}`;
    };

    return (
        <div className="animate-on-load">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="fw-bold m-0">All Orders</h2>
                <span className="badge bg-dark rounded-pill px-3 py-2 fs-6">{orders.length} Total</span>
            </div>

            <div className="card border-0 shadow-sm rounded-4">
                <div className="card-header bg-white border-bottom-0 pt-4 px-4 pb-0">
                    <div className="position-relative w-50">
                        <i className="fa-solid fa-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
                        <input type="text" className="form-control rounded-pill ps-5 bg-light border-0"
                            placeholder="Search by customer name or order ID..."
                            value={search} onChange={e => setSearch(e.target.value)} />
                    </div>
                </div>
                <div className="card-body p-4">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle">
                            <thead className="text-muted text-uppercase small" style={{ letterSpacing: '1px' }}>
                                <tr>
                                    <th>#ID</th>
                                    <th>Customer</th>
                                    <th>Email</th>
                                    <th>Items</th>
                                    <th>Amount</th>
                                    <th>Date</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan="7" className="text-center py-5"><div className="spinner-border text-primary"></div></td></tr>
                                ) : filtered.length === 0 ? (
                                    <tr><td colSpan="7" className="text-center py-5 text-muted">No orders found.</td></tr>
                                ) : filtered.map(order => (
                                    <tr key={order.id}>
                                        <td className="fw-bold text-muted">#{order.id}</td>
                                        <td className="fw-bold">{order.customer_name}</td>
                                        <td className="text-muted small">{order.customer_email}</td>
                                        <td><span className="badge bg-light text-dark border">{order.item_count} items</span></td>
                                        <td className="fw-bold">${Number(order.total_amount || 0).toFixed(2)}</td>
                                        <td className="text-muted small">{new Date(order.created_at).toLocaleDateString()}</td>
                                        <td>
                                            <select
                                                className={`form-select form-select-sm rounded-pill border-0 text-white fw-bold ${statusBadge(order.status)}`}
                                                value={order.status}
                                                onChange={e => handleStatusChange(order.id, e.target.value)}
                                                disabled={updatingId === order.id}
                                                style={{ maxWidth: '140px', cursor: 'pointer' }}
                                            >
                                                {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                                            </select>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminOrders;

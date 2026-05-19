import React, { useState, useEffect } from 'react';
import { VendorService } from '../../services/api';

const statusConfig = {
    Pending: { color: 'warning', icon: 'fa-clock' },
    Shipped: { color: 'info', icon: 'fa-truck' },
    Delivered: { color: 'success', icon: 'fa-circle-check' },
    Cancelled: { color: 'danger', icon: 'fa-circle-xmark' },
};

const StatusBadge = ({ status }) => {
    const cfg = statusConfig[status] || statusConfig.Pending;
    return (
        <span className={`badge bg-${cfg.color} bg-opacity-10 text-${cfg.color} rounded-pill px-3 py-2`}>
            <i className={`fa-solid ${cfg.icon} me-1`}></i>{status}
        </span>
    );
};

const VendorOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [expandedId, setExpandedId] = useState(null);

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const data = await VendorService.getOrders();
            setOrders(data);
        } catch (err) {
            console.error("Failed to load orders:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const handleStatusChange = async (orderId, newStatus) => {
        try {
            // Optimistically update
            setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
            await VendorService.updateOrderStatus(orderId, newStatus);
        } catch (err) {
            alert(err.message || "Failed to update status");
            fetchOrders(); // Revert on failure
        }
    };

    const filtered = orders.filter(o => {
        const matchSearch =
            `#ORD-${o.id}`.toLowerCase().includes(search.toLowerCase()) ||
            o.customer.name.toLowerCase().includes(search.toLowerCase()) ||
            o.customer.email.toLowerCase().includes(search.toLowerCase());
        const matchStatus = statusFilter === 'all' || o.status === statusFilter;
        return matchSearch && matchStatus;
    });

    // Summary counts
    const counts = { Pending: 0, Shipped: 0, Delivered: 0, Cancelled: 0 };
    orders.forEach(o => { if (counts[o.status] !== undefined) counts[o.status]++; });

    return (
        <div className="animate-on-load">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="fw-bold m-0">Orders</h2>
                <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill px-3 py-2 fs-6">
                    {orders.length} Total Orders
                </span>
            </div>

            {/* Summary cards */}
            <div className="row g-3 mb-4">
                {Object.entries(statusConfig).map(([status, cfg]) => (
                    <div className="col-6 col-xl-3" key={status}>
                        <div
                            className={`card border-0 shadow-sm rounded-4 p-3 d-flex flex-row align-items-center gap-3 cursor-pointer ${statusFilter === status ? `border border-${cfg.color}` : ''}`}
                            style={{ cursor: 'pointer' }}
                            onClick={() => setStatusFilter(statusFilter === status ? 'all' : status)}
                        >
                            <div className={`bg-${cfg.color} bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center`} style={{ width: '48px', height: '48px', flexShrink: 0 }}>
                                <i className={`fa-solid ${cfg.icon} text-${cfg.color}`}></i>
                            </div>
                            <div>
                                <p className="text-muted small mb-0">{status}</p>
                                <h4 className="fw-bold m-0">{loading ? '…' : counts[status]}</h4>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Orders table */}
            <div className="card border-0 shadow-sm rounded-4">
                <div className="card-header bg-white border-bottom-0 pt-4 px-4 pb-0 d-flex flex-wrap gap-2 justify-content-between">
                    <div className="position-relative" style={{ minWidth: '260px' }}>
                        <i className="fa-solid fa-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
                        <input
                            type="text"
                            className="form-control rounded-pill ps-5 bg-light border-0"
                            placeholder="Search by order ID or customer..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                    <select
                        className="form-select w-auto border-0 bg-light rounded-pill px-4"
                        value={statusFilter}
                        onChange={e => setStatusFilter(e.target.value)}
                    >
                        <option value="all">All Status</option>
                        <option value="Pending">Pending</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                    </select>
                </div>

                <div className="card-body p-4">
                    {loading ? (
                        <div className="text-center py-5 text-muted">
                            <i className="fa-solid fa-spinner fa-spin fa-2x mb-3 d-block"></i>
                            Loading orders...
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="text-center py-5 text-muted">
                            <i className="fa-solid fa-receipt fa-3x mb-3 d-block opacity-25"></i>
                            <h6>No orders found</h6>
                            <p className="small">Orders will appear here once customers purchase your products.</p>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-hover align-middle">
                                <thead className="text-muted text-uppercase small" style={{ letterSpacing: '1px' }}>
                                    <tr>
                                        <th>Order ID</th>
                                        <th>Customer</th>
                                        <th>Items</th>
                                        <th>Total</th>
                                        <th>Date</th>
                                        <th>Status</th>
                                        <th className="text-end">Details</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map(order => (
                                        <React.Fragment key={order.id}>
                                            <tr>
                                                <td>
                                                    <span className="fw-bold text-primary">#ORD-{order.id}</span>
                                                </td>
                                                <td>
                                                    <div className="d-flex align-items-center gap-2">
                                                        <div
                                                            className="bg-primary bg-opacity-10 text-primary rounded-circle d-flex align-items-center justify-content-center fw-bold"
                                                            style={{ width: '36px', height: '36px', fontSize: '14px', flexShrink: 0 }}
                                                        >
                                                            {order.customer.name.charAt(0).toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <span className="fw-semibold d-block">{order.customer.name}</span>
                                                            <span className="small text-muted">{order.customer.email}</span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className="badge bg-secondary bg-opacity-10 text-secondary rounded-pill px-2">
                                                        {order.items.length} item{order.items.length > 1 ? 's' : ''}
                                                    </span>
                                                </td>
                                                <td className="fw-bold">${Number(order.total).toFixed(2)}</td>
                                                <td className="text-muted small">
                                                    {new Date(order.created_at).toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' })}
                                                </td>
                                                <td>
                                                    <select 
                                                        className={`form-select form-select-sm badge bg-${statusConfig[order.status]?.color || 'warning'} bg-opacity-10 text-${statusConfig[order.status]?.color || 'warning'} fw-bold border-0`}
                                                        style={{ width: '130px', cursor: 'pointer' }}
                                                        value={order.status}
                                                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                                                    >
                                                        <option value="Pending" className="text-dark bg-white">Pending</option>
                                                        <option value="Shipped" className="text-dark bg-white">Shipped</option>
                                                        <option value="Delivered" className="text-dark bg-white">Delivered</option>
                                                        <option value="Cancelled" className="text-dark bg-white">Cancelled</option>
                                                    </select>
                                                </td>
                                                <td className="text-end">
                                                    <button
                                                        className="btn btn-sm btn-light rounded-pill px-3"
                                                        onClick={() => setExpandedId(expandedId === order.id ? null : order.id)}
                                                    >
                                                        <i className={`fa-solid ${expandedId === order.id ? 'fa-chevron-up' : 'fa-chevron-down'} me-1`}></i>
                                                        {expandedId === order.id ? 'Hide' : 'View'}
                                                    </button>
                                                </td>
                                            </tr>

                                            {/* Expandable items row */}
                                            {expandedId === order.id && (
                                                <tr>
                                                    <td colSpan="7" className="bg-light px-4 py-3">
                                                        <p className="fw-bold small text-muted mb-2 text-uppercase" style={{ letterSpacing: '1px' }}>Order Items</p>
                                                        <div className="d-flex flex-column gap-2">
                                                            {order.items.map(item => (
                                                                <div key={item.id} className="d-flex align-items-center justify-content-between bg-white rounded-3 p-2 shadow-sm">
                                                                    <div className="d-flex align-items-center gap-3">
                                                                        {item.product.image_url
                                                                            ? <img src={item.product.image_url} alt={item.product.name} className="rounded-2 object-fit-cover" style={{ width: '44px', height: '44px' }} />
                                                                            : <div className="rounded-2 bg-light d-flex align-items-center justify-content-center" style={{ width: '44px', height: '44px' }}><i className="fa-solid fa-box text-muted"></i></div>
                                                                        }
                                                                        <div>
                                                                            <span className="fw-semibold d-block">{item.product.name}</span>
                                                                            <span className="small text-muted">Qty: {item.quantity}</span>
                                                                        </div>
                                                                    </div>
                                                                    <span className="fw-bold">${Number(item.price * item.quantity).toFixed(2)}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </React.Fragment>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default VendorOrders;

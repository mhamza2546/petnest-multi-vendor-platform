import React, { useState, useEffect } from 'react';
import { AdminService } from '../../services/api';

const StatusBadge = ({ status }) => {
    const cfg = {
        approved: { cls: 'bg-success bg-opacity-10 text-success', icon: 'fa-circle-check', label: 'Approved' },
        pending:  { cls: 'bg-warning bg-opacity-10 text-warning', icon: 'fa-clock',        label: 'Pending'  },
        rejected: { cls: 'bg-danger  bg-opacity-10 text-danger',  icon: 'fa-circle-xmark', label: 'Rejected' },
        active:   { cls: 'bg-success bg-opacity-10 text-success', icon: 'fa-circle-check', label: 'Active'   },
    };
    const c = cfg[status] || cfg.active;
    return (
        <span className={`badge rounded-pill px-3 py-2 ${c.cls}`}>
            <i className={`fa-solid ${c.icon} me-1`}></i>{c.label}
        </span>
    );
};

const AdminVendors = () => {
    const [allVendors, setAllVendors]       = useState([]);
    const [pendingVendors, setPendingVendors] = useState([]);
    const [activeTab, setActiveTab]         = useState('pending'); // start on pending tab
    const [loading, setLoading]             = useState(true);
    const [search, setSearch]               = useState('');
    const [actionId, setActionId]           = useState(null);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [all, pending] = await Promise.all([
                AdminService.getAllVendors(),
                AdminService.getPendingVendors()
            ]);
            setAllVendors(all);
            setPendingVendors(pending);
            // If no pending vendors, switch to all tab automatically
            if (pending.length === 0 && activeTab === 'pending') setActiveTab('all');
        } catch (err) {
            console.error('Failed to load vendors:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    const handleApprove = async (id, name) => {
        if (!window.confirm(`✅ Approve vendor "${name}"?`)) return;
        setActionId(id);
        try {
            await AdminService.approveVendor(id);
            await fetchData();
        } catch (err) {
            alert(err.message);
        } finally {
            setActionId(null);
        }
    };

    const handleReject = async (id, name) => {
        if (!window.confirm(`❌ Reject vendor "${name}"? They won't be able to login.`)) return;
        setActionId(id);
        try {
            await AdminService.rejectVendor(id);
            await fetchData();
        } catch (err) {
            alert(err.message);
        } finally {
            setActionId(null);
        }
    };

    const handleDelete = async (id, name) => {
        if (!window.confirm(`🗑️ Permanently remove vendor "${name}" and all their data?`)) return;
        setActionId(id);
        try {
            await AdminService.deleteUser(id);
            await fetchData();
        } catch (err) {
            alert(err.message);
        } finally {
            setActionId(null);
        }
    };

    const vendors = activeTab === 'pending' ? pendingVendors : allVendors;
    const filtered = vendors.filter(v =>
        v.name.toLowerCase().includes(search.toLowerCase()) ||
        v.email.toLowerCase().includes(search.toLowerCase()) ||
        (v.store_name && v.store_name.toLowerCase().includes(search.toLowerCase()))
    );

    return (
        <div className="animate-on-load">
            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-2">
                <h2 className="fw-bold m-0">Manage Vendors</h2>
                <div className="d-flex gap-2">
                    {pendingVendors.length > 0 && (
                        <span className="badge bg-warning text-dark rounded-pill px-3 py-2 fs-6 d-flex align-items-center gap-1">
                            <i className="fa-solid fa-bell fa-shake"></i>
                            {pendingVendors.length} Awaiting Approval
                        </span>
                    )}
                    <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-3 py-2 fs-6">
                        {allVendors.length} Total Vendors
                    </span>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="row g-3 mb-4">
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm rounded-4 p-3 d-flex flex-row align-items-center gap-3">
                        <div className="bg-primary bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center" style={{ width: '50px', height: '50px' }}>
                            <i className="fa-solid fa-store text-primary"></i>
                        </div>
                        <div>
                            <p className="text-muted small mb-0">Total Vendors</p>
                            <h4 className="fw-bold m-0">{loading ? '...' : allVendors.length}</h4>
                        </div>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm rounded-4 p-3 d-flex flex-row align-items-center gap-3"
                         style={{ cursor: 'pointer' }} onClick={() => setActiveTab('pending')}>
                        <div className="bg-warning bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center" style={{ width: '50px', height: '50px' }}>
                            <i className="fa-solid fa-clock text-warning"></i>
                        </div>
                        <div>
                            <p className="text-muted small mb-0">Pending Approval</p>
                            <h4 className="fw-bold m-0">{loading ? '...' : pendingVendors.length}</h4>
                        </div>
                    </div>
                </div>
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm rounded-4 p-3 d-flex flex-row align-items-center gap-3">
                        <div className="bg-success bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center" style={{ width: '50px', height: '50px' }}>
                            <i className="fa-solid fa-circle-check text-success"></i>
                        </div>
                        <div>
                            <p className="text-muted small mb-0">Approved</p>
                            <h4 className="fw-bold m-0">{loading ? '...' : allVendors.filter(v => v.status === 'approved').length}</h4>
                        </div>
                    </div>
                </div>
            </div>

            {/* Pending Alert Banner */}
            {pendingVendors.length > 0 && (
                <div className="alert border-0 rounded-4 mb-4 d-flex align-items-center gap-3"
                     style={{ background: 'linear-gradient(135deg, #fff3cd, #ffe69c)', borderLeft: '4px solid #ffc107' }}>
                    <i className="fa-solid fa-bell fa-lg text-warning"></i>
                    <div>
                        <strong>{pendingVendors.length} new vendor{pendingVendors.length > 1 ? 's' : ''} waiting for your approval!</strong>
                        <div className="small text-muted">Review their details below and approve or reject their applications.</div>
                    </div>
                    <button className="btn btn-warning btn-sm rounded-pill ms-auto px-3"
                            onClick={() => setActiveTab('pending')}>
                        Review Now
                    </button>
                </div>
            )}

            {/* Main Card */}
            <div className="card border-0 shadow-sm rounded-4">
                {/* Tabs + Search */}
                <div className="card-header bg-white border-bottom pt-4 px-4 pb-0">
                    <div className="d-flex justify-content-between align-items-end flex-wrap gap-3">
                        {/* Tabs */}
                        <ul className="nav nav-tabs border-0 gap-1">
                            <li className="nav-item">
                                <button
                                    className={`nav-link border-0 rounded-top-3 px-4 fw-semibold ${activeTab === 'pending' ? 'active bg-warning bg-opacity-10 text-warning' : 'text-muted'}`}
                                    onClick={() => setActiveTab('pending')}
                                >
                                    <i className="fa-solid fa-clock me-2"></i>
                                    Pending Approval
                                    {pendingVendors.length > 0 && (
                                        <span className="badge bg-warning text-dark ms-2 rounded-pill">{pendingVendors.length}</span>
                                    )}
                                </button>
                            </li>
                            <li className="nav-item">
                                <button
                                    className={`nav-link border-0 rounded-top-3 px-4 fw-semibold ${activeTab === 'all' ? 'active bg-primary bg-opacity-10 text-primary' : 'text-muted'}`}
                                    onClick={() => setActiveTab('all')}
                                >
                                    <i className="fa-solid fa-store me-2"></i>
                                    All Vendors
                                    <span className="badge bg-secondary ms-2 rounded-pill">{allVendors.length}</span>
                                </button>
                            </li>
                        </ul>

                        {/* Search */}
                        <div className="position-relative mb-1" style={{ minWidth: '240px' }}>
                            <i className="fa-solid fa-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
                            <input
                                type="text"
                                className="form-control rounded-pill ps-5 bg-light border-0"
                                placeholder="Search vendors..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                <div className="card-body p-4">
                    {/* PENDING TAB — Card Grid */}
                    {activeTab === 'pending' && !loading && filtered.length === 0 && (
                        <div className="text-center py-5">
                            <i className="fa-solid fa-circle-check fa-3x text-success mb-3"></i>
                            <h5 className="fw-bold">All caught up!</h5>
                            <p className="text-muted">No vendor applications are pending approval.</p>
                        </div>
                    )}

                    {activeTab === 'pending' && !loading && filtered.length > 0 && (
                        <div className="row g-4">
                            {filtered.map(v => (
                                <div key={v.id} className="col-md-6 col-xl-4">
                                    <div className="card border-0 shadow-sm rounded-4 h-100"
                                         style={{ borderTop: '3px solid #ffc107' }}>
                                        <div className="card-body p-4">
                                            {/* Avatar + name */}
                                            <div className="d-flex align-items-center gap-3 mb-3">
                                                <div className="bg-warning bg-opacity-10 text-warning rounded-circle d-flex align-items-center justify-content-center fw-bold"
                                                     style={{ width: '52px', height: '52px', fontSize: '20px', flexShrink: 0 }}>
                                                    {v.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <div className="fw-bold">{v.name}</div>
                                                    <div className="small text-muted">{v.email}</div>
                                                </div>
                                            </div>

                                            {/* Store info */}
                                            <div className="bg-light rounded-3 p-3 mb-3">
                                                <div className="small text-muted fw-bold text-uppercase mb-1" style={{ letterSpacing: '0.5px' }}>
                                                    <i className="fa-solid fa-store me-1"></i>Store Details
                                                </div>
                                                <div className="fw-semibold">{v.store_name || <span className="fst-italic text-muted">No store name</span>}</div>
                                                {v.store_description && (
                                                    <div className="small text-muted mt-1">{v.store_description}</div>
                                                )}
                                            </div>

                                            <div className="d-flex justify-content-between align-items-center mb-3">
                                                <div className="small text-muted">
                                                    <i className="fa-regular fa-calendar me-1"></i>
                                                    Applied {new Date(v.created_at).toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' })}
                                                </div>
                                                <StatusBadge status={v.status} />
                                            </div>

                                            {/* Action buttons */}
                                            <div className="d-flex gap-2">
                                                <button
                                                    className="btn btn-success rounded-pill flex-fill fw-semibold"
                                                    onClick={() => handleApprove(v.id, v.name)}
                                                    disabled={actionId === v.id}
                                                >
                                                    {actionId === v.id
                                                        ? <><i className="fa-solid fa-spinner fa-spin me-1"></i>Processing...</>
                                                        : <><i className="fa-solid fa-circle-check me-1"></i>Approve</>
                                                    }
                                                </button>
                                                <button
                                                    className="btn btn-danger rounded-pill flex-fill fw-semibold"
                                                    onClick={() => handleReject(v.id, v.name)}
                                                    disabled={actionId === v.id}
                                                >
                                                    {actionId === v.id
                                                        ? <><i className="fa-solid fa-spinner fa-spin me-1"></i></>
                                                        : <><i className="fa-solid fa-circle-xmark me-1"></i>Reject</>
                                                    }
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* ALL VENDORS TAB — Table */}
                    {activeTab === 'all' && (
                        <div className="table-responsive">
                            <table className="table table-hover align-middle">
                                <thead className="text-muted text-uppercase small" style={{ letterSpacing: '1px' }}>
                                    <tr>
                                        <th>Vendor</th>
                                        <th>Store Name</th>
                                        <th>Products</th>
                                        <th>Pets</th>
                                        <th>Joined</th>
                                        <th>Status</th>
                                        <th className="text-end">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr><td colSpan="7" className="text-center py-5 text-muted">
                                            <i className="fa-solid fa-spinner fa-spin me-2"></i>Loading vendors...
                                        </td></tr>
                                    ) : filtered.length === 0 ? (
                                        <tr><td colSpan="7" className="text-center py-5 text-muted">No vendors found.</td></tr>
                                    ) : filtered.map(v => (
                                        <tr key={v.id}>
                                            <td>
                                                <div className="d-flex align-items-center gap-3">
                                                    <div className="bg-success bg-opacity-10 text-success rounded-circle d-flex align-items-center justify-content-center fw-bold"
                                                         style={{ width: '42px', height: '42px', fontSize: '16px', flexShrink: 0 }}>
                                                        {v.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <span className="fw-bold d-block">{v.name}</span>
                                                        <span className="small text-muted">{v.email}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                {v.store_name
                                                    ? <span className="fw-semibold"><i className="fa-solid fa-store me-1 text-muted small"></i>{v.store_name}</span>
                                                    : <span className="text-muted fst-italic small">No store</span>
                                                }
                                            </td>
                                            <td>
                                                <span className="badge bg-warning bg-opacity-10 text-warning rounded-pill px-3">
                                                    {v.total_products} Products
                                                </span>
                                            </td>
                                            <td>
                                                <span className="badge bg-danger bg-opacity-10 text-danger rounded-pill px-3">
                                                    {v.total_pets} Pets
                                                </span>
                                            </td>
                                            <td className="text-muted">
                                                {new Date(v.created_at).toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' })}
                                            </td>
                                            <td><StatusBadge status={v.status} /></td>
                                            <td className="text-end">
                                                <div className="d-flex gap-1 justify-content-end">
                                                    {(v.status === 'pending' || v.status === 'rejected') && (
                                                        <button
                                                            onClick={() => handleApprove(v.id, v.name)}
                                                            className="btn btn-sm btn-success rounded-pill px-3"
                                                            title="Approve Vendor"
                                                            disabled={actionId === v.id}
                                                        >
                                                            {actionId === v.id
                                                                ? <i className="fa-solid fa-spinner fa-spin"></i>
                                                                : <><i className="fa-solid fa-check me-1"></i>Approve</>
                                                            }
                                                        </button>
                                                    )}
                                                    {v.status === 'approved' && (
                                                        <button
                                                            onClick={() => handleReject(v.id, v.name)}
                                                            className="btn btn-sm btn-warning rounded-pill px-3"
                                                            title="Revoke Approval"
                                                            disabled={actionId === v.id}
                                                        >
                                                            {actionId === v.id
                                                                ? <i className="fa-solid fa-spinner fa-spin"></i>
                                                                : <><i className="fa-solid fa-ban me-1"></i>Revoke</>
                                                            }
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => handleDelete(v.id, v.name)}
                                                        className="btn btn-sm btn-light rounded-circle"
                                                        title="Remove Vendor"
                                                        disabled={actionId === v.id}
                                                    >
                                                        {actionId === v.id
                                                            ? <i className="fa-solid fa-spinner fa-spin text-danger"></i>
                                                            : <i className="fa-solid fa-trash text-danger"></i>
                                                        }
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {loading && (
                        <div className="text-center py-5 text-muted">
                            <i className="fa-solid fa-spinner fa-spin fa-2x mb-3"></i>
                            <p>Loading vendor data...</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminVendors;

import React, { useState, useEffect } from 'react';
import { AdminService } from '../../services/api';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const data = await AdminService.getDashboardStats();
                setStats(data);
            } catch (err) {
                console.error("Failed to load admin stats:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    const statCards = stats ? [
        { title: 'Total Users',    value: stats.totalUsers,           icon: 'fa-users',       color: 'bg-primary' },
        { title: 'Total Vendors',  value: stats.totalVendors,         icon: 'fa-store',       color: 'bg-success' },
        { title: 'Total Revenue',  value: `Rs. ${Number(stats.totalRevenue).toFixed(0)}`, icon: 'fa-coins', color: 'bg-warning' },
        { title: 'Active Adoptions', value: stats.activeAdoptions,   icon: 'fa-heart',       color: 'bg-danger'  }
    ] : [];

    return (
        <div className="animate-on-load">
            <h2 className="fw-bold mb-4">Platform Overview</h2>

            {/* PENDING VENDOR ALERT */}
            {!loading && stats?.pendingVendors > 0 && (
                <div className="alert border-0 rounded-4 mb-4 d-flex align-items-center gap-3"
                     style={{ background: 'linear-gradient(135deg, #fff3cd, #ffe69c)', cursor: 'pointer' }}
                     onClick={() => navigate('/admin/vendors')}>
                    <i className="fa-solid fa-bell fa-shake fa-lg text-warning"></i>
                    <div className="flex-grow-1">
                        <strong>{stats.pendingVendors} new vendor application{stats.pendingVendors > 1 ? 's' : ''} awaiting your approval!</strong>
                        <div className="small text-muted">Click here to review and approve or reject vendor registrations.</div>
                    </div>
                    <span className="badge bg-warning text-dark rounded-pill px-3 py-2">
                        Review <i className="fa-solid fa-arrow-right ms-1"></i>
                    </span>
                </div>
            )}

            {/* STATS */}
            <div className="row g-4 mb-5">
                {loading ? (
                    [1, 2, 3, 4].map(i => (
                        <div className="col-md-6 col-xl-3" key={i}>
                            <div className="card border-0 rounded-4 shadow-sm h-100 placeholder-glow">
                                <div className="card-body p-4"><span className="placeholder col-10 rounded-3" style={{ height: '60px' }}></span></div>
                            </div>
                        </div>
                    ))
                ) : statCards.map((stat, idx) => (
                    <div className="col-md-6 col-xl-3" key={idx}>
                        <div className="card border-0 rounded-4 shadow-sm h-100">
                            <div className="card-body p-4 d-flex align-items-center">
                                <div className={`${stat.color} bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center p-3 me-3`} style={{ width: '60px', height: '60px' }}>
                                    <i className={`fa-solid ${stat.icon} fs-4 text-${stat.color.replace('bg-', '')}`}></i>
                                </div>
                                <div>
                                    <h6 className="text-muted fw-bold mb-1 opacity-75">{stat.title}</h6>
                                    <h3 className="fw-bold m-0">{stat.value}</h3>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* RECENT VENDOR REGISTRATIONS */}
            <div className="row g-4">
                <div className="col-lg-8">
                    <div className="card border-0 shadow-sm rounded-4 h-100">
                        <div className="card-header bg-white border-0 pt-4 px-4">
                            <h5 className="fw-bold m-0">Recent Vendor Registrations</h5>
                        </div>
                        <div className="card-body p-4">
                            <div className="table-responsive">
                                <table className="table table-hover align-middle">
                                    <thead className="text-muted">
                                        <tr>
                                            <th>Store Name</th>
                                            <th>Owner</th>
                                            <th>Joined</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {loading ? (
                                            <tr><td colSpan="4" className="text-center py-4 text-muted"><i className="fa-solid fa-spinner fa-spin me-2"></i>Loading...</td></tr>
                                        ) : stats?.recentVendors?.length === 0 ? (
                                            <tr><td colSpan="4" className="text-center py-4 text-muted">No vendors registered yet.</td></tr>
                                        ) : stats?.recentVendors?.map((v, idx) => (
                                            <tr key={idx}>
                                                <td className="fw-bold">{v.store_name}</td>
                                                <td>{v.owner_name}</td>
                                                <td>{new Date(v.created_at).toLocaleDateString()}</td>
                                                <td><span className="badge bg-success bg-opacity-10 text-success">{v.status}</span></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-lg-4">
                    <div className="card border-0 shadow-sm rounded-4 h-100">
                        <div className="card-header bg-white border-0 pt-4 px-4">
                            <h5 className="fw-bold m-0">Platform Health</h5>
                        </div>
                        <div className="card-body p-4 d-flex flex-column gap-3">
                            <div className="d-flex align-items-center justify-content-between">
                                <span className="text-muted">Active Vendors</span>
                                <span className="fw-bold text-success">{loading ? '...' : stats?.totalVendors}</span>
                            </div>
                            <div className="d-flex align-items-center justify-content-between">
                                <span className="text-muted">Pending Approvals</span>
                                <span className={`fw-bold ${stats?.pendingVendors > 0 ? 'text-warning' : 'text-muted'}`}>
                                    {loading ? '...' : stats?.pendingVendors || 0}
                                    {stats?.pendingVendors > 0 && <i className="fa-solid fa-bell fa-shake ms-1 text-warning"></i>}
                                </span>
                            </div>
                            <div className="d-flex align-items-center justify-content-between">
                                <span className="text-muted">Registered Customers</span>
                                <span className="fw-bold text-primary">{loading ? '...' : stats?.totalUsers}</span>
                            </div>
                            <div className="d-flex align-items-center justify-content-between">
                                <span className="text-muted">Pending Adoptions</span>
                                <span className="fw-bold text-warning">{loading ? '...' : stats?.activeAdoptions}</span>
                            </div>
                            <div className="d-flex align-items-center justify-content-between">
                                <span className="text-muted">Platform Revenue</span>
                                <span className="fw-bold text-dark">{loading ? '...' : `Rs. ${Number(stats?.totalRevenue || 0).toFixed(0)}`}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;

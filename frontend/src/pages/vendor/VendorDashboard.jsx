import React, { useState, useEffect } from 'react';
import { VendorService } from '../../services/api';

const VendorDashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const data = await VendorService.getDashboardStats();
                setStats(data);
            } catch (err) {
                console.error("Failed to load vendor stats:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    const statCards = stats ? [
        { title: 'Total Sales', value: `$${Number(stats.totalSales).toFixed(2)}`, icon: 'fa-coins', color: 'bg-primary' },
        { title: 'Pending Adoptions', value: stats.pendingAdoptions, icon: 'fa-box', color: 'bg-info' },
        { title: 'Listed Products', value: stats.totalProducts, icon: 'fa-tag', color: 'bg-warning' },
        { title: 'Pets For Adoption', value: stats.activePets, icon: 'fa-paw', color: 'bg-danger' }
    ] : [];

    return (
        <div className="animate-on-load">
            <h2 className="fw-bold mb-4">My Store Overview</h2>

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

            {/* QUICK ACTIONS */}
            <div className="row g-4">
                <div className="col-lg-8">
                    <div className="card border-0 shadow-sm rounded-4 h-100">
                        <div className="card-header bg-white border-0 pt-4 px-4 d-flex justify-content-between align-items-center">
                            <h5 className="fw-bold m-0">Quick Actions</h5>
                        </div>
                        <div className="card-body px-4 pb-4">
                            <div className="list-group list-group-flush">
                                <div className="list-group-item px-0 py-3 d-flex justify-content-between align-items-center">
                                    <div className="d-flex align-items-center gap-3">
                                        <div className="bg-primary bg-opacity-10 rounded p-2 text-center" style={{ width: '50px' }}>
                                            <i className="fa-solid fa-tag text-primary"></i>
                                        </div>
                                        <div>
                                            <h6 className="fw-bold mb-1 text-dark">Manage Products</h6>
                                            <p className="mb-0 small text-muted">Add, edit or remove your products</p>
                                        </div>
                                    </div>
                                    <a href="/vendor/products" className="btn btn-sm btn-outline-primary rounded-pill">Go</a>
                                </div>
                                <div className="list-group-item px-0 py-3 d-flex justify-content-between align-items-center">
                                    <div className="d-flex align-items-center gap-3">
                                        <div className="bg-danger bg-opacity-10 rounded p-2 text-center" style={{ width: '50px' }}>
                                            <i className="fa-solid fa-paw text-danger"></i>
                                        </div>
                                        <div>
                                            <h6 className="fw-bold mb-1 text-dark">Manage Pets</h6>
                                            <p className="mb-0 small text-muted">List pets for adoption</p>
                                        </div>
                                    </div>
                                    <a href="/vendor/pets" className="btn btn-sm btn-outline-danger rounded-pill">Go</a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-lg-4">
                    <div className="card border-0 shadow-sm rounded-4 h-100" style={{ background: 'var(--primary)', color: 'white' }}>
                        <div className="card-body p-4 d-flex flex-column justify-content-center text-center">
                            <i className="fa-solid fa-store fs-1 mb-3 opacity-75"></i>
                            <h4 className="fw-bold mb-2">Grow Your Store</h4>
                            <p className="small opacity-75 mb-4">Add new products or list pets for adoption to increase your sales.</p>
                            <a href="/vendor/products" className="btn btn-light rounded-pill fw-bold mb-2 shadow-sm">Add Product</a>
                            <a href="/vendor/pets" className="btn btn-outline-light rounded-pill fw-bold">List a Pet</a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VendorDashboard;

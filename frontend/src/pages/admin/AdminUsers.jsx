import React, { useState, useEffect } from 'react';
import { AdminService } from '../../services/api';

const roleBadge = (role) => {
    const map = { admin: 'danger', vendor: 'primary', customer: 'secondary' };
    const color = map[role] || 'secondary';
    return <span className={`badge px-3 py-2 rounded-pill bg-${color} bg-opacity-10 text-${color} text-capitalize`}>{role}</span>;
};

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    const [deletingId, setDeletingId] = useState(null);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const data = await AdminService.getAllUsers();
            setUsers(data);
        } catch (err) {
            console.error("Failed to load users:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchUsers(); }, []);

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Delete user "${name}"? This is permanent.`)) return;
        setDeletingId(id);
        try {
            await AdminService.deleteUser(id);
            setUsers(prev => prev.filter(u => u.id !== id));
        } catch (err) {
            alert(err.message);
        } finally {
            setDeletingId(null);
        }
    };

    const filtered = users.filter(u => {
        const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
        const matchRole = roleFilter === 'all' || u.role === roleFilter;
        return matchSearch && matchRole;
    });

    return (
        <div className="animate-on-load">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="fw-bold m-0">Manage Users</h2>
                <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill px-3 py-2 fs-6">
                    {users.length} Total
                </span>
            </div>

            <div className="card border-0 shadow-sm rounded-4">
                <div className="card-header bg-white border-bottom-0 pt-4 px-4 pb-0 d-flex justify-content-between flex-wrap gap-2">
                    <div className="position-relative" style={{ minWidth: '260px' }}>
                        <i className="fa-solid fa-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
                        <input
                            type="text"
                            className="form-control rounded-pill ps-5 bg-light border-0"
                            placeholder="Search by name or email..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                    <select
                        className="form-select w-auto border-0 bg-light rounded-pill px-4"
                        value={roleFilter}
                        onChange={e => setRoleFilter(e.target.value)}
                    >
                        <option value="all">All Roles</option>
                        <option value="admin">Admins</option>
                        <option value="vendor">Vendors</option>
                        <option value="customer">Customers</option>
                    </select>
                </div>

                <div className="card-body p-4">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle">
                            <thead className="text-muted text-uppercase small" style={{ letterSpacing: '1px' }}>
                                <tr>
                                    <th>User</th>
                                    <th>Role</th>
                                    <th>Joined Date</th>
                                    <th>Status</th>
                                    <th className="text-end">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan="5" className="text-center py-5 text-muted">
                                        <i className="fa-solid fa-spinner fa-spin me-2"></i>Loading users...
                                    </td></tr>
                                ) : filtered.length === 0 ? (
                                    <tr><td colSpan="5" className="text-center py-5 text-muted">
                                        No users found.
                                    </td></tr>
                                ) : filtered.map(u => (
                                    <tr key={u.id}>
                                        <td>
                                            <div className="d-flex align-items-center gap-3">
                                                <div
                                                    className="bg-primary bg-opacity-10 text-primary rounded-circle d-flex align-items-center justify-content-center fw-bold"
                                                    style={{ width: '40px', height: '40px', fontSize: '16px', flexShrink: 0 }}
                                                >
                                                    {u.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <span className="fw-bold d-block">{u.name}</span>
                                                    <span className="small text-muted">{u.email}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td>{roleBadge(u.role)}</td>
                                        <td className="text-muted">{new Date(u.created_at).toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                                        <td>
                                            <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-3 py-2">Active</span>
                                        </td>
                                        <td className="text-end">
                                            <button
                                                onClick={() => handleDelete(u.id, u.name)}
                                                className="btn btn-sm btn-light rounded-circle"
                                                title="Delete User"
                                                disabled={deletingId === u.id}
                                            >
                                                {deletingId === u.id
                                                    ? <i className="fa-solid fa-spinner fa-spin text-danger"></i>
                                                    : <i className="fa-solid fa-ban text-danger"></i>
                                                }
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Stats footer */}
                    {!loading && (
                        <div className="d-flex gap-3 pt-3 border-top mt-2">
                            {['admin', 'vendor', 'customer'].map(role => (
                                <span key={role} className="small text-muted text-capitalize">
                                    <strong className="text-dark">{users.filter(u => u.role === role).length}</strong> {role}s
                                </span>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminUsers;

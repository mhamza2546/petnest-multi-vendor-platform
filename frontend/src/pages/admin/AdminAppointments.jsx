import React, { useState, useEffect } from 'react';
import { AppointmentService } from '../../services/api';

const AdminAppointments = () => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(null);

    useEffect(() => {
        fetchAppointments();
    }, []);

    const fetchAppointments = async () => {
        setLoading(true);
        try {
            const data = await AppointmentService.getAppointments();
            setAppointments(data);
        } catch (err) {
            console.error("Failed to fetch appointments", err);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (id, newStatus) => {
        setActionLoading(id);
        try {
            await AppointmentService.updateAppointmentStatus(id, newStatus);
            // Update local state
            setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: newStatus } : a));
            alert(`Appointment status updated to ${newStatus}`);
        } catch (err) {
            alert(err.message || "Failed to update status");
        } finally {
            setActionLoading(null);
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'pending': return 'bg-warning text-dark';
            case 'confirmed': return 'bg-success';
            case 'completed': return 'bg-info';
            case 'cancelled': return 'bg-danger';
            default: return 'bg-secondary';
        }
    };

    return (
        <div className="container-fluid py-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2 className="fw-bold"><i className="fa-solid fa-calendar-check me-2 text-primary"></i>Service Appointments</h2>
                <button className="btn btn-premium btn-sm rounded-pill px-4 shadow-sm" onClick={fetchAppointments} disabled={loading}>
                    <i className={`fa-solid fa-sync me-2 ${loading ? 'fa-spin' : ''}`}></i>
                    {loading ? 'Refreshing...' : 'Refresh List'}
                </button>
            </div>

            <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                        <thead className="bg-light text-muted small text-uppercase">
                            <tr>
                                <th className="ps-4">ID</th>
                                <th>Customer</th>
                                <th>Service</th>
                                <th>Date & Time</th>
                                <th>Status</th>
                                <th className="text-end pe-4">Update Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="6" className="text-center py-5"><div className="spinner-border text-primary"></div></td></tr>
                            ) : appointments.length === 0 ? (
                                <tr><td colSpan="6" className="text-center py-5 text-muted">No appointments found.</td></tr>
                            ) : (
                                appointments.map((appt) => (
                                    <tr key={appt.id}>
                                        <td className="ps-4 fw-bold">#{appt.id}</td>
                                        <td>
                                            <div className="fw-bold">{appt.customer_name}</div>
                                            <div className="small text-muted">{appt.customer_phone}</div>
                                            {appt.customer_email && <div className="small text-muted" style={{ fontSize: '0.7rem' }}>{appt.customer_email}</div>}
                                        </td>
                                        <td>
                                            <span className="badge rounded-pill bg-light text-dark border px-3">
                                                {appt.service_name}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="fw-bold">{new Date(appt.appointment_date).toLocaleDateString()}</div>
                                            <div className="small text-muted">{appt.appointment_time}</div>
                                        </td>
                                        <td>
                                            <span className={`badge rounded-pill ${getStatusBadge(appt.status)} px-3 py-2 text-uppercase`} style={{ fontSize: '0.7rem' }}>
                                                {appt.status}
                                            </span>
                                        </td>
                                        <td className="text-end pe-4">
                                            <div className="btn-group shadow-sm rounded-pill overflow-hidden">
                                                <button 
                                                    className={`btn btn-sm btn-outline-success border-0 ${appt.status === 'confirmed' ? 'active' : ''}`}
                                                    onClick={() => handleStatusUpdate(appt.id, 'confirmed')}
                                                    disabled={actionLoading === appt.id}
                                                    title="Confirm"
                                                >
                                                    <i className="fa-solid fa-check"></i>
                                                </button>
                                                <button 
                                                    className={`btn btn-sm btn-outline-info border-0 ${appt.status === 'completed' ? 'active' : ''}`}
                                                    onClick={() => handleStatusUpdate(appt.id, 'completed')}
                                                    disabled={actionLoading === appt.id}
                                                    title="Complete"
                                                >
                                                    <i className="fa-solid fa-check-double"></i>
                                                </button>
                                                <button 
                                                    className={`btn btn-sm btn-outline-danger border-0 ${appt.status === 'cancelled' ? 'active' : ''}`}
                                                    onClick={() => handleStatusUpdate(appt.id, 'cancelled')}
                                                    disabled={actionLoading === appt.id}
                                                    title="Cancel"
                                                >
                                                    <i className="fa-solid fa-xmark"></i>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminAppointments;

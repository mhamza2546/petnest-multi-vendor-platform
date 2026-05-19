import React, { useState, useEffect, useContext } from 'react';
import { AppointmentService } from '../services/api';
import { AppContext } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';

const MyAppointments = () => {
    const { user } = useContext(AppContext);
    const navigate = useNavigate();
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedAppointment, setSelectedAppointment] = useState(null);

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
        fetchData();
    }, [user, navigate]);

    const fetchData = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await AppointmentService.getMyAppointments();
            setAppointments(data);
        } catch (err) {
            console.error("Failed to fetch my appointments", err);
            setError(err.message || "Could not load appointments. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending': return 'text-warning';
            case 'confirmed': return 'text-success';
            case 'completed': return 'text-info';
            case 'cancelled': return 'text-danger';
            default: return 'text-secondary';
        }
    };

    return (
        <div className="container py-5" style={{ minHeight: '80vh' }}>
            <div className="row justify-content-center">
                <div className="col-lg-10">
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <div className="d-flex align-items-center">
                            <div className="bg-primary text-white rounded-circle p-3 me-3 shadow-sm">
                                <i className="fa-solid fa-calendar-check fs-4"></i>
                            </div>
                            <div>
                                <h2 className="fw-bold m-0">My Service Bookings</h2>
                                <p className="text-muted m-0">Track the status of your pet grooming and veterinary appointments</p>
                            </div>
                        </div>
                        <button className="btn btn-outline-primary btn-sm rounded-pill px-3 shadow-sm" onClick={fetchData} disabled={loading}>
                            <i className={`fa-solid fa-sync me-2 ${loading ? 'fa-spin' : ''}`}></i>
                            {loading ? 'Updating...' : 'Refresh'}
                        </button>
                    </div>

                    {error && (
                        <div className="alert alert-danger border-0 shadow-sm rounded-4 mb-4 d-flex align-items-center">
                            <i className="fa-solid fa-circle-exclamation me-3 fs-4"></i>
                            <div>
                                <strong>Fetch Error:</strong> {error}
                            </div>
                        </div>
                    )}

                    <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                        <div className="table-responsive">
                            <table className="table table-hover align-middle mb-0">
                                <thead className="bg-light">
                                    <tr className="text-muted small text-uppercase fw-bold">
                                        <th className="ps-4 py-3">Service</th>
                                        <th className="py-3">Date & Time</th>
                                        <th className="py-3 text-center">Status</th>
                                        <th className="pe-4 py-3 text-end">Details</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr><td colSpan="4" className="text-center py-5"><div className="spinner-border text-primary"></div></td></tr>
                                    ) : appointments.length === 0 ? (
                                        <tr>
                                            <td colSpan="4" className="text-center py-5">
                                                <div className="opacity-50 mb-3"><i className="fa-regular fa-calendar-xmark fs-1"></i></div>
                                                <h5 className="text-muted">No appointments found</h5>
                                                <p className="small text-muted">You haven't booked any pet services yet.</p>
                                                <a href="/" className="btn btn-primary rounded-pill px-4 mt-2">Book Now</a>
                                            </td>
                                        </tr>
                                    ) : (
                                        appointments.map((appt) => (
                                            <tr key={appt.id}>
                                                <td className="ps-4">
                                                    <div className="fw-bold text-dark">{appt.service_name}</div>
                                                    <div className="small text-muted">Booking #{appt.id}</div>
                                                </td>
                                                <td>
                                                    <div className="fw-bold">{new Date(appt.appointment_date).toLocaleDateString()}</div>
                                                    <div className="small text-muted">{appt.appointment_time}</div>
                                                </td>
                                                <td className="text-center">
                                                    <div className={`fw-bold text-uppercase small ${getStatusColor(appt.status)}`}>
                                                        <i className={`fa-solid fa-circle-dot me-2`} style={{ fontSize: '0.6rem' }}></i>
                                                        {appt.status}
                                                    </div>
                                                </td>
                                                <td className="pe-4 text-end">
                                                    <button 
                                                        className="btn btn-sm btn-outline-primary rounded-pill px-3 shadow-none fw-bold"
                                                        onClick={() => setSelectedAppointment(appt)}
                                                    >
                                                        View Details
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- APPOINTMENT DETAIL MODAL --- */}
            {selectedAppointment && (
                <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.6)', zIndex: 1050 }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
                            <div className="modal-header bg-primary text-white py-3 border-0">
                                <h5 className="modal-title fw-bold"><i className="fa-solid fa-info-circle me-2"></i>Booking Details</h5>
                                <button type="button" className="btn-close btn-close-white" onClick={() => setSelectedAppointment(null)}></button>
                            </div>
                            <div className="modal-body p-4">
                                <div className="text-center mb-4">
                                    <div className="badge rounded-pill bg-light text-dark border px-3 py-2 mb-2" style={{ fontSize: '0.9rem' }}>
                                        {selectedAppointment.service_name}
                                    </div>
                                    <h4 className="fw-bold mb-0 text-dark">Status: <span className={getStatusColor(selectedAppointment.status)}>{selectedAppointment.status.toUpperCase()}</span></h4>
                                </div>

                                <div className="row g-3">
                                    <div className="col-6">
                                        <label className="text-muted small fw-bold text-uppercase mb-1">Date</label>
                                        <div className="fw-bold">{new Date(selectedAppointment.appointment_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
                                    </div>
                                    <div className="col-6">
                                        <label className="text-muted small fw-bold text-uppercase mb-1">Time Slot</label>
                                        <div className="fw-bold">{selectedAppointment.appointment_time}</div>
                                    </div>
                                    <div className="col-12 border-top pt-3 mt-3">
                                        <label className="text-muted small fw-bold text-uppercase mb-1">Customer Info</label>
                                        <div className="d-flex align-items-center mb-2">
                                            <i className="fa-solid fa-user text-primary me-3"></i>
                                            <div>{selectedAppointment.customer_name}</div>
                                        </div>
                                        <div className="d-flex align-items-center mb-2">
                                            <i className="fa-solid fa-phone text-primary me-3"></i>
                                            <div>{selectedAppointment.customer_phone}</div>
                                        </div>
                                        {selectedAppointment.customer_email && (
                                            <div className="d-flex align-items-center">
                                                <i className="fa-solid fa-envelope text-primary me-3"></i>
                                                <div>{selectedAppointment.customer_email}</div>
                                            </div>
                                        )}
                                    </div>
                                    <div className="col-12 border-top pt-3 mt-3">
                                        <label className="text-muted small fw-bold text-uppercase mb-1">Notes / Instructions</label>
                                        <div className="p-3 bg-light rounded-3 small">
                                            {selectedAppointment.notes || "No special instructions provided."}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer border-0 p-3 bg-light">
                                <button type="button" className="btn btn-secondary rounded-pill px-4" onClick={() => setSelectedAppointment(null)}>Close</button>
                                {selectedAppointment.status === 'confirmed' && (
                                    <button className="btn btn-primary rounded-pill px-4 shadow-sm" onClick={() => window.print()}>
                                        <i className="fa-solid fa-print me-2"></i>Print Receipt
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyAppointments;

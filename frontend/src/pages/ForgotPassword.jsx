import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthService } from '../services/api';

const ForgotPassword = () => {
    const [step, setStep] = useState(1); // 1: Email, 2: OTP & New Password
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();

    const handleSendOTP = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await AuthService.forgotPassword(email);

            setSuccess('OTP sent successfully to your email. Check your inbox!');
            setStep(2);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await AuthService.resetPassword(email, otp, newPassword);

            alert('Password reset successful! You can now log in.');
            navigate('/login');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ background: '#f5f6fa', minHeight: '100vh', display: 'flex', alignItems: 'center' }}>
            <div className="container">
                <div className="row justify-content-center">
                    <div className="col-md-6 col-lg-5 animate-on-load">
                        <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5">
                            <div className="text-center mb-4">
                                <div className="bg-primary bg-opacity-10 rounded-circle d-flex justify-content-center align-items-center mx-auto mb-3" style={{ width: '60px', height: '60px' }}>
                                    <i className="fa-solid fa-lock fs-3 text-primary"></i>
                                </div>
                                <h3 className="fw-bold">Reset Password</h3>
                                <p className="text-muted small">Enter your details below to reset access to your account.</p>
                            </div>

                            {error && <div className="alert alert-danger py-2 small"><i className="fa-solid fa-triangle-exclamation me-2"></i>{error}</div>}
                            {success && step === 2 && <div className="alert alert-success py-2 small"><i className="fa-solid fa-check-circle me-2"></i>{success}</div>}

                            {step === 1 ? (
                                <form onSubmit={handleSendOTP}>
                                    <div className="mb-4">
                                        <label className="form-label small fw-bold text-muted">Email Address</label>
                                        <div className="input-group">
                                            <span className="input-group-text bg-light border-end-0 rounded-start-pill px-3"><i className="fa-regular fa-envelope text-muted"></i></span>
                                            <input type="email" className="form-control border-start-0 rounded-end-pill bg-light" placeholder="john@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
                                        </div>
                                    </div>
                                    <button type="submit" className="btn btn-premium rounded-pill w-100 fw-bold py-2 shadow-sm mb-3" disabled={loading}>
                                        {loading ? <span className="spinner-border spinner-border-sm me-2"></span> : <i className="fa-solid fa-paper-plane me-2"></i>}
                                        {loading ? 'Sending OTP...' : 'Send Recovery OTP'}
                                    </button>
                                    <div className="text-center mt-3">
                                        <Link to="/login" className="text-decoration-none small fw-bold text-muted"><i className="fa-solid fa-arrow-left me-1"></i> Back to Login</Link>
                                    </div>
                                </form>
                            ) : (
                                <form onSubmit={handleResetPassword}>
                                    <div className="mb-3">
                                        <label className="form-label small fw-bold text-muted">Verification Code (OTP)</label>
                                        <div className="input-group">
                                            <span className="input-group-text bg-light border-end-0 rounded-start-pill px-3"><i className="fa-solid fa-hashtag text-muted"></i></span>
                                            <input type="text" className="form-control border-start-0 rounded-end-pill bg-light fw-bold" placeholder="123456" maxLength="6" value={otp} onChange={e => setOtp(e.target.value)} required />
                                        </div>
                                    </div>
                                    <div className="mb-4">
                                        <label className="form-label small fw-bold text-muted">New Password</label>
                                        <div className="input-group">
                                            <span className="input-group-text bg-light border-end-0 rounded-start-pill px-3"><i className="fa-solid fa-key text-muted"></i></span>
                                            <input type="password" className="form-control border-start-0 rounded-end-pill bg-light" placeholder="••••••••" value={newPassword} onChange={e => setNewPassword(e.target.value)} required />
                                        </div>
                                    </div>
                                    <button type="submit" className="btn btn-primary rounded-pill w-100 fw-bold py-2 shadow-sm mb-3" disabled={loading}>
                                        {loading ? <span className="spinner-border spinner-border-sm me-2"></span> : <i className="fa-solid fa-check me-2"></i>}
                                        {loading ? 'Verifying...' : 'Reset Password'}
                                    </button>
                                    <div className="text-center mt-3">
                                        <button type="button" onClick={() => setStep(1)} className="btn btn-link text-decoration-none small fw-bold text-muted p-0"><i className="fa-solid fa-arrow-left me-1"></i> Change Email</button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;

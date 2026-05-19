import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthService } from '../services/api';

const Signup = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'customer', storeName: '' });
    const [error, setError]     = useState('');
    const [loading, setLoading] = useState(false);
    const [needsVerification, setNeedsVerification] = useState(false);
    const [otp, setOtp] = useState('');
    const [verifying, setVerifying] = useState(false);
    const [success, setSuccess] = useState(null); // { message, isVendor }

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const result = await AuthService.register(formData);
            if (result.otpBypassed) {
                if (formData.role === 'vendor') {
                    setSuccess({ message: 'Registration successful!', isVendor: true });
                } else {
                    alert('Registration successful! You can now login.');
                    navigate('/login');
                }
            } else {
                setNeedsVerification(true);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleVerify = async (e) => {
        e.preventDefault();
        setError('');
        setVerifying(true);
        try {
            await AuthService.verifyOTP(formData.email, otp);
            if (formData.role === 'vendor') {
                setSuccess({ message: 'Email verified!', isVendor: true });
            } else {
                alert('Email verified successfully! You can now login.');
                navigate('/login');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setVerifying(false);
        }
    };

    // OTP Verification Screen
    if (needsVerification && !success) {
        return (
            <div className="d-flex align-items-center justify-content-center py-5" style={{ minHeight: '100vh', background: 'var(--bg-gradient)' }}>
                <div className="glass-effect p-5 rounded-4 shadow-lg text-center" style={{ maxWidth: '450px', width: '100%', background: '#fff' }}>
                    <div className="mb-4">
                        <div className="bg-primary bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3" style={{ width: '80px', height: '80px' }}>
                            <i className="fa-solid fa-envelope-circle-check fa-2x text-primary"></i>
                        </div>
                        <h4 className="fw-bold">Verify Your Email</h4>
                        <p className="text-muted small">We've sent a 6-digit code to <br/><strong className="text-dark">{formData.email}</strong></p>
                    </div>

                    {error && <div className="alert alert-danger py-2 small fw-bold border-0 bg-danger bg-opacity-10 text-danger">{error}</div>}

                    <form onSubmit={handleVerify}>
                        <div className="mb-4">
                            <input 
                                type="text" 
                                className="form-control form-control-lg text-center fw-bold rounded-4 border-0 shadow-sm" 
                                style={{ background: '#f5f6fa', letterSpacing: '10px', fontSize: '24px' }} 
                                placeholder="000000"
                                maxLength="6"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                required
                            />
                        </div>
                        <button type="submit" className="btn btn-premium w-100 rounded-pill py-2 shadow-sm fw-bold" disabled={verifying}>
                            {verifying ? 'Verifying...' : 'Verify OTP'}
                        </button>
                        <p className="mt-4 small text-muted">Didn't receive code? <button type="button" className="btn btn-link p-0 small text-decoration-none fw-bold" style={{ color: 'var(--primary)' }} onClick={handleSubmit}>Resend Code</button></p>
                    </form>
                </div>
            </div>
        );
    }

    // Success screen for vendor pending approval
    if (success?.isVendor) {
        return (
            <div className="d-flex align-items-center justify-content-center py-5" style={{ minHeight: '100vh', background: 'var(--bg-gradient)' }}>
                <div className="glass-effect p-5 rounded-4 shadow-lg animate-on-load text-center" style={{ maxWidth: '450px', width: '100%', background: '#fff' }}>
                    <div className="mb-4">
                        <div className="bg-warning bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3" style={{ width: '80px', height: '80px' }}>
                            <i className="fa-solid fa-clock fa-2x text-warning"></i>
                        </div>
                        <h4 className="fw-bold">Application Submitted!</h4>
                        <p className="text-muted">Your vendor account has been created and is <strong className="text-warning">pending admin approval</strong>.</p>
                    </div>
                    <div className="alert border-0 rounded-3 text-start" style={{ background: '#fff3cd' }}>
                        <div className="fw-bold mb-1"><i className="fa-solid fa-circle-info me-2 text-warning"></i>What happens next?</div>
                        <ul className="small text-muted mb-0 ps-3">
                            <li>Admin will review your store details</li>
                            <li>You'll be notified once approved</li>
                            <li>After approval, you can login to your vendor dashboard</li>
                        </ul>
                    </div>
                    <button
                        className="btn btn-premium w-100 rounded-pill py-2 mt-3 fw-bold"
                        onClick={() => navigate('/login')}
                    >
                        <i className="fa-solid fa-arrow-right me-2"></i>Go to Login
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="d-flex align-items-center justify-content-center py-5" style={{ minHeight: '100vh', background: 'var(--bg-gradient)' }}>
            <div className="glass-effect p-5 rounded-4 shadow-lg animate-on-load pt-4" style={{ maxWidth: '450px', width: '100%', background: '#fff' }}>
                <div className="text-center mb-4">
                    {/* Consistent Logo Appears Here */}
                    <img
                        src="/src/assets/logo.png"
                        alt="PetNest Logo"
                        style={{ width: '100px', height: '100px', objectFit: 'contain' }}
                        className="mx-auto mb-3 rounded-circle shadow-sm"
                    />
                    <h3 className="fw-bold" style={{ color: 'var(--text-dark)' }}>Create Account</h3>
                    <p className="text-muted">Join the PetNest multi-vendor marketplace!</p>
                </div>

                {error && <div className="alert alert-danger py-2 small fw-bold text-center border-0 bg-danger bg-opacity-10 text-danger">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="row g-2 mb-3">
                        <div className="col-8">
                            <label className="form-label fw-semibold text-muted small">Full Name</label>
                            <input type="text" name="name" className="form-control rounded-pill px-3 py-2 border-0 shadow-sm" style={{ background: '#f5f6fa' }} placeholder="John Doe" onChange={handleChange} required />
                        </div>
                        <div className="col-4">
                            <label className="form-label fw-semibold text-muted small">Join As</label>
                            <select name="role" className="form-select rounded-pill px-3 py-2 border-0 shadow-sm" style={{ background: '#f5f6fa' }} onChange={handleChange}>
                                <option value="customer">Customer</option>
                                <option value="vendor">Vendor</option>
                            </select>
                        </div>
                    </div>

                    {formData.role === 'vendor' && (
                        <div className="mb-3 animate-on-load">
                            <label className="form-label fw-semibold text-muted small">Shop / Store Name</label>
                            <input type="text" name="storeName" className="form-control rounded-pill px-3 py-2 border-0 shadow-sm" style={{ background: '#f5f6fa', borderLeft: '4px solid var(--primary)' }} placeholder="E.g. Pawsome Treats" onChange={handleChange} required />
                            <div className="mt-2 p-2 rounded-3 small d-flex gap-2" style={{ background: '#fff3cd' }}>
                                <i className="fa-solid fa-clock text-warning mt-1"></i>
                                <span className="text-muted">Vendor accounts require <strong>admin approval</strong> before you can login.</span>
                            </div>
                        </div>
                    )}

                    <div className="mb-3">
                        <label className="form-label fw-semibold text-muted small">Email Address</label>
                        <input type="email" name="email" className="form-control rounded-pill px-3 py-2 border-0 shadow-sm" style={{ background: '#f5f6fa' }} placeholder="you@example.com" onChange={handleChange} required />
                    </div>
                    <div className="mb-4">
                        <label className="form-label fw-semibold text-muted small">Password</label>
                        <input type="password" name="password" className="form-control rounded-pill px-3 py-2 border-0 shadow-sm" style={{ background: '#f5f6fa' }} placeholder="••••••••" onChange={handleChange} required />
                    </div>

                    <button type="submit" className="btn btn-premium w-100 rounded-pill py-2 shadow-sm mb-3 text-white fw-bold hover-float" disabled={loading}>
                        {loading ? 'Creating account...' : <><i className="fa-solid fa-user-check ms-2"></i> Sign Up</>}
                    </button>

                    <div className="text-center mt-3 border-top pt-3">
                        <small className="text-muted">Already have an account? <a href="/login" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 'bold' }}>Log In Here</a></small>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Signup;

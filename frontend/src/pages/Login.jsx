import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthService } from '../services/api';
import { AppContext } from '../context/AppContext';

const Login = () => {
    const { loginUser } = useContext(AppContext);
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ email: '', password: '', role: 'customer' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const [needsVerification, setNeedsVerification] = useState(false);
    const [otp, setOtp] = useState('');
    const [verifying, setVerifying] = useState(false);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const data = await AuthService.login(formData.email, formData.password);

            // Check if selected role visually matches db role
            if (data.user.role !== formData.role && data.user.role !== 'admin') {
                throw new Error(`Your account is registered as a ${data.user.role}, please login accordingly.`);
            }

            loginUser(data.token, data.user);

            // Route based on role
            if (data.user.role === 'admin') navigate('/admin');
            else if (data.user.role === 'vendor') navigate('/vendor');
            else navigate('/');
        } catch (err) {
            if (err.message.includes('verify your email')) {
                setNeedsVerification(true);
            }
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
            alert('Email verified! Please login now.');
            setNeedsVerification(false);
            setError('');
        } catch (err) {
            setError(err.message);
        } finally {
            setVerifying(false);
        }
    };

    if (needsVerification) {
        return (
            <div className="d-flex align-items-center justify-content-center py-5" style={{ minHeight: '100vh', background: 'var(--bg-gradient)' }}>
                <div className="glass-effect p-5 rounded-4 shadow-lg text-center" style={{ maxWidth: '450px', width: '100%', background: '#fff' }}>
                    <div className="mb-4">
                        <div className="bg-primary bg-opacity-10 rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3" style={{ width: '80px', height: '80px' }}>
                            <i className="fa-solid fa-envelope-circle-check fa-2x text-primary"></i>
                        </div>
                        <h4 className="fw-bold">Account Not Verified</h4>
                        <p className="text-muted small">Please enter the 6-digit code sent to <br/><strong className="text-dark">{formData.email}</strong></p>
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
                            {verifying ? 'Verifying...' : 'Verify & Continue'}
                        </button>
                        <button type="button" className="btn btn-link mt-3 text-decoration-none text-muted small" onClick={() => setNeedsVerification(false)}>Back to Login</button>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className="d-flex align-items-center justify-content-center py-5" style={{ minHeight: '100vh', background: 'var(--bg-gradient)' }}>
            <div className="glass-effect p-5 rounded-4 shadow-lg animate-on-load pt-4" style={{ maxWidth: '400px', width: '100%', background: '#fff' }}>
                <div className="text-center mb-4">
                    {/* Consistent Logo Appears Here */}
                    <img
                        src="/src/assets/logo.png"
                        alt="PetNest Logo"
                        style={{ width: '100px', height: '100px', objectFit: 'contain' }}
                        className="mx-auto mb-3 rounded-circle shadow-sm"
                    />
                    <h3 className="fw-bold" style={{ color: 'var(--text-dark)' }}>Login</h3>
                    <p className="text-muted">Welcome back to the marketplace</p>
                </div>

                {error && <div className="alert alert-danger py-2 small fw-bold text-center border-0 bg-danger bg-opacity-10 text-danger">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label className="form-label fw-semibold text-muted small">Login As</label>
                        <select name="role" className="form-select rounded-pill px-3 py-2 border-0 shadow-sm" style={{ background: '#f5f6fa' }} onChange={handleChange}>
                            <option value="customer">Customer</option>
                            <option value="vendor">Vendor</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>

                    <div className="mb-3">
                        <label className="form-label fw-semibold text-muted small">Email Address</label>
                        <input type="email" name="email" className="form-control rounded-pill px-3 py-2 border-0 shadow-sm" style={{ background: '#f5f6fa' }} placeholder="you@example.com" onChange={handleChange} required />
                    </div>
                    <div className="mb-4">
                        <div className="d-flex justify-content-between">
                            <label className="form-label small fw-bold text-muted">Password</label>
                            <Link to="/forgot-password" className="small text-decoration-none fw-bold" style={{ color: 'var(--primary)' }}>Forgot Password?</Link>
                        </div>
                        <input type="password" name="password" className="form-control rounded-pill px-3 py-2 border-0 shadow-sm" style={{ background: '#f5f6fa' }} placeholder="••••••••" onChange={handleChange} required />
                    </div>

                    <button type="submit" className="btn btn-premium w-100 rounded-pill py-2 shadow-sm mb-3 text-white fw-bold hover-float" disabled={loading}>
                        {loading ? 'Logging in...' : <><i className="fa-solid fa-arrow-right-to-bracket ms-1"></i> Login</>}
                    </button>

                    <div className="text-center mt-3 border-top pt-3">
                        <small className="text-muted">Don't have an account? <a href="/signup" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 'bold' }}>Create Account</a></small>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Login;

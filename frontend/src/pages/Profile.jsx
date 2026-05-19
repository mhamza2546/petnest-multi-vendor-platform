import React, { useState, useEffect, useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { AuthService } from '../services/api';

const Profile = () => {
    const { user, setUser } = useContext(AppContext);
    const [profileData, setProfileData] = useState({
        name: '',
        email: '',
        phone: '',
        address: '',
        profile_pic: ''
    });
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    // Security States
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
    const [securityLoading, setSecurityLoading] = useState(false);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const data = await AuthService.getMe();
                setProfileData({
                    name: data.name || '',
                    email: data.email || '',
                    phone: data.phone || '',
                    address: data.address || '',
                    profile_pic: data.profile_pic || ''
                });
            } catch (err) {
                console.error("Failed to fetch profile", err);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleChange = (e) => {
        setProfileData({ ...profileData, [e.target.name]: e.target.value });
    };

    const handlePasswordChange = (e) => {
        setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setUpdating(true);
        setMessage({ type: '', text: '' });
        try {
            await AuthService.updateProfile(profileData);
            setMessage({ type: 'success', text: 'Profile updated successfully!' });
            // Update local context user name if it changed
            setUser({ ...user, name: profileData.name });
        } catch (err) {
            setMessage({ type: 'danger', text: err.message || 'Failed to update profile' });
        } finally {
            setUpdating(false);
        }
    };

    const onPasswordSubmit = async (e) => {
        e.preventDefault();
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            alert("New passwords do not match!");
            return;
        }
        setSecurityLoading(true);
        try {
            await AuthService.changePassword({
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            });
            alert("Password changed successfully!");
            setShowPasswordModal(false);
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (err) {
            alert(err.message);
        } finally {
            setSecurityLoading(false);
        }
    };

    const onDeleteAccount = async () => {
        if (!window.confirm("Are you absolutely sure? This action cannot be undone and all your data will be permanently deleted.")) return;
        
        setSecurityLoading(true);
        try {
            await AuthService.deleteAccount();
            alert("Account deleted successfully.");
            localStorage.removeItem('token');
            window.location.href = '/login';
        } catch (err) {
            alert(err.message);
        } finally {
            setSecurityLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="container py-5 text-center">
                <div className="spinner-border text-primary" role="status"></div>
                <p className="mt-3">Loading profile...</p>
            </div>
        );
    }

    return (
        <div className="profile-page py-5" style={{ background: '#f0f2f5', minHeight: '80vh' }}>
            <div className="container">
                <div className="row justify-content-center">
                    <div className="col-lg-8">
                        <div className="card border-0 shadow-lg rounded-4 overflow-hidden">
                            <div className="card-header bg-primary py-5 text-center text-white position-relative">
                                <div className="position-relative d-inline-block">
                                    <img 
                                        src={profileData.profile_pic || `https://ui-avatars.com/api/?name=${profileData.name}&background=random&size=128`} 
                                        alt="Profile" 
                                        className="rounded-circle border border-4 border-white shadow-sm"
                                        style={{ width: '120px', height: '120px', objectFit: 'cover' }}
                                    />
                                    <label className="position-absolute bottom-0 end-0 bg-white text-primary rounded-circle p-2 shadow-sm cursor-pointer" style={{ cursor: 'pointer' }}>
                                        <i className="fa-solid fa-camera"></i>
                                        <input type="file" className="d-none" />
                                    </label>
                                </div>
                                <h3 className="mt-3 fw-bold mb-0">{profileData.name}</h3>
                                <p className="opacity-75">{user.role.toUpperCase()}</p>
                            </div>
                            <div className="card-body p-4 p-md-5">
                                {message.text && (
                                    <div className={`alert alert-${message.type} alert-dismissible fade show`} role="alert">
                                        {message.text}
                                        <button type="button" className="btn-close" onClick={() => setMessage({type:'', text:''})}></button>
                                    </div>
                                )}

                                <form onSubmit={handleSubmit}>
                                    <div className="row g-4">
                                        <div className="col-md-6">
                                            <label className="form-label small fw-bold text-muted">Full Name</label>
                                            <div className="input-group">
                                                <span className="input-group-text bg-light border-0"><i className="fa-solid fa-user text-muted"></i></span>
                                                <input 
                                                    type="text" 
                                                    className="form-control bg-light border-0 py-2" 
                                                    name="name"
                                                    value={profileData.name}
                                                    onChange={handleChange}
                                                    required
                                                />
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label small fw-bold text-muted">Email Address</label>
                                            <div className="input-group">
                                                <span className="input-group-text bg-light border-0"><i className="fa-solid fa-envelope text-muted"></i></span>
                                                <input 
                                                    type="email" 
                                                    className="form-control bg-light border-0 py-2" 
                                                    value={profileData.email}
                                                    disabled 
                                                    title="Email cannot be changed"
                                                />
                                            </div>
                                            <small className="text-muted" style={{ fontSize: '0.7rem' }}>Email is used for login and cannot be changed.</small>
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label small fw-bold text-muted">Phone Number</label>
                                            <div className="input-group">
                                                <span className="input-group-text bg-light border-0"><i className="fa-solid fa-phone text-muted"></i></span>
                                                <input 
                                                    type="tel" 
                                                    className="form-control bg-light border-0 py-2" 
                                                    name="phone"
                                                    value={profileData.phone}
                                                    onChange={handleChange}
                                                    placeholder="Enter your phone number"
                                                />
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label small fw-bold text-muted">Profile Image URL</label>
                                            <div className="input-group">
                                                <span className="input-group-text bg-light border-0"><i className="fa-solid fa-link text-muted"></i></span>
                                                <input 
                                                    type="text" 
                                                    className="form-control bg-light border-0 py-2" 
                                                    name="profile_pic"
                                                    value={profileData.profile_pic}
                                                    onChange={handleChange}
                                                    placeholder="Paste image URL here"
                                                />
                                            </div>
                                        </div>
                                        <div className="col-12">
                                            <label className="form-label small fw-bold text-muted">Delivery Address</label>
                                            <div className="input-group">
                                                <span className="input-group-text bg-light border-0"><i className="fa-solid fa-location-dot text-muted"></i></span>
                                                <textarea 
                                                    className="form-control bg-light border-0 py-2" 
                                                    name="address"
                                                    rows="3"
                                                    value={profileData.address}
                                                    onChange={handleChange}
                                                    placeholder="Enter your full address"
                                                ></textarea>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-5 text-center">
                                        <button type="submit" className="btn btn-primary px-5 py-3 rounded-pill fw-bold shadow-sm" disabled={updating}>
                                            {updating ? <span className="spinner-border spinner-border-sm me-2"></span> : <i className="fa-solid fa-save me-2"></i>}
                                            Save Changes
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>

                        <div className="card border-0 shadow-sm rounded-4 mt-4 p-4 text-center">
                            <h5 className="fw-bold mb-3">Security</h5>
                            <p className="text-muted small mb-4">Want to change your password or delete your account?</p>
                            <div className="d-flex justify-content-center gap-3">
                                <button className="btn btn-outline-dark btn-sm rounded-pill px-4" onClick={() => setShowPasswordModal(true)}>Change Password</button>
                                <button className="btn btn-outline-danger btn-sm rounded-pill px-4" onClick={onDeleteAccount}>Delete Account</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Change Password Modal */}
            {showPasswordModal && (
                <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 rounded-4 shadow">
                            <div className="modal-header border-0 pb-0">
                                <h5 className="fw-bold">Change Password</h5>
                                <button type="button" className="btn-close shadow-none" onClick={() => setShowPasswordModal(false)}></button>
                            </div>
                            <form onSubmit={onPasswordSubmit}>
                                <div className="modal-body p-4">
                                    <div className="mb-3">
                                        <label className="form-label small fw-bold text-muted">Current Password</label>
                                        <input 
                                            type="password" 
                                            className="form-control bg-light border-0" 
                                            name="currentPassword"
                                            value={passwordData.currentPassword}
                                            onChange={handlePasswordChange}
                                            required 
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label small fw-bold text-muted">New Password</label>
                                        <input 
                                            type="password" 
                                            className="form-control bg-light border-0" 
                                            name="newPassword"
                                            value={passwordData.newPassword}
                                            onChange={handlePasswordChange}
                                            required 
                                        />
                                    </div>
                                    <div className="mb-0">
                                        <label className="form-label small fw-bold text-muted">Confirm New Password</label>
                                        <input 
                                            type="password" 
                                            className="form-control bg-light border-0" 
                                            name="confirmPassword"
                                            value={passwordData.confirmPassword}
                                            onChange={handlePasswordChange}
                                            required 
                                        />
                                    </div>
                                </div>
                                <div className="modal-footer border-0 pt-0">
                                    <button type="button" className="btn btn-light rounded-pill px-4" onClick={() => setShowPasswordModal(false)}>Cancel</button>
                                    <button type="submit" className="btn btn-primary rounded-pill px-4 fw-bold" disabled={securityLoading}>
                                        {securityLoading ? 'Saving...' : 'Update Password'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Profile;

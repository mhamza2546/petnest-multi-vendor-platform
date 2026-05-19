import React from 'react';

const Contact = () => {
    return (
        <div style={{ background: '#f5f6fa', minHeight: '100vh', paddingTop: '40px' }}>
            <div className="container mb-5">
                <div className="text-center mb-5 animate-on-load">
                    <h1 className="display-4 fw-bold" style={{ color: 'var(--text-dark)' }}>Contact Us</h1>
                    <p className="lead text-muted">We'd love to hear from you. Get in touch with the PetNest team!</p>
                </div>

                <div className="row g-5">
                    <div className="col-lg-5 animate-on-load" style={{ animationDelay: '0.1s' }}>
                        <div className="bg-white p-5 rounded-4 shadow-sm h-100">
                            <h3 className="fw-bold mb-4">Contact Information</h3>
                            <p className="text-muted mb-5">Fill out the form or contact us directly using the information below.</p>

                            <div className="d-flex align-items-center mb-4">
                                <div className="bg-light rounded-circle d-flex justify-content-center align-items-center me-4" style={{ width: '50px', height: '50px' }}>
                                    <i className="fa-solid fa-location-dot fs-5" style={{ color: 'var(--primary)' }}></i>
                                </div>
                                <div>
                                    <h6 className="fw-bold mb-1">Our Location</h6>
                                    <p className="text-muted mb-0">123 Pet Street, Animal City, PC 54321</p>
                                </div>
                            </div>

                            <div className="d-flex align-items-center mb-4">
                                <div className="bg-light rounded-circle d-flex justify-content-center align-items-center me-4" style={{ width: '50px', height: '50px' }}>
                                    <i className="fa-solid fa-phone fs-5" style={{ color: 'var(--primary)' }}></i>
                                </div>
                                <div>
                                    <h6 className="fw-bold mb-1">Phone Number</h6>
                                    <p className="text-muted mb-0">+1 (555) 123-4567</p>
                                </div>
                            </div>

                            <div className="d-flex align-items-center">
                                <div className="bg-light rounded-circle d-flex justify-content-center align-items-center me-4" style={{ width: '50px', height: '50px' }}>
                                    <i className="fa-solid fa-envelope fs-5" style={{ color: 'var(--primary)' }}></i>
                                </div>
                                <div>
                                    <h6 className="fw-bold mb-1">Email Address</h6>
                                    <p className="text-muted mb-0">support@petnest.com</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="col-lg-7 animate-on-load" style={{ animationDelay: '0.2s' }}>
                        <div className="bg-white p-5 rounded-4 shadow-sm h-100">
                            <h3 className="fw-bold mb-4">Send us a Message</h3>
                            <form>
                                <div className="row g-3">
                                    <div className="col-md-6">
                                        <label className="form-label fw-bold small">Full Name</label>
                                        <input type="text" className="form-control rounded-pill px-4 py-2" placeholder="John Doe" required />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label fw-bold small">Email Address</label>
                                        <input type="email" className="form-control rounded-pill px-4 py-2" placeholder="john@example.com" required />
                                    </div>
                                    <div className="col-12 mt-4">
                                        <label className="form-label fw-bold small">Subject</label>
                                        <input type="text" className="form-control rounded-pill px-4 py-2" placeholder="How can we help?" required />
                                    </div>
                                    <div className="col-12 mt-4">
                                        <label className="form-label fw-bold small">Message</label>
                                        <textarea className="form-control rounded-4 px-4 py-3" rows="5" placeholder="Write your message here..." required></textarea>
                                    </div>
                                    <div className="col-12 mt-4">
                                        <button type="submit" className="btn btn-premium rounded-pill px-5 py-2 w-100 fw-bold">Send Message</button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Contact;

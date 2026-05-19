import logo from '../assets/logo.png';

const Footer = () => {
    return (
        <footer className="pt-5 pb-4 mt-auto" style={{ background: '#1A1A1A', color: '#f1f1f1' }}>
            <div className="container">
                <div className="row gy-4 mb-5">
                    {/* Brand & About */}
                    <div className="col-lg-4 col-md-6 pe-5">
                        <div className="d-flex align-items-center mb-4">
                            <img src={logo} alt="PetNest Logo" style={{ width: '70px', height: '70px', objectFit: 'contain' }} className="me-2" />
                            <span className="fw-bold fs-4 text-white">PetNest</span>
                        </div>
                        <p className="text-white-50 mb-4" style={{ fontSize: '0.95rem', lineHeight: '1.6' }}>
                            Your premium destination for adopting lovely pets and shopping for highest-quality pet supplies. We bring happiness to your family.
                        </p>
                        <div className="d-flex gap-3">
                            <a href="https://www.facebook.com" target="_blank" rel="noopener noreferrer" className="social-icon-btn facebook-btn" title="Facebook">
                                <i className="fa-brands fa-facebook-f"></i>
                            </a>
                            <a href="https://www.twitter.com" target="_blank" rel="noopener noreferrer" className="social-icon-btn twitter-btn" title="Twitter">
                                <i className="fa-brands fa-twitter"></i>
                            </a>
                            <a href="https://www.instagram.com" target="_blank" rel="noopener noreferrer" className="social-icon-btn instagram-btn" title="Instagram">
                                <i className="fa-brands fa-instagram"></i>
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className="col-lg-2 col-md-6">
                        <h5 className="text-white fw-bold mb-4">Quick Links</h5>
                        <ul className="list-unstyled">
                            <li className="mb-2"><a href="/" className="text-white-50 text-decoration-none hover-white">Home</a></li>
                            <li className="mb-2"><a href="/shop" className="text-white-50 text-decoration-none hover-white">Shop Supplies</a></li>
                            <li className="mb-2"><a href="/adopt" className="text-white-50 text-decoration-none hover-white">Adopt A Pet</a></li>
                            <li className="mb-2"><a href="/contact" className="text-white-50 text-decoration-none hover-white">Contact Us</a></li>
                        </ul>
                    </div>

                    {/* Services */}
                    <div className="col-lg-2 col-md-6">
                        <h5 className="text-white fw-bold mb-4">Services</h5>
                        <ul className="list-unstyled">
                            <li className="mb-2"><a href="#" className="text-white-50 text-decoration-none hover-white">Pet Grooming</a></li>
                            <li className="mb-2"><a href="#" className="text-white-50 text-decoration-none hover-white">Veterinary Care</a></li>
                            <li className="mb-2"><a href="#" className="text-white-50 text-decoration-none hover-white">Pet Training</a></li>
                            <li className="mb-2"><a href="#" className="text-white-50 text-decoration-none hover-white">Taxi Service</a></li>
                        </ul>
                    </div>

                    {/* Newsletter */}
                    <div className="col-lg-4 col-md-6">
                        <h5 className="text-white fw-bold mb-4">Newsletter</h5>
                        <p className="text-white-50 mb-3" style={{ fontSize: '0.9rem' }}>Subscribe to get special offers, free giveaways, and once-in-a-lifetime deals.</p>
                        <form className="position-relative">
                            <input
                                type="email"
                                className="form-control rounded-pill px-4 py-3 border-0 shadow-none"
                                placeholder="Enter your email"
                                style={{ background: '#2a2a2a', color: '#fff' }}
                            />
                            <button type="submit" className="btn btn-premium position-absolute end-0 top-0 h-100 rounded-pill px-4 m-0" style={{ transform: 'none' }}>
                                Subscribe
                            </button>
                        </form>
                    </div>
                </div>

                {/* Copyright */}
                <div className="row pt-4 mt-4" style={{ borderTop: '1px solid #333' }}>
                    <div className="col-md-6 text-center text-md-start">
                        <p className="text-white-50 mb-0 small">&copy; {new Date().getFullYear()} PetNest. All rights reserved.</p>
                    </div>
                    <div className="col-md-6 text-center text-md-end">
                        <div className="d-flex gap-3 justify-content-center justify-content-md-end small">
                            <a href="#" className="text-white-50 text-decoration-none hover-white">Privacy Policy</a>
                            <a href="#" className="text-white-50 text-decoration-none hover-white">Terms of Service</a>
                        </div>
                    </div>
                </div>
            </div>
            <style>{`
                .hover-white:hover { color: #fff !important; margin-left: 5px; transition: all 0.3s; }

                .social-icon-btn {
                    width: 42px;
                    height: 42px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #fff;
                    border: 1.5px solid #444;
                    background: transparent;
                    font-size: 0.95rem;
                    transition: all 0.3s ease;
                    text-decoration: none;
                }
                .social-icon-btn:hover {
                    transform: translateY(-4px) scale(1.12);
                    color: #fff;
                }
                .facebook-btn:hover  { background: #1877f2; border-color: #1877f2; box-shadow: 0 6px 20px rgba(24,119,242,0.4); }
                .twitter-btn:hover   { background: #1da1f2; border-color: #1da1f2; box-shadow: 0 6px 20px rgba(29,161,242,0.4); }
                .instagram-btn:hover { background: linear-gradient(45deg,#f58529,#dd2a7b,#8134af); border-color: #dd2a7b; box-shadow: 0 6px 20px rgba(221,42,123,0.4); }
            `}</style>
        </footer>
    );
};

export default Footer;

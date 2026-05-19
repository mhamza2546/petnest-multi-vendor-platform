import React, { useState, useEffect, useContext } from 'react';
import { CartContext } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import { BlogService, AppointmentService, ProductService } from '../services/api';
import { AppContext } from '../context/AppContext';

const Home = () => {
    const { user, addToCart } = useContext(AppContext); // Assuming user is in AppContext
    const [featuredPets, setFeaturedPets] = useState([]);
    const [featuredProducts, setFeaturedProducts] = useState([]);
    const [latestBlogs, setLatestBlogs] = useState([]);
    const [recommendations, setRecommendations] = useState([]);
    const [show3D, setShow3D] = useState(false);
    const [selectedPet, setSelectedPet] = useState(null);
    const [selectedService, setSelectedService] = useState(null);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [featuredMedications, setFeaturedMedications] = useState([]);
    const [categories, setCategories] = useState([]);

    // Booking State
    const [bookingData, setBookingData] = useState({
        customer_name: '',
        customer_email: '',
        customer_phone: '',
        appointment_date: '',
        appointment_time: '',
        notes: ''
    });
    const [bookingLoading, setBookingLoading] = useState(false);

    useEffect(() => {
        // Pre-fill user data if logged in
        if (user) {
            setBookingData(prev => ({
                ...prev,
                customer_name: user.name || '',
                customer_email: user.email || '',
                customer_phone: user.phone || ''
            }));
        }
    }, [user]);

    const handleBookingSubmit = async (e) => {
        e.preventDefault();
        setBookingLoading(true);
        try {
            const data = {
                ...bookingData,
                service_name: selectedService.title,
                user_id: user?.id
            };
            await AppointmentService.bookAppointment(data);
            alert('Appointment Booked Successfully! Our team will contact you soon.');
            setSelectedService(null);
        } catch (err) {
            alert(err.message || 'Failed to book appointment');
        } finally {
            setBookingLoading(false);
        }
    };
    useEffect(() => {
        const fetchData = async () => {
            try {
                const blogs = await BlogService.getAllBlogs();
                setLatestBlogs(blogs.slice(0, 3));
                
                const recs = await ProductService.getRecommendations();
                setRecommendations(recs);
            } catch (err) {
                console.error("Home data fetch error", err);
            }
        };
        fetchData();
        // MOCK DATA with 4K Cute Images 
        const mockPets = [
            { id: 1, name: 'Bella', breed: 'Golden Retriever', age: '2 Years', price: 150, image_url: 'https://images.unsplash.com/photo-1601979031925-424e53b6caaa?q=80&w=1920&auto=format&fit=crop' },
            { id: 2, name: 'Luna', breed: 'Persian Cat', age: '1 Year', price: 80, image_url: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?q=80&w=1920&auto=format&fit=crop' },
            { id: 3, name: 'Charlie', breed: 'Beagle', age: '3 Months', price: 200, image_url: 'https://images.unsplash.com/photo-1537151608828-ea2b11777ee8?q=80&w=1920&auto=format&fit=crop' },
            { id: 4, name: 'Milo', breed: 'British Shorthair', age: '2 Months', price: 100, image_url: 'https://images.unsplash.com/photo-1533738363-b7f9aef128ce?q=80&w=1920&auto=format&fit=crop' },
        ];
        const mockProducts = [
            { id: 1, name: 'Premium Dog Food 5kg', price: 49.99, category: 'Food', image_url: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?q=80&w=1920&auto=format&fit=crop' },
            { id: 2, name: 'Interactive Cat Toy', price: 15.99, category: 'Toys', image_url: 'https://images.unsplash.com/photo-1526336024174-e58f5cdd8e13?q=80&w=1920&auto=format&fit=crop' },
            { id: 3, name: 'Cozy Pet Bed', price: 34.50, category: 'Accessories', image_url: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?q=80&w=1920&auto=format&fit=crop' },
            { id: 4, name: 'Bird Seed Mix', price: 12.00, category: 'Food', image_url: 'https://plus.unsplash.com/premium_photo-1664303499312-917c50e4047b?q=80&w=1920&auto=format&fit=crop' },
        ];

        const mockMedications = [
            { id: 5, name: 'Flea & Tick Prevention', price: 25.00, category: 'Medication', image_url: 'https://images.unsplash.com/photo-1628771065518-0d82f1938462?auto=format&fit=crop&q=80&w=800' },
            { id: 6, name: 'Joint Support Tablets', price: 30.00, category: 'Medication', image_url: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=800' },
            { id: 7, name: 'Calming Chews', price: 18.50, category: 'Medication', image_url: 'https://images.unsplash.com/photo-1544568100-847a948585b9?auto=format&fit=crop&q=80&w=800' },
            { id: 8, name: 'Multi-Vitamin Syrup', price: 22.00, category: 'Medication', image_url: 'https://images.unsplash.com/photo-1614850523296-d8c1af93d400?auto=format&fit=crop&q=80&w=800' },
        ];
        
        const mockCategories = [
             { name: 'Dogs', icon: 'fa-dog', img: 'https://images.unsplash.com/photo-1517849845537-4d257902454a?q=80&w=1000&auto=format&fit=crop', color: '#FF7E67', type: 'pet' },
             { name: 'Cats', icon: 'fa-cat', img: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?q=80&w=1000&auto=format&fit=crop', color: '#00ADB5', type: 'pet' },
             { name: 'Birds', icon: 'fa-dove', img: 'https://images.unsplash.com/photo-1452570053594-1b985d6ea890?q=80&w=1000&auto=format&fit=crop', color: '#FFC048', type: 'pet' },
             { name: 'Pharmacy', icon: 'fa-staff-snake', img: 'https://images.unsplash.com/photo-1584017911766-d451b3d0e843?q=80&w=1000&auto=format&fit=crop', color: '#2ecc71', type: 'pharmacy' },
             { name: 'Food', icon: 'fa-bowl-food', img: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?q=80&w=1000&auto=format&fit=crop', color: '#A55EEA', type: 'product' },
             { name: 'Toys', icon: 'fa-baseball', img: 'https://images.unsplash.com/photo-1526336024174-e58f5cdd8e13?q=80&w=1000&auto=format&fit=crop', color: '#26DE81', type: 'product' }
        ];

        setFeaturedPets(mockPets);
        setFeaturedProducts(mockProducts);
        setFeaturedMedications(mockMedications);
        setCategories(mockCategories);
    }, []);

    return (
        <div style={{ minHeight: '100vh', overflowX: 'hidden' }}>

            {/* --- PREMIUM HERO SECTION --- */}
            <header className="hero-section position-relative overflow-hidden" style={{ padding: '120px 0', borderBottomLeftRadius: '60px', borderBottomRightRadius: '60px', background: 'linear-gradient(135deg, #FFF3E1 0%, #FFE5D9 100%)' }}>
                <div className="position-absolute rounded-circle" style={{ width: '400px', height: '400px', background: 'rgba(255, 126, 103, 0.1)', top: '-100px', left: '-100px', filter: 'blur(40px)' }}></div>
                <div className="container position-relative z-index-1">
                    <div className="row align-items-center">
                        <div className="col-lg-6 text-center text-lg-start animate-on-load">
                            <span className="badge rounded-pill px-3 py-2 mb-3 shadow-sm" style={{ backgroundColor: 'var(--accent)', color: 'white', fontWeight: '500' }}>
                                <i className="fa-solid fa-star me-2 text-warning"></i> #1 Pet Care Platform
                            </span>
                            <h1 className="display-3 fw-bold mb-4" style={{ color: 'var(--text-dark)', lineHeight: '1.2', letterSpacing: '-1px' }}>
                                Find Your New <br /><span style={{ color: 'var(--primary)' }}>Best Friend</span>
                            </h1>
                            <p className="lead mb-5 text-muted pe-lg-5" style={{ fontSize: '1.15rem' }}>
                                Premium pet supplies and heartwarming adoptions. We bring joy to your home with pixel-perfect pet care, designed with modern simplicity.
                            </p>

                            <div className="d-flex gap-3 justify-content-center justify-content-lg-start">
                                <a href="/shop" className="btn-premium text-decoration-none">
                                    Shop Collection <i className="fa-solid fa-bag-shopping ms-2"></i>
                                </a>
                                <a href="/adopt" className="btn-premium-outline text-decoration-none">
                                    Adopt Now <i className="fa-solid fa-heart ms-2"></i>
                                </a>
                            </div>
                        </div>

                        <div className="col-lg-6 mt-5 mt-lg-0 text-center animate-on-load animate-delay-2">
                            <div className="position-relative d-inline-block hover-float">
                                <img
                                    src="https://images.unsplash.com/photo-1548199973-03cce0bbc87b?q=80&w=1920&auto=format&fit=crop"
                                    alt="Cute Happy Puppy"
                                    className="img-fluid rounded-4 shadow-lg glass-effect p-2"
                                    style={{ maxHeight: '550px', objectFit: 'cover', transform: 'rotate(2deg)' }}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* --- ADOPTION PROCESS SECTION --- */}
            <section className="py-5 my-5 reveal">
                <div className="container">
                    <div className="text-center mb-5">
                        <h6 className="text-muted fw-bold text-uppercase" style={{ letterSpacing: '2px' }}>How it Works</h6>
                        <h2 className="fw-bold display-6" style={{ color: 'var(--text-dark)' }}>Easy Pet Adoption</h2>
                    </div>
                    <div className="row g-4 position-relative">
                        {/* Connecting Line */}
                        <div className="d-none d-lg-block position-absolute" style={{ top: '50px', left: '15%', right: '15%', height: '2px', background: 'linear-gradient(90deg, rgba(255,126,103,0) 0%, rgba(255,126,103,1) 50%, rgba(255,126,103,0) 100%)', zIndex: -1 }}></div>

                        {[
                            { title: 'Find a Pet', desc: 'Browse our extensive list of adorable pets looking for a loving family.', icon: 'fa-magnifying-glass' },
                            { title: 'Meet & Greet', desc: 'Schedule a visit to meet the pet and see if you are a perfect match.', icon: 'fa-handshake' },
                            { title: 'Take Home', desc: 'Complete the adoption process and welcome your new best friend.', icon: 'fa-house' }
                        ].map((step, idx) => (
                            <div className={`col-lg-4 text-center reveal reveal-delay-${idx + 1}`} key={idx}>
                                <div className="bg-white rounded-circle shadow-sm d-flex align-items-center justify-content-center mx-auto mb-4 hover-float position-relative" style={{ width: '100px', height: '100px', color: 'var(--primary)', border: '5px solid #FFF3E1' }}>
                                    <i className={`fa-solid ${step.icon} fs-2`}></i>
                                    <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-dark">
                                        0{idx + 1}
                                    </span>
                                </div>
                                <h4 className="fw-bold">{step.title}</h4>
                                <p className="text-muted px-3">{step.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* --- FEATURED CATEGORIES SECTION (NEW) --- */}
            <section className="py-5 reveal" style={{ background: '#fff' }}>
                <div className="container">
                    <div className="text-center mb-5">
                        <h6 className="text-muted fw-bold text-uppercase" style={{ letterSpacing: '2px' }}>Shop by Category</h6>
                        <h2 className="fw-bold display-6" style={{ color: 'var(--text-dark)' }}>Popular Categories</h2>
                    </div>
                    <div className="row g-4 justify-content-center">
                        {categories.map((cat, idx) => (
                            <div className={`col-6 col-md-4 col-lg-2 text-center reveal reveal-delay-${idx % 3 + 1}`} key={idx}>
                                <a href={cat.type === 'pet' ? `/adopt?category=${cat.name}` : cat.type === 'pharmacy' ? '/pharmacy' : `/shop?category=${cat.name}`} className="text-decoration-none group">
                                    <div className="category-circle-wrapper mx-auto mb-3 position-relative">
                                        <div className="category-circle-border" style={{ borderColor: cat.color }}></div>
                                        <div className="category-circle-img shadow-sm">
                                            <img src={cat.img} alt={cat.name} className="w-100 h-100 object-fit-cover" />
                                        </div>
                                        <div className="category-circle-icon" style={{ backgroundColor: cat.color }}>
                                            <i className={`fa-solid ${cat.icon}`}></i>
                                        </div>
                                    </div>
                                    <h6 className="fw-bold text-dark category-name">{cat.name}</h6>
                                </a>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <style>{`
                .category-circle-wrapper {
                    width: 140px;
                    height: 140px;
                    position: relative;
                    transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                }
                .category-circle-wrapper:hover {
                    transform: scale(1.1) rotate(5deg);
                }
                .category-circle-border {
                    position: absolute;
                    top: -5px;
                    left: -5px;
                    right: -5px;
                    bottom: -5px;
                    border: 3px solid transparent;
                    border-radius: 50%;
                    transition: all 0.4s ease;
                    opacity: 0;
                    transform: scale(0.8);
                }
                .category-circle-wrapper:hover .category-circle-border {
                    opacity: 1;
                    transform: scale(1);
                }
                .category-circle-img {
                    width: 100%;
                    height: 100%;
                    border-radius: 50%;
                    overflow: hidden;
                    border: 4px solid white;
                    transition: all 0.4s ease;
                }
                .category-circle-icon {
                    position: absolute;
                    bottom: 0;
                    right: 0;
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    font-size: 1rem;
                    border: 3px solid white;
                    transition: all 0.4s ease;
                    transform: scale(0);
                }
                .category-circle-wrapper:hover .category-circle-icon {
                    transform: scale(1);
                }
                .category-name {
                    transition: color 0.3s ease;
                }
                .category-circle-wrapper:hover + .category-name {
                    color: var(--primary) !important;
                }
            `}</style>

            {/* --- AI RECOMMENDATIONS SECTION --- */}
            {recommendations.length > 0 && (
                <section className="py-5 reveal" style={{ background: 'linear-gradient(to right, #ffffff, #fef9f3)' }}>
                    <div className="container">
                        <div className="d-flex justify-content-between align-items-end mb-4">
                            <div>
                                <h6 className="text-primary fw-bold text-uppercase" style={{ letterSpacing: '2px' }}>Personalized</h6>
                                <h2 className="fw-bold display-6" style={{ color: 'var(--text-dark)' }}>Recommended For You</h2>
                            </div>
                        </div>
                        <div className="row g-4">
                            {recommendations.map((product, idx) => (
                                <div className={`col-md-6 col-lg-3 reveal reveal-delay-${idx + 1}`} key={product.id}>
                                    <div className="card border-0 rounded-4 shadow-sm hover-float h-100 p-3" onClick={() => setSelectedProduct(product)} style={{ cursor: 'pointer' }}>
                                        <div className="rounded-4 mb-3 overflow-hidden" style={{ height: '180px' }}>
                                            <img src={product.image_url} alt={product.name} className="w-100 h-100 object-fit-cover" />
                                        </div>
                                        <span className="badge bg-soft-primary text-primary align-self-start mb-2" style={{ fontSize: '0.7rem' }}>{product.category}</span>
                                        <h6 className="fw-bold text-dark mb-1">{product.name}</h6>
                                        <div className="mt-auto d-flex justify-content-between align-items-center">
                                            <span className="fw-bold text-primary">${Number(product.price).toFixed(2)}</span>
                                            <i className="fa-solid fa-sparkles text-warning small"></i>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* --- PETS FOR ADOPTION --- */}
            <section className="py-5 reveal" style={{ backgroundColor: '#ffffff' }}>
                <div className="container">
                    <div className="d-flex justify-content-between align-items-end mb-5">
                        <div className="reveal">
                            <h6 className="text-muted fw-bold text-uppercase" style={{ letterSpacing: '2px' }}>Meet our Pets</h6>
                            <h2 className="fw-bold display-6" style={{ color: 'var(--text-dark)' }}>Waiting For Love</h2>
                        </div>
                        <a href="/adopt" className="btn text-muted fw-bold hover-float d-none d-md-block">View All Pets <i className="fa-solid fa-arrow-right ms-2"></i></a>
                    </div>
                    <div className="row g-4">
                        {featuredPets.map((pet, idx) => (
                            <div className={`col-md-6 col-lg-3 reveal reveal-delay-${(idx % 4) + 1}`} key={pet.id}>
                                <ProductCard product={pet} isPet={true} />
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* --- SERVICES SECTION (NEW) --- */}
            <section className="py-5 position-relative overflow-hidden reveal" style={{ background: 'var(--text-dark)', color: 'white' }}>
                <div className="position-absolute" style={{ top: '-10%', left: '-5%', opacity: 0.05, transform: 'rotate(-15deg)' }}>
                    <i className="fa-solid fa-paw" style={{ fontSize: '30rem' }}></i>
                </div>
                <div className="container position-relative z-index-1 py-5">
                    <div className="row align-items-center">
                        <div className="col-lg-5 mb-5 mb-lg-0 reveal">
                            <h2 className="display-5 fw-bold mb-4">Exceptional Care For Your Best Friend</h2>
                            <p className="text-light mb-4 opacity-75" style={{ fontSize: '1.1rem', lineHeight: '1.8' }}>
                                We provide more than just adoption and supplies. Our world-class facilities and expert staff ensure your pet receives the finest care possible.
                            </p>
                            <button
                                className="btn btn-premium scale-hover"
                                onClick={() => setSelectedService({ title: 'Premium Care Packages', desc: 'Secure the best health, grooming, and training for your companion with our all-in-one VIP Pet Care subscription.', icon: 'paw', color: '#FF7E67' })}>
                                Learn More
                            </button>
                        </div>
                        <div className="col-lg-6 offset-lg-1">
                            <div className="row g-4">
                                {[
                                    { title: 'Grooming', icon: 'fa-scissors', color: '#FF7E67' },
                                    { title: 'Veterinary', icon: 'fa-stethoscope', color: '#00ADB5' },
                                    { title: 'Training', icon: 'fa-bone', color: '#FFC048' },
                                    { title: 'Boarding', icon: 'fa-house-chimney-window', color: '#45AAF2' }
                                ].map((service, idx) => (
                                    <div className={`col-sm-6 reveal reveal-delay-${(idx % 2) + 1}`} key={idx}>
                                        <div
                                            className="glass-effect p-4 rounded-4 hover-float h-100 border-0"
                                            style={{ background: 'rgba(255,255,255,0.05)', cursor: 'pointer' }}
                                            onClick={() => setSelectedService({ title: service.title, desc: 'Professional care tailored uniquely for your beloved companion by our certified experts. Includes full checkups, organic supplies, and 24/7 dedicated support.', icon: service.icon.replace('fa-', ''), color: service.color })}
                                        >
                                            <div className="rounded-circle d-flex align-items-center justify-content-center mb-3" style={{ width: '60px', height: '60px', background: `rgba(${parseInt(service.color.slice(1, 3), 16)},${parseInt(service.color.slice(3, 5), 16)},${parseInt(service.color.slice(5, 7), 16)},0.2)`, color: service.color }}>
                                                <i className={`fa-solid ${service.icon} fs-4`}></i>
                                            </div>
                                            <h5 className="fw-bold">{service.title}</h5>
                                            <p className="text-light mb-0 opacity-50 small">Professional care for your beloved companion.</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* --- FEATURED SUPPLIES --- */}
            <section className="py-5 reveal" style={{ backgroundColor: '#FAF6F6' }}>
                <div className="container py-4">
                    <div className="text-center mb-5 reveal">
                        <h6 className="text-muted fw-bold text-uppercase" style={{ letterSpacing: '2px' }}>Pet Supplies</h6>
                        <h2 className="fw-bold display-6" style={{ color: 'var(--text-dark)' }}>Premium Products</h2>
                    </div>
                    <div className="row g-4">
                        {featuredProducts.map((product, idx) => (
                            <div className={`col-md-6 col-lg-3 reveal reveal-delay-${(idx % 4) + 1}`} key={product.id}>
                                <ProductCard product={product} />
                            </div>
                        ))}
                    </div>
                    <div className="text-center mt-5 reveal">
                        <a href="/shop" className="btn btn-outline-dark rounded-pill px-4 py-2 fw-bold hover-float">View Entire Shop</a>
                    </div>
                </div>
            </section>

            {/* --- PHARMACY / MEDICATIONS SECTION (NEW) --- */}
            <section className="py-5 reveal" style={{ background: 'linear-gradient(135deg, #f0f9f1 0%, #ffffff 100%)' }}>
                <div className="container py-4">
                    <div className="row align-items-center mb-5">
                        <div className="col-lg-6 reveal">
                            <h6 className="text-success fw-bold text-uppercase" style={{ letterSpacing: '2px' }}>Healthcare</h6>
                            <h2 className="fw-bold display-6" style={{ color: 'var(--text-dark)' }}>PetNest Pharmacy</h2>
                            <p className="text-muted">Top-quality medications and wellness products for your pet's health.</p>
                        </div>
                        <div className="col-lg-6 text-lg-end reveal">
                            <a href="/pharmacy" className="btn btn-success rounded-pill px-4 py-2 fw-bold shadow-sm hover-float">
                                Visit Full Pharmacy <i className="fa-solid fa-staff-snake ms-2"></i>
                            </a>
                        </div>
                    </div>
                    <div className="row g-4">
                        {featuredMedications.map((med, idx) => (
                            <div className={`col-md-6 col-lg-3 reveal reveal-delay-${(idx % 4) + 1}`} key={med.id}>
                                <div className="card h-100 border-0 shadow-sm rounded-4 overflow-hidden hover-float" onClick={() => setSelectedProduct(med)} style={{ cursor: 'pointer' }}>
                                    <div className="position-relative" style={{ height: '200px' }}>
                                        <img src={med.image_url} alt={med.name} className="w-100 h-100 object-fit-cover" />
                                        <span className="position-absolute top-0 start-0 m-3 badge bg-white text-success rounded-pill shadow-sm"><i className="fa-solid fa-pills me-1"></i>Medication</span>
                                    </div>
                                    <div className="card-body p-4 text-center">
                                        <h6 className="fw-bold text-dark mb-2">{med.name}</h6>
                                        <p className="text-muted small mb-3">Trusted clinical health support.</p>
                                        <div className="d-flex justify-content-between align-items-center mt-auto">
                                            <span className="fw-bold text-success">${med.price.toFixed(2)}</span>
                                            <button className="btn btn-sm btn-soft-success rounded-pill px-3">View Details</button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* --- LATEST FROM BLOG (NEW) --- */}
            <section className="py-5" style={{ background: '#fff' }}>
                <div className="container py-4">
                    <div className="d-flex justify-content-between align-items-end mb-5 animate-on-load">
                        <div>
                            <h6 className="text-muted fw-bold text-uppercase" style={{ letterSpacing: '2px' }}>Knowledge Base</h6>
                            <h2 className="fw-bold display-6" style={{ color: 'var(--text-dark)' }}>Latest From Blog</h2>
                        </div>
                        <a href="/blogs" className="btn text-primary fw-bold hover-float d-none d-md-block">Explore All Tips <i className="fa-solid fa-arrow-right ms-2"></i></a>
                    </div>
                    <div className="row g-4">
                        {latestBlogs.map((blog, idx) => (
                            <div className="col-md-4 animate-on-load" style={{ animationDelay: `${idx * 0.1}s` }} key={blog.id}>
                                <div className="card border-0 rounded-4 shadow-sm hover-float h-100 overflow-hidden bg-white">
                                    <div style={{ height: '200px', overflow: 'hidden' }}>
                                        <img src={blog.image_url} alt={blog.title} className="w-100 h-100" style={{ objectFit: 'cover' }} />
                                    </div>
                                    <div className="card-body p-4">
                                        <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill mb-2 px-3">{blog.category}</span>
                                        <h5 className="fw-bold mb-3">{blog.title}</h5>
                                        <p className="text-muted small mb-3">{blog.excerpt}</p>
                                        <a href={`/blogs/${blog.id}`} className="text-primary fw-bold text-decoration-none small">Read More <i className="fa-solid fa-chevron-right ms-1"></i></a>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* --- PET DETAILS MODAL --- */}
            {selectedPet && (
                <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.6)', zIndex: 1050 }}>
                    <div className="modal-dialog modal-dialog-centered modal-lg">
                        <div className="modal-content rounded-4 border-0 shadow-lg overflow-hidden">
                            <div className="row g-0">
                                <div className="col-md-5 d-none d-md-block">
                                    <img src={selectedPet.image_url} alt={selectedPet.name} className="img-fluid h-100" style={{ objectFit: 'cover', minHeight: '400px' }} />
                                </div>
                                <div className="col-md-7 position-relative">
                                    <button type="button" className="btn-close position-absolute top-0 end-0 m-3 shadow-none" onClick={() => setSelectedPet(null)}></button>
                                    <div className="p-4 p-md-5 d-flex flex-column h-100 justify-content-center">
                                        <div className="mb-3">
                                            <span className="badge rounded-pill bg-danger bg-opacity-10 text-danger px-3 py-2 mb-2">Available for Adoption</span>
                                            <h2 className="fw-bold display-6 mb-1">{selectedPet.name}</h2>
                                            <p className="text-muted fw-bold mb-0">{selectedPet.breed}</p>
                                        </div>

                                        <div className="row g-3 mb-4">
                                            <div className="col-6">
                                                <div className="bg-light rounded p-3 text-center border">
                                                    <div className="small text-muted text-uppercase fw-bold">Age</div>
                                                    <div className="fw-bold fs-5">{selectedPet.age}</div>
                                                </div>
                                            </div>
                                            <div className="col-6">
                                                <div className="bg-light rounded p-3 text-center border">
                                                    <div className="small text-muted text-uppercase fw-bold">Gender</div>
                                                    <div className="fw-bold fs-5">{selectedPet.gender || 'Unknown'}</div>
                                                </div>
                                            </div>
                                        </div>

                                        <p className="text-muted mb-4">
                                            Hello! I am {selectedPet.name}, a wonderfully affectionate {selectedPet.breed}. I am currently looking for my forever home where I can share endless joy and companionship. I am fully vaccinated and ready to meet you!
                                        </p>

                                        <a href="/adopt" className="btn btn-premium rounded-pill fw-bold py-3 w-100 shadow-sm mt-auto text-decoration-none">
                                            <i className="fa-solid fa-heart me-2"></i> Take Me Home
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* --- SERVICE INFO MODAL (WITH BOOKING FORM) --- */}
            {selectedService && (
                <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.6)', zIndex: 1050 }}>
                    <div className="modal-dialog modal-dialog-centered modal-lg">
                        <div className="modal-content rounded-4 border-0 shadow-lg overflow-hidden">
                            <div className="row g-0">
                                <div className="col-md-5 bg-dark text-white p-5 d-flex flex-column justify-content-center text-center">
                                    <div className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-4" style={{ width: '80px', height: '80px', background: 'rgba(255,255,255,0.1)' }}>
                                        <i className={`fa-solid fa-${selectedService.icon} fs-1`}></i>
                                    </div>
                                    <h3 className="fw-bold mb-3">{selectedService.title}</h3>
                                    <p className="opacity-75 small">{selectedService.desc}</p>
                                </div>
                                <div className="col-md-7 p-4 p-md-5 position-relative bg-white">
                                    <button type="button" className="btn-close position-absolute top-0 end-0 m-3 shadow-none" onClick={() => setSelectedService(null)}></button>
                                    <h4 className="fw-bold mb-4">Book Your Appointment</h4>
                                    <form onSubmit={handleBookingSubmit}>
                                        <div className="row g-3">
                                            <div className="col-md-6">
                                                <label className="form-label small fw-bold text-muted">Your Name</label>
                                                <input type="text" className="form-control rounded-3 shadow-sm" required value={bookingData.customer_name} onChange={(e) => setBookingData({...bookingData, customer_name: e.target.value})} />
                                            </div>
                                            <div className="col-md-6">
                                                <label className="form-label small fw-bold text-muted">Phone Number</label>
                                                <input type="tel" className="form-control rounded-3 shadow-sm" required value={bookingData.customer_phone} onChange={(e) => setBookingData({...bookingData, customer_phone: e.target.value})} />
                                            </div>
                                            <div className="col-md-6">
                                                <label className="form-label small fw-bold text-muted">Preferred Date</label>
                                                <input type="date" className="form-control rounded-3 shadow-sm" required min={new Date().toISOString().split('T')[0]} value={bookingData.appointment_date} onChange={(e) => setBookingData({...bookingData, appointment_date: e.target.value})} />
                                            </div>
                                            <div className="col-md-6">
                                                <label className="form-label small fw-bold text-muted">Preferred Time</label>
                                                <input type="time" className="form-control rounded-3 shadow-sm" required value={bookingData.appointment_time} onChange={(e) => setBookingData({...bookingData, appointment_time: e.target.value})} />
                                            </div>
                                            <div className="col-12 mt-4">
                                                <button type="submit" className="btn btn-premium w-100 py-3 rounded-pill fw-bold shadow-sm" disabled={bookingLoading}>
                                                    {bookingLoading ? <span className="spinner-border spinner-border-sm me-2"></span> : <i className="fa-solid fa-calendar-check me-2"></i>}
                                                    Confirm Booking
                                                </button>
                                            </div>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* --- PRODUCT DETAILS MODAL --- */}
            {selectedProduct && (
                <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.6)', zIndex: 1050 }}>
                    <div className="modal-dialog modal-lg modal-dialog-centered">
                        <div className="modal-content rounded-4 border-0 shadow-lg overflow-hidden">
                            <div className="modal-header border-0 pb-0">
                                <button type="button" className="btn-close shadow-none" onClick={() => { setSelectedProduct(null); setShow3D(false); }}></button>
                            </div>
                            <div className="modal-body p-4 p-md-5 pt-0">
                                <div className="row g-4">
                                    <div className="col-md-5">
                                        {show3D ? (
                                            <div className="rounded-4 border bg-dark overflow-hidden position-relative" style={{ height: '350px' }}>
                                                <model-viewer
                                                    src={
                                                        selectedProduct.category === 'Accessories' || selectedProduct.name.toLowerCase().includes('bed') 
                                                        ? "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/SheenChair/glTF-Binary/SheenChair.glb" 
                                                        : selectedProduct.category === 'Toys' || selectedProduct.category === 'Toy'
                                                        ? "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Duck/glTF-Binary/Duck.glb"
                                                        : "https://modelviewer.dev/shared-assets/models/Astronaut.glb"
                                                    } 
                                                    alt="3D Product Preview"
                                                    auto-rotate
                                                    camera-controls
                                                    ar
                                                    style={{ width: '100%', height: '100%' }}
                                                ></model-viewer>
                                                <button className="btn btn-sm btn-light position-absolute top-0 end-0 m-2" onClick={() => setShow3D(false)}>
                                                    <i className="fa-solid fa-image me-1"></i> Back to Image
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="bg-light rounded-4 d-flex align-items-center justify-content-center overflow-hidden position-relative" style={{ minHeight: '300px' }}>
                                                <img src={selectedProduct.image_url} alt={selectedProduct.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                {(['Accessories', 'Toy', 'Toys', 'Other'].includes(selectedProduct.category) || selectedProduct.name.toLowerCase().includes('bed')) && (
                                                    <button 
                                                        className="btn btn-dark btn-sm position-absolute bottom-0 end-0 m-3 rounded-pill px-3 shadow animate-pulse"
                                                        onClick={() => setShow3D(true)}
                                                    >
                                                        <i className="fa-solid fa-cube me-2 text-warning"></i> View in 3D / AR
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                    <div className="col-md-7 d-flex flex-column justify-content-center">
                                        <span className="badge bg-primary bg-opacity-10 text-primary mb-2 align-self-start">{selectedProduct.category}</span>
                                        <h2 className="fw-bold mb-2">{selectedProduct.name}</h2>
                                        <h3 className="fw-bold mb-3" style={{ color: 'var(--primary)' }}>${Number(selectedProduct.price).toFixed(2)}</h3>
                                        <p className="text-muted">
                                            {show3D ? "You are now viewing the premium 3D model. Use your mouse to rotate and zoom. If you are on a mobile device, tap the AR icon to see it in your room!" : "Premium quality item selected directly from our top vendors. Perfect for your furry friend's daily needs and happiness!"}
                                        </p>
                                        <button
                                            className="btn btn-premium rounded-pill mt-3 py-2 fw-bold w-100 shadow"
                                            onClick={() => { addToCart(selectedProduct); alert(`${selectedProduct.name} added to cart!`); setSelectedProduct(null); setShow3D(false); }}
                                        >
                                            <i className="fa-solid fa-cart-plus me-2"></i>Add to Cart
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default Home;

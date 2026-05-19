import React, { useState, useEffect, useContext } from 'react';
import { useLocation } from 'react-router-dom';
import { PetService } from '../services/api';
import { AppContext } from '../context/AppContext';
import ProductCard from '../components/ProductCard';

const Adopt = () => {
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const initialCategory = queryParams.get('category') || '';

    const { searchQuery, setSearchQuery } = useContext(AppContext);
    const [pets, setPets] = useState([]);
    const [loading, setLoading] = useState(true);

    // Filter States
    const [breed, setBreed] = useState(initialCategory);
    const [gender, setGender] = useState('');
    const [age, setAge] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);

    // Unique breeds for filter dropdown
    const [breeds, setBreeds] = useState([]);

    // Debounce search query
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchQuery);
        }, 300);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    useEffect(() => {
        const loadPets = async () => {
            setLoading(true);
            try {
                const filters = {};
                if (debouncedSearch) filters.search = debouncedSearch;
                if (breed) filters.breed = breed;
                if (gender) filters.gender = gender;
                if (age) filters.age = age;

                const data = await PetService.getAllPets(filters);
                setPets(data);

                // Extract unique breeds for the filter if not already set
                if (breeds.length === 0 && data.length > 0) {
                    const uniqueBreeds = [...new Set(data.map(p => p.breed))];
                    setBreeds(uniqueBreeds);
                }
            } catch (err) {
                console.error("Failed to load pets", err);
            } finally {
                setLoading(false);
            }
        };
        loadPets();
    }, [debouncedSearch, breed, gender, age]);

    return (
        <div style={{ background: '#f5f6fa', minHeight: '100vh', paddingTop: '40px', paddingBottom: '80px' }}>
            <div className="container">
                <div className="text-center mb-4 animate-on-load">
                    <span className="badge rounded-pill bg-danger bg-opacity-10 text-danger mb-2 px-3 py-2 fw-bold">Find a Home</span>
                    <h1 className="display-4 fw-bold" style={{ color: 'var(--text-dark)' }}>Adopt A Pet</h1>
                    <p className="lead text-muted">Browse our lovely pets waiting for a forever family.</p>
                </div>

                {/* --- Colorful Pet Category Circles --- */}
                <div className="row g-4 justify-content-center mb-5 animate-on-load">
                    {[
                        { name: 'All', icon: 'fa-paw', color: '#6c757d', img: 'https://images.unsplash.com/photo-1548191265-cc70d3d45ba1' },
                        { name: 'Dogs', icon: 'fa-dog', color: '#FF7E67', img: 'https://images.unsplash.com/photo-1517849845537-4d257902454a' },
                        { name: 'Cats', icon: 'fa-cat', color: '#00ADB5', img: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba' },
                        { name: 'Birds', icon: 'fa-dove', color: '#FFC048', img: 'https://images.unsplash.com/photo-1452570053594-1b985d6ea890?q=80&w=1374&auto=format&fit=crop' },
                        { name: 'Rabbit', icon: 'fa-carrot', color: '#45AAF2', img: 'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308' }
                    ].map((cat, idx) => (
                        <div className="col-4 col-md-2 text-center" key={idx}>
                            <div 
                                className={`category-circle-wrapper mx-auto mb-2 cursor-pointer ${breed === cat.name || (cat.name === 'All' && !breed) ? 'active' : ''}`}
                                onClick={() => setBreed(cat.name === 'All' ? '' : cat.name)}
                            >
                                <div className="category-circle-border" style={{ borderColor: cat.color }}></div>
                                <div className="category-circle-img shadow-sm">
                                    <img src={cat.img} alt={cat.name} className="w-100 h-100 object-fit-cover" />
                                </div>
                                <div className="category-circle-icon" style={{ backgroundColor: cat.color }}>
                                    <i className={`fa-solid ${cat.icon}`}></i>
                                </div>
                            </div>
                            <span className={`fw-bold small ${breed === cat.name || (cat.name === 'All' && !breed) ? 'text-primary' : 'text-muted'}`}>{cat.name}</span>
                        </div>
                    ))}
                </div>

                {/* --- Filter Toolbar --- */}
                <div className="bg-white p-3 rounded-4 shadow-sm mb-4 d-flex flex-wrap align-items-center justify-content-between gap-3 animate-on-load">
                    <div className="d-flex align-items-center gap-2 flex-wrap">
                        <span className="text-muted small fw-bold">{pets.length} Pets found</span>
                        {searchQuery && (
                            <span className="badge bg-light text-dark border rounded-pill px-3 py-2">
                                🔍 "{searchQuery}"
                                <button onClick={() => setSearchQuery('')} className="btn-close ms-2" style={{ fontSize: '0.6rem' }}></button>
                            </span>
                        )}
                        {breed && (
                            <span className="badge bg-light text-dark border rounded-pill px-3 py-2">
                                Breed: {breed}
                                <button onClick={() => setBreed('')} className="btn-close ms-2" style={{ fontSize: '0.6rem' }}></button>
                            </span>
                        )}
                    </div>

                    <div className="d-flex flex-wrap gap-2">
                        <select className="form-select form-select-sm rounded-pill px-3 border-light shadow-none" style={{ width: '140px', background: '#f8f9fa' }} value={breed} onChange={(e) => setBreed(e.target.value)}>
                            <option value="">All Breeds</option>
                            {breeds.map(b => <option key={b} value={b}>{b}</option>)}
                        </select>

                        <select className="form-select form-select-sm rounded-pill px-3 border-light shadow-none" style={{ width: '120px', background: '#f8f9fa' }} value={gender} onChange={(e) => setGender(e.target.value)}>
                            <option value="">Gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                        </select>

                        <select className="form-select form-select-sm rounded-pill px-3 border-light shadow-none" style={{ width: '120px', background: '#f8f9fa' }} value={age} onChange={(e) => setAge(e.target.value)}>
                            <option value="">Age</option>
                            <option value="Puppy">Puppy</option>
                            <option value="Kitten">Kitten</option>
                            <option value="Young">Young</option>
                            <option value="Adult">Adult</option>
                            <option value="Senior">Senior</option>
                        </select>
                    </div>
                </div>

                <div className="row g-4 mb-5">
                    {loading ? (
                        <div className="col-12 text-center py-5">
                            <div className="spinner-border text-primary" role="status"></div>
                        </div>
                    ) : pets.length === 0 ? (
                        <div className="col-12 text-center py-5 text-muted">
                            <i className="fa-solid fa-cat fa-3x mb-3"></i>
                            <h4>No pets available for adoption right now.</h4>
                            <p>Check back later for new furry friends!</p>
                        </div>
                    ) : (
                        pets.map((pet, idx) => (
                            <div className="col-md-6 col-lg-3 animate-on-load" style={{ animationDelay: `${idx * 0.1}s` }} key={pet.id}>
                                <ProductCard product={pet} isPet={true} />
                            </div>
                        ))
                    )}
                </div>
            </div>

            <style>{`
                .category-circle-wrapper {
                    width: 100px;
                    height: 100px;
                    position: relative;
                    transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                    cursor: pointer;
                }
                .category-circle-wrapper:hover, .category-circle-wrapper.active {
                    transform: scale(1.1);
                }
                .category-circle-border {
                    position: absolute;
                    top: -4px;
                    left: -4px;
                    right: -4px;
                    bottom: -4px;
                    border: 3px solid transparent;
                    border-radius: 50%;
                    transition: all 0.4s ease;
                    opacity: 0;
                }
                .category-circle-wrapper:hover .category-circle-border, .category-circle-wrapper.active .category-circle-border {
                    opacity: 1;
                }
                .category-circle-img {
                    width: 100%;
                    height: 100%;
                    border-radius: 50%;
                    overflow: hidden;
                    border: 3px solid white;
                }
                .category-circle-icon {
                    position: absolute;
                    bottom: 0;
                    right: 0;
                    width: 30px;
                    height: 30px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    font-size: 0.8rem;
                    border: 2px solid white;
                    transition: all 0.4s ease;
                    transform: scale(0);
                }
                .category-circle-wrapper:hover .category-circle-icon, .category-circle-wrapper.active .category-circle-icon {
                    transform: scale(1);
                }
                .cursor-pointer { cursor: pointer; }
            `}</style>
        </div>
    );
};

export default Adopt;

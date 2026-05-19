import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BlogService } from '../services/api';

const Blogs = () => {
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBlogs = async () => {
            try {
                const data = await BlogService.getAllBlogs();
                setBlogs(data);
            } catch (err) {
                console.error("Failed to fetch blogs", err);
            } finally {
                setLoading(false);
            }
        };
        fetchBlogs();
    }, []);

    return (
        <div style={{ background: '#f8f9ff', minHeight: '100vh', paddingTop: '50px', paddingBottom: '80px' }}>
            <div className="container">
                <div className="text-center mb-5 animate-on-load">
                    <span className="badge rounded-pill bg-primary bg-opacity-10 text-primary px-3 py-2 mb-3 fw-bold">Expert Advice</span>
                    <h1 className="display-4 fw-bold" style={{ color: '#2d2d3e' }}>Pet Care Blog</h1>
                    <p className="lead text-muted">Discover the best tips and tricks for keeping your pets happy and healthy.</p>
                </div>

                {loading ? (
                    <div className="text-center py-5">
                        <div className="spinner-border text-primary" role="status"></div>
                        <p className="mt-3 text-muted">Loading articles...</p>
                    </div>
                ) : blogs.length === 0 ? (
                    <div className="text-center py-5">
                        <h3>No blog posts found.</h3>
                    </div>
                ) : (
                    <div className="row g-4">
                        {blogs.map((blog, idx) => (
                            <div className="col-md-6 col-lg-4 animate-on-load" style={{ animationDelay: `${idx * 0.1}s` }} key={blog.id}>
                                <div className="card border-0 rounded-4 shadow-sm hover-float h-100 overflow-hidden bg-white">
                                    <div style={{ height: '220px', overflow: 'hidden' }}>
                                        <img 
                                            src={blog.image_url || 'https://images.unsplash.com/photo-1548191265-cc70d3d45ba1'} 
                                            alt={blog.title} 
                                            className="w-100 h-100" 
                                            style={{ objectFit: 'cover' }}
                                        />
                                    </div>
                                    <div className="card-body p-4 d-flex flex-column">
                                        <div className="d-flex align-items-center gap-2 mb-3">
                                            <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill px-3">{blog.category}</span>
                                            <span className="text-muted small"><i className="fa-regular fa-calendar me-1"></i> {new Date(blog.created_at).toLocaleDateString()}</span>
                                        </div>
                                        <h4 className="fw-bold mb-2 h5" style={{ color: '#2d2d3e', lineHeight: '1.4' }}>{blog.title}</h4>
                                        <p className="text-muted small mb-4">{blog.excerpt}</p>
                                        <Link to={`/blogs/${blog.id}`} className="mt-auto text-primary fw-bold text-decoration-none d-flex align-items-center">
                                            Read More <i className="fa-solid fa-arrow-right ms-2"></i>
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Blogs;

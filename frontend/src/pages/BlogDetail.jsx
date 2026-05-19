import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { BlogService } from '../services/api';

const BlogDetail = () => {
    const { id } = useParams();
    const [blog, setBlog] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBlog = async () => {
            try {
                const data = await BlogService.getBlogById(id);
                setBlog(data);
            } catch (err) {
                console.error("Failed to fetch blog details", err);
            } finally {
                setLoading(false);
            }
        };
        fetchBlog();
    }, [id]);

    if (loading) return (
        <div className="text-center py-5" style={{ minHeight: '80vh', paddingTop: '100px' }}>
            <div className="spinner-border text-primary" role="status"></div>
        </div>
    );

    if (!blog) return (
        <div className="text-center py-5" style={{ minHeight: '80vh', paddingTop: '100px' }}>
            <h2>Article not found.</h2>
            <Link to="/blogs" className="btn btn-primary mt-3">Back to Blog</Link>
        </div>
    );

    return (
        <div style={{ background: '#fff', minHeight: '100vh', paddingBottom: '80px' }}>
            {/* Header Image */}
            <div style={{ height: '450px', position: 'relative', overflow: 'hidden' }}>
                <img 
                    src={blog.image_url || 'https://images.unsplash.com/photo-1548191265-cc70d3d45ba1'} 
                    alt={blog.title} 
                    className="w-100 h-100" 
                    style={{ objectFit: 'cover' }}
                />
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'linear-gradient(transparent, rgba(0,0,0,0.7))', height: '150px' }}></div>
            </div>

            <div className="container" style={{ marginTop: '-80px', position: 'relative', zIndex: 10 }}>
                <div className="row justify-content-center">
                    <div className="col-lg-8">
                        <div className="bg-white rounded-4 shadow-lg p-4 p-md-5">
                            <nav aria-label="breadcrumb" className="mb-4">
                                <ol className="breadcrumb">
                                    <li className="breadcrumb-item"><Link to="/blogs" className="text-decoration-none">Blog</Link></li>
                                    <li className="breadcrumb-item active">{blog.category}</li>
                                </ol>
                            </nav>

                            <h1 className="display-4 fw-bold mb-4" style={{ color: '#2d2d3e' }}>{blog.title}</h1>
                            
                            <div className="d-flex align-items-center gap-4 mb-5 border-bottom pb-4 text-muted">
                                <div className="d-flex align-items-center gap-2">
                                    <div className="bg-primary bg-opacity-10 text-primary rounded-circle d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}>
                                        <i className="fa-solid fa-user"></i>
                                    </div>
                                    <span>{blog.author}</span>
                                </div>
                                <div className="d-flex align-items-center gap-2">
                                    <i className="fa-regular fa-calendar"></i>
                                    <span>{new Date(blog.created_at).toLocaleDateString()}</span>
                                </div>
                                <div className="d-flex align-items-center gap-2">
                                    <i className="fa-solid fa-tag"></i>
                                    <span>{blog.category}</span>
                                </div>
                            </div>

                            <div className="blog-content" style={{ fontSize: '1.15rem', lineHeight: '1.8', color: '#444' }}>
                                {blog.content.split('\n').map((para, i) => (
                                    <p key={i} className="mb-4">{para}</p>
                                ))}
                            </div>

                            <hr className="my-5" />
                            
                            <div className="bg-light p-4 rounded-4 d-flex align-items-center justify-content-between flex-wrap gap-3">
                                <div className="fw-bold text-dark">Share this article:</div>
                                <div className="d-flex gap-2">
                                    <button className="btn btn-white shadow-sm rounded-circle" style={{ width: '40px', height: '40px' }}><i className="fa-brands fa-facebook-f"></i></button>
                                    <button className="btn btn-white shadow-sm rounded-circle" style={{ width: '40px', height: '40px' }}><i className="fa-brands fa-twitter"></i></button>
                                    <button className="btn btn-white shadow-sm rounded-circle" style={{ width: '40px', height: '40px' }}><i className="fa-brands fa-whatsapp"></i></button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BlogDetail;

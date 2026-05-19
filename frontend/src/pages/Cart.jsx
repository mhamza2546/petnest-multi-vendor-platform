import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';

const Cart = () => {
    const { cart, removeFromCart, updateQuantity, cartTotal } = useContext(CartContext);

    return (
        <div style={{ background: '#f5f6fa', minHeight: '100vh', paddingTop: '40px' }}>
            <div className="container mb-5">
                <div className="text-center mb-5 animate-on-load">
                    <h1 className="display-4 fw-bold" style={{ color: 'var(--text-dark)' }}>Shopping Cart</h1>
                    <p className="lead text-muted">Review your items before checkout.</p>
                </div>

                <div className="row g-4">
                    <div className="col-lg-8">
                        <div className="bg-white p-4 rounded-4 shadow-sm h-100 animate-on-load">
                            <h4 className="fw-bold mb-4">Cart Items</h4>
                            {cart.length === 0 ? (
                                <div className="text-center py-5">
                                    <i className="fa-solid fa-cart-arrow-down fa-3x text-muted mb-3"></i>
                                    <h5 className="fw-bold">Your cart is empty!</h5>
                                    <p className="text-muted">Looks like you haven't added anything to your cart yet.</p>
                                    <Link to="/shop" className="btn btn-premium rounded-pill px-4 mt-2">Continue Shopping</Link>
                                </div>
                            ) : (
                                <div className="table-responsive">
                                    <table className="table align-middle">
                                        <thead>
                                            <tr className="text-muted small text-uppercase">
                                                <th>Product</th>
                                                <th>Price</th>
                                                <th>Quantity</th>
                                                <th>Total</th>
                                                <th></th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {cart.map(item => (
                                                <tr key={item.id}>
                                                    <td>
                                                        <div className="d-flex align-items-center gap-3">
                                                            <img src={item.image_url} alt={item.name} className="rounded" style={{ width: '60px', height: '60px', objectFit: 'cover' }} />
                                                            <span className="fw-bold">{item.name}</span>
                                                        </div>
                                                    </td>
                                                    <td className="fw-bold text-muted">${Number(item.price).toFixed(2)}</td>
                                                    <td>
                                                            <div className="d-flex align-items-center">
                                                                <button className="btn btn-sm btn-light border rounded-start" onClick={() => updateQuantity(item.id, item.quantity - 1)}>-</button>
                                                                <input type="text" className="form-control form-control-sm text-center border-0 bg-light" style={{ width: '40px' }} value={item.quantity} readOnly title={`Max available: ${item.stock}`} />
                                                                <button className="btn btn-sm btn-light border rounded-end" disabled={item.quantity >= item.stock} onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                                                            </div>
                                                            {item.quantity >= item.stock && <small className="text-danger d-block mt-1" style={{ fontSize: '0.7rem' }}>Max stock reached</small>}
                                                    </td>
                                                    <td className="fw-bold" style={{ color: 'var(--primary)' }}>${(item.price * item.quantity).toFixed(2)}</td>
                                                    <td className="text-end">
                                                        <button className="btn btn-light rounded-circle shadow-sm" onClick={() => removeFromCart(item.id)}>
                                                            <i className="fa-solid fa-trash text-danger"></i>
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="col-lg-4">
                        <div className="bg-white p-4 rounded-4 shadow-sm animate-on-load" style={{ animationDelay: '0.1s' }}>
                            <h4 className="fw-bold mb-4">Order Summary</h4>
                            <div className="d-flex justify-content-between mb-3 text-muted">
                                <span>Subtotal</span>
                                <span>${cartTotal.toFixed(2)}</span>
                            </div>
                            <div className="d-flex justify-content-between mb-3 text-muted">
                                <span>Shipping</span>
                                <span>{cartTotal > 0 ? '$5.00' : '$0.00'}</span>
                            </div>
                            <hr />
                            <div className="d-flex justify-content-between mb-4 mt-3">
                                <span className="fw-bold fs-5">Total</span>
                                <span className="fw-bold fs-5" style={{ color: 'var(--primary)' }}>${cartTotal > 0 ? (cartTotal + 5).toFixed(2) : '0.00'}</span>
                            </div>
                            {cart.length > 0 ? (
                                <Link to="/checkout" className="btn btn-premium rounded-pill w-100 py-2 fw-bold shadow-sm">
                                    Proceed to Checkout <i className="fa-solid fa-arrow-right ms-2"></i>
                                </Link>
                            ) : (
                                <button className="btn btn-secondary rounded-pill w-100 py-2 fw-bold" disabled>
                                    Proceed to Checkout
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Cart;

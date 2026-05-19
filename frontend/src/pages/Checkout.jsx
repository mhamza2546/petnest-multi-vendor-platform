import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AppContext } from '../context/AppContext';
import { OrderService } from '../services/api';

const Checkout = () => {
    const { cart, cartTotal, clearCart } = useContext(CartContext);
    const { user } = useContext(AppContext);
    const navigate = useNavigate();

    const [paymentMethod, setPaymentMethod] = useState('card');
    const [submitting, setSubmitting] = useState(false);

    // Redirect if cart empty
    if (cart.length === 0) {
        return (
            <div className="container py-5 text-center mt-5">
                <h3>Your cart is empty</h3>
                <button onClick={() => navigate('/shop')} className="btn btn-primary mt-3">Go to Shop</button>
            </div>
        );
    }

    const total = cartTotal + 5; // adding $5 shipping

    const handleCheckout = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            // Fake processing delay for realistic UX
            await new Promise(resolve => setTimeout(resolve, 1500));

            // Call backend API to save order
            await OrderService.createOrder({
                cartItems: cart,
                totalAmount: total,
                paymentMethod
            });

            // Success
            clearCart();
            const msg = paymentMethod === 'cod' 
                ? 'Order Placed Successfully! Please keep cash ready at delivery.' 
                : 'Payment Successful! Thank you for your order.';
            alert(msg);
            navigate('/my-orders');
        } catch (err) {
            console.error("Order error:", err);
            alert(`Checkout failed: ${err.message || 'Unknown error'}`);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div style={{ background: '#f5f6fa', minHeight: '100vh', paddingTop: '40px' }}>
            <div className="container mb-5">
                <div className="text-center mb-5 animate-on-load">
                    <h1 className="display-4 fw-bold" style={{ color: 'var(--text-dark)' }}>Checkout</h1>
                    <p className="lead text-muted">Complete your purchase securely.</p>
                </div>

                <div className="row g-4">
                    <div className="col-lg-8 animate-on-load">
                        <div className="bg-white p-4 p-md-5 rounded-4 shadow-sm">
                            <h4 className="fw-bold mb-4 border-bottom pb-3">Shipping Details</h4>
                            <form id="checkoutForm" onSubmit={handleCheckout}>
                                <div className="row g-3 mb-5">
                                    <div className="col-md-6">
                                        <label className="form-label small fw-bold">First Name</label>
                                        <input type="text" className="form-control rounded-pill px-3" required defaultValue={user ? user.name.split(' ')[0] : ''} />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label small fw-bold">Last Name</label>
                                        <input type="text" className="form-control rounded-pill px-3" required defaultValue={user ? user.name.split(' ').slice(1).join(' ') : ''} />
                                    </div>
                                    <div className="col-12">
                                        <label className="form-label small fw-bold">Street Address</label>
                                        <input type="text" className="form-control rounded-pill px-3" required />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label small fw-bold">City</label>
                                        <input type="text" className="form-control rounded-pill px-3" required />
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label small fw-bold">Postal Code</label>
                                        <input type="text" className="form-control rounded-pill px-3" required />
                                    </div>
                                </div>

                                <h4 className="fw-bold mb-4 border-bottom pb-3">Payment Method</h4>

                                <div className="d-flex gap-3 mb-4">
                                    <div
                                        className={`p-3 border rounded-3 text-center flex-fill cursor-pointer ${paymentMethod === 'card' ? 'border-primary bg-primary bg-opacity-10' : ''}`}
                                        style={{ cursor: 'pointer', transition: '0.2s' }}
                                        onClick={() => setPaymentMethod('card')}
                                    >
                                        <i className="fa-brands fa-cc-stripe fa-2x mb-2" style={{ color: '#635BFF' }}></i>
                                        <div className="fw-bold small">Credit Card</div>
                                    </div>
                                    <div
                                        className={`p-3 border rounded-3 text-center flex-fill cursor-pointer ${paymentMethod === 'cod' ? 'border-primary bg-primary bg-opacity-10' : ''}`}
                                        style={{ cursor: 'pointer', transition: '0.2s' }}
                                        onClick={() => setPaymentMethod('cod')}
                                    >
                                        <i className="fa-solid fa-money-bill-wave fa-2x mb-2 text-success"></i>
                                        <div className="fw-bold small">Cash on Delivery</div>
                                    </div>
                                </div>

                                {paymentMethod === 'card' && (
                                    <div className="bg-light p-4 rounded-4 mb-4 position-relative overflow-hidden">
                                        <div className="position-absolute opacity-10" style={{ right: '-20px', top: '-20px' }}>
                                            <i className="fa-brands fa-stripe fa-10x"></i>
                                        </div>
                                        <label className="form-label small fw-bold">Card Number</label>
                                        <div className="input-group mb-3">
                                            <span className="input-group-text bg-white border-end-0 rounded-start-pill px-3"><i className="fa-regular fa-credit-card text-muted"></i></span>
                                            <input type="text" className="form-control border-start-0 rounded-end-pill px-0" placeholder="0000 0000 0000 0000" maxLength="19" required />
                                        </div>
                                        <div className="row g-3">
                                            <div className="col-6">
                                                <label className="form-label small fw-bold">Expiry Date</label>
                                                <input type="text" className="form-control rounded-pill px-3 text-center" placeholder="MM/YY" maxLength="5" required />
                                            </div>
                                            <div className="col-6">
                                                <label className="form-label small fw-bold">CVC</label>
                                                <input type="text" className="form-control rounded-pill px-3 text-center" placeholder="123" maxLength="4" required />
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </form>
                        </div>
                    </div>

                    <div className="col-lg-4 animate-on-load" style={{ animationDelay: '0.1s' }}>
                        <div className="bg-white p-4 rounded-4 shadow-sm mb-4">
                            <h4 className="fw-bold mb-4">Order Summary</h4>
                            <div className="d-flex flex-column gap-3 mb-4 max-h-300 overflow-auto">
                                {cart.map(item => (
                                    <div key={item.id} className="d-flex justify-content-between align-items-center">
                                        <div className="d-flex align-items-center gap-2">
                                            <img src={item.image_url} alt={item.name} className="rounded" style={{ width: '40px', height: '40px', objectFit: 'cover' }} />
                                            <div>
                                                <div className="fw-bold small text-truncate" style={{ maxWidth: '150px' }}>{item.name}</div>
                                                <div className="text-muted" style={{ fontSize: '0.75rem' }}>Qty: {item.quantity}</div>
                                            </div>
                                        </div>
                                        <div className="fw-bold small">${(item.price * item.quantity).toFixed(2)}</div>
                                    </div>
                                ))}
                            </div>
                            <hr />
                            <div className="d-flex justify-content-between mb-2 text-muted"><span>Subtotal</span><span>${cartTotal.toFixed(2)}</span></div>
                            <div className="d-flex justify-content-between mb-3 text-muted"><span>Shipping</span><span>$5.00</span></div>
                            <div className="d-flex justify-content-between mb-4 mt-2">
                                <span className="fw-bold fs-5">Total</span>
                                <span className="fw-bold fs-5" style={{ color: 'var(--primary)' }}>${total.toFixed(2)}</span>
                            </div>

                            {!user && (
                                <div className="alert alert-warning py-2 small mb-4">
                                    <i className="fa-solid fa-circle-exclamation me-2"></i>
                                    Please <a href="/login" className="fw-bold text-dark">Log In</a> to track your order.
                                </div>
                            )}

                            <button
                                type="submit"
                                form="checkoutForm"
                                className="btn btn-premium rounded-pill w-100 py-3 fw-bold fs-5 shadow"
                                disabled={submitting || (!user && false)}
                            >
                                {submitting ? <span className="spinner-border spinner-border-sm me-2"></span> : <i className="fa-solid fa-lock me-2"></i>}
                                {submitting ? 'Processing...' : (paymentMethod === 'cod' ? `Confirm Order ($${total.toFixed(2)})` : `Pay $${total.toFixed(2)}`)}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Checkout;

import React, { useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { FiCheckCircle, FiShoppingBag, FiUser } from 'react-icons/fi';
import './ThankYou.css';

const ThankYou = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { orderId } = location.state || {};

  useEffect(() => {
    // If someone tries to access this page directly without an orderId, redirect them
    if (!orderId) {
      navigate('/shop');
    }
    // Scroll to top on mount
    window.scrollTo(0, 0);
  }, [orderId, navigate]);

  if (!orderId) return null;

  return (
    <div className="thank-you-page container fade-in">
      <div className="thank-you-container">
        <FiCheckCircle className="thank-you-success-icon" />
        <h1 className="thank-you-title">Thank You!</h1>
        <p className="thank-you-message">
          Your order has been placed successfully. We are now processing it and will notify you soon!
        </p>
        
        <div className="order-id-box card">
          <span className="order-id-label">Registration ID / Order ID</span>
          <span className="order-id-value">{orderId}</span>
        </div>
        
        <div className="thank-you-actions">
          <Link to="/shop">
            <button className="btn-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
              <FiShoppingBag /> Continue Shopping
            </button>
          </Link>
          <Link to="/profile">
            <button className="btn-secondary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
              <FiUser /> View My Orders
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ThankYou;

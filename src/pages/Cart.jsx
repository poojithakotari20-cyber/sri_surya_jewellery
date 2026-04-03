import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiTrash2, FiArrowLeft } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import './Cart.css';

const Cart = () => {
  const { cart, removeFromCart, updateQuantity, getCartTotal } = useCart();
  const navigate = useNavigate();

  if (cart.length === 0) {
    return (
      <div className="cart-empty container mt-3 mb-3 text-center fade-in">
        <h2>Your Cart is Empty</h2>
        <p className="mb-2">Looks like you haven't added any elegant pieces yet.</p>
        <Link to="/shop" className="btn-primary">Continue Shopping</Link>
      </div>
    );
  }

  return (
    <div className="cart-page container mt-3 mb-3 fade-in">
      <h1 className="mb-2">Shopping Cart</h1>
      
      <div className="cart-content">
        <div className="cart-items">
          <div className="cart-items-header">
            <span>Product</span>
            <span>Quantity</span>
            <span>Total</span>
          </div>
          
          {cart.map(item => (
            <div key={item.id} className="cart-item">
              <div className="cart-item-product">
                <img src={item.imageUrl} alt={item.name} />
                <div>
                  <h3>{item.name}</h3>
                  <p>₹{Number(item.price).toLocaleString('en-IN')}</p>
                </div>
              </div>
              
              <div className="cart-item-quantity">
                <button aria-label="decrease" onClick={() => updateQuantity(item.id, item.quantity - 1)}>-</button>
                <span>{item.quantity}</span>
                <button aria-label="increase" onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
              </div>
              
              <div className="cart-item-total">
                <p>₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                <button 
                  className="remove-btn" 
                  onClick={() => removeFromCart(item.id)}
                  aria-label="Remove item"
                >
                  <FiTrash2 />
                </button>
              </div>
            </div>
          ))}
          
          <div className="cart-actions mt-2">
            <Link to="/shop" className="btn-secondary" style={{ display: 'inline-flex', alignItems: 'center' }}>
              <FiArrowLeft className="me-2" /> Continue Shopping
            </Link>
          </div>
        </div>
        
        <div className="cart-summary">
          <h3>Order Summary</h3>
          <div className="summary-row">
            <span>Subtotal</span>
            <span>₹{getCartTotal().toLocaleString('en-IN')}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span>Free</span>
          </div>
          <div className="summary-total mt-2 mb-2">
            <span>Total</span>
            <span>₹{getCartTotal().toLocaleString('en-IN')}</span>
          </div>
          <button 
            className="btn-primary" 
            style={{ width: '100%' }}
            onClick={() => navigate('/checkout')}
          >
            Proceed to Checkout
          </button>
          <div className="secure-checkout mt-1">
            <p className="text-center" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              🔒 Secure Checkout with Razorpay
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;

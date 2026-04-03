import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiShoppingCart } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import Toast from './Toast';
import './ProductCard.css';

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const { addToCart, cart } = useCart();
  const { currentUser } = useAuth();
  
  const isAdded = cart.some(item => item.id === product.id);

  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');

  const handleCardClick = () => {
    if (product.isOutOfStock) return;
    navigate(`/product/${product.id}`);
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.isOutOfStock) return;
    
    if (!currentUser) {
      setToastMessage("Please login to add pieces to your cart.");
      setToastType('info');
      setShowToast(true);
      setTimeout(() => navigate('/login'), 1500);
      return;
    }
    addToCart(product, 1);
  };

  const hasDiscount = Boolean(product.originalPrice && Number(product.originalPrice) > Number(product.price));
  const discountPercent = hasDiscount ? Math.round(((Number(product.originalPrice) - Number(product.price)) / Number(product.originalPrice)) * 100) : 0;

  return (
    <div className={`product-card fade-in ${product.isOutOfStock ? 'out-of-stock' : ''}`} onClick={handleCardClick}>
      <div className="product-image-container">
        <img 
          src={product.imageUrl || 'https://images.unsplash.com/photo-1599643478524-fb66f70d00ea?auto=format&fit=crop&q=80'} 
          alt={product.name} 
          className="product-image"
        />
        {product.isOutOfStock && (
          <div className="sold-out-overlay">
            <span>SOLD OUT</span>
          </div>
        )}
      </div>
      <div className="product-info">
        <h3 className="product-brand desktop-hidden">{product.name.split(' ')[0]}</h3>
        <p className="product-title">{product.name}</p>
        
        <div className="product-price-row">
          <span className="price-bold">₹{Number(product.price).toLocaleString('en-IN')}</span>
          {hasDiscount && (
            <>
              <span className="price-strikethrough">₹{Number(product.originalPrice).toLocaleString('en-IN')}</span>
              <span className="price-discount">{discountPercent}% OFF</span>
            </>
          )}
        </div>

        <div className="product-actions desktop-only-flex mt-1">
          <button 
            className={`btn-primary product-add-btn ${isAdded ? 'added' : ''}`}
            onClick={handleAddToCart}
            disabled={isAdded || product.isOutOfStock}
            aria-label={product.isOutOfStock ? "Out of Stock" : (isAdded ? "Added to Cart" : "Add to Cart")}
            style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
          >
            <FiShoppingCart className="me-2" style={{ marginRight: '0.5rem' }} /> 
            {isAdded ? 'Added to Cart' : 'Add to Cart'}
          </button>
        </div>
      </div>
      {showToast && <Toast message={toastMessage} type={toastType} onClose={() => setShowToast(false)} />}
    </div>
  );
};

export default ProductCard;

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiShoppingCart } from 'react-icons/fi';
import { db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import Toast from '../components/Toast';
import './ProductDetails.css';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const { addToCart, cart } = useCart();
  const { currentUser } = useAuth();
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');
  
  const isAdded = product && cart.some(item => item.id === product.id);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const docRef = doc(db, 'products', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProduct({ id: docSnap.id, ...docSnap.data() });
        } else {
          console.log("No such document!");
        }
      } catch (error) {
        console.error("Error fetching product:", error);
      }
      setLoading(false);
    };

    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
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

  if (loading) {
    return <div className="container mt-3 text-center fade-in"><p>Loading exquisite details...</p></div>;
  }

  if (!product) {
    return <div className="container mt-3 text-center fade-in"><p>Product not found.</p></div>;
  }

  const hasDiscount = Boolean(product.originalPrice && Number(product.originalPrice) > Number(product.price));
  const discountPercent = hasDiscount ? Math.round(((Number(product.originalPrice) - Number(product.price)) / Number(product.originalPrice)) * 100) : 0;

  return (
    <div className={`product-details-page container mt-3 mb-3 fade-in ${product.isOutOfStock ? 'is-out-of-stock' : ''}`}>
      <div className="product-details-grid card">
        <div className="product-image-large" style={{ position: 'relative' }}>
          <img 
            src={product.imageUrl || 'https://images.unsplash.com/photo-1599643478524-fb66f70d00ea?auto=format&fit=crop&q=80'} 
            alt={product.name} 
          />
          {product.isOutOfStock && (
            <div className="sold-out-overlay">
              <span>SOLD OUT</span>
            </div>
          )}
        </div>
        <div className="product-info-detailed">
          <span className="product-category">{product.category}</span>
          <h1>{product.name}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
            <p className="price" style={{ margin: 0, fontSize: '1.8rem', color: 'var(--primary)', opacity: product.isOutOfStock ? 0.6 : 1 }}>₹{Number(product.price).toLocaleString('en-IN')}</p>
            {hasDiscount && !product.isOutOfStock && (
              <>
                <span style={{ textDecoration: 'line-through', color: 'var(--text-secondary)', fontSize: '1.2rem' }}>
                  ₹{Number(product.originalPrice).toLocaleString('en-IN')}
                </span>
                <span style={{ backgroundColor: '#fee2e2', color: '#b91c1c', padding: '0.3rem 0.6rem', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem', fontWeight: 'bold' }}>
                  {discountPercent}% OFF
                </span>
              </>
            )}
          </div>
          
          <div className="description">
            <h3>Description</h3>
            <p>{product.description || 'Experience the timeless elegance of this beautifully crafted piece. Perfect for any occasion.'}</p>
          </div>
          
          <button 
            className={`btn-primary w-100 ${product.isOutOfStock ? 'btn-disabled' : (isAdded ? 'added' : '')}`}
            onClick={handleAddToCart}
            disabled={product.isOutOfStock || isAdded}
            style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '1rem' }}
          >
            <FiShoppingCart className="me-2" style={{ marginRight: '0.5rem' }} /> 
            {product.isOutOfStock ? 'Currently Out of Stock' : (isAdded ? 'Added to Cart' : 'Add to Cart')}
          </button>
          {showToast && <Toast message={toastMessage} type={toastType} onClose={() => setShowToast(false)} />}
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;

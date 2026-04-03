import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';
import Toast from '../components/Toast';

const Checkout = () => {
  const { cart, getCartTotal, clearCart } = useCart();
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: ''
  });

  if (cart.length === 0 && !loading) {
    navigate('/shop');
    return null;
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const codFee = paymentMethod === 'cod' ? 10 : 0;
  const finalTotal = getCartTotal() + codFee;

  const handlePayment = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const orderData = {
        userId: currentUser ? currentUser.uid : 'guest',
        userEmail: currentUser ? currentUser.email : 'guest',
        customerInfo: formData,
        items: cart,
        totalAmount: finalTotal,
        paymentMethod: paymentMethod,
        date: new Date().toISOString(),
        status: 'Processing',
        paymentId: paymentMethod === 'razorpay' ? 'dummy_razorpay_' + Math.random().toString(36).substr(2, 9) : 'COD'
      };
      
      const docRef = await addDoc(collection(db, 'orders'), orderData);
      
      clearCart();
      // Navigate immediately to Thank You page
      navigate('/thank-you', { state: { orderId: docRef.id } });
    } catch (error) {
      console.error("Error creating order", error);
      setToastMessage("Failed to create order. Please try again.");
      setToastType('error');
      setShowToast(true);
      setLoading(false);
    }
  };

  return (
    <div className="checkout-page container mt-3 mb-3 fade-in">
      <h1 className="text-center mb-2">Checkout</h1>
      
      <div className="cart-content">
        <div className="checkout-form card">
          <h3 className="card-title">Shipping Details</h3>
          <form onSubmit={handlePayment} style={{ display: 'grid', gap: '1rem' }}>
            
            <div className="form-row">
              <input type="text" name="name" placeholder="Full Name" required value={formData.name} onChange={handleInputChange} />
              <input type="email" name="email" placeholder="Email Address" required value={formData.email} onChange={handleInputChange} />
            </div>
            
            <input type="tel" name="phone" placeholder="Phone Number" required value={formData.phone} onChange={handleInputChange} />
            
            <textarea name="address" placeholder="Full Address" required value={formData.address} onChange={handleInputChange} rows="3"></textarea>
            
            <div className="form-row-3">
              <input type="text" name="city" placeholder="City" required value={formData.city} onChange={handleInputChange} />
              <input type="text" name="state" placeholder="State" required value={formData.state} onChange={handleInputChange} />
              <input type="text" name="pincode" placeholder="Pincode" required value={formData.pincode} onChange={handleInputChange} />
            </div>
            
            <h3 className="card-title mt-2 mb-1">Payment Method</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', padding: '1rem', border: '1px solid var(--gray)', borderRadius: 'var(--radius-sm)' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', cursor: 'pointer' }}>
                <input 
                  type="radio" 
                  name="paymentMethod" 
                  value="razorpay" 
                  checked={paymentMethod === 'razorpay'} 
                  onChange={() => setPaymentMethod('razorpay')}
                  style={{ width: '18px', height: '18px' }}
                />
                Online Payment (Razorpay)
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', cursor: 'pointer' }}>
                <input 
                  type="radio" 
                  name="paymentMethod" 
                  value="cod" 
                  checked={paymentMethod === 'cod'} 
                  onChange={() => setPaymentMethod('cod')}
                  style={{ width: '18px', height: '18px' }}
                />
                Cash on Delivery (+₹10)
              </label>
            </div>
            
            <button type="submit" className="btn-primary mt-2" disabled={loading} style={{ width: '100%' }}>
              {loading ? 'Processing Order...' : `Pay ₹${finalTotal.toLocaleString('en-IN')} ${paymentMethod === 'cod' ? '(COD)' : ''}`}
            </button>
          </form>
        </div>
        
        <div className="cart-summary card" style={{ alignSelf: 'start' }}>
          <h3 className="card-title">Order Summary</h3>
          <div className="summary-items mb-2" style={{ maxHeight: '300px', overflowY: 'auto' }}>
            {cart.map(item => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.8rem', fontSize: '0.9rem' }}>
                <span style={{ paddingRight: '1rem' }}>{item.quantity}x {item.name}</span>
                <span style={{ fontWeight: '600' }}>₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>
          <div className="summary-row" style={{ borderTop: '1px solid var(--gray)', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between' }}>
            <span>Subtotal</span>
            <span>₹{getCartTotal().toLocaleString('en-IN')}</span>
          </div>
          <div className="summary-row" style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}>
            <span>Shipping</span>
            <span>Free</span>
          </div>
          {paymentMethod === 'cod' && (
            <div className="summary-row" style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', color: 'var(--secondary)' }}>
              <span>COD Handling Fee</span>
              <span>₹10</span>
            </div>
          )}
          <div className="summary-total mt-1 mb-1" style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--gray)', paddingTop: '1rem', marginTop: '1rem', fontWeight: 'bold', fontSize: '1.2rem', color: 'var(--primary)' }}>
            <span>Final Total</span>
            <span>₹{finalTotal.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>
      {showToast && <Toast message={toastMessage} type={toastType} onClose={() => setShowToast(false)} />}
    </div>
  );
};

export default Checkout;

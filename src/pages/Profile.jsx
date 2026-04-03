import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { db } from '../firebase';
import { collection, query, where, getDocs, updateDoc, doc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import Toast from '../components/Toast';
import ConfirmModal from '../components/ConfirmModal';
import './Profile.css';

const Profile = () => {
  const { currentUser, logout, isAdmin } = useAuth();
  const { isDarkMode, toggleDarkMode } = useTheme();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');
  
  const [showConfirm, setShowConfirm] = useState(false);
  const [confirmMessage, setConfirmMessage] = useState('');
  const [orderToCancel, setOrderToCancel] = useState(null);

  useEffect(() => {
    if (!currentUser) return;

    const fetchOrders = async () => {
      setLoading(true);
      try {
        // Securely fetch orders placed by this specific authenticated account ID
        const q = query(collection(db, 'orders'), where('userId', '==', currentUser.uid));
        const querySnapshot = await getDocs(q);
        const ordersData = querySnapshot.docs.map(docSnap => ({
          id: docSnap.id,
          ...docSnap.data()
        }));
        // Sort by date descending
        ordersData.sort((a, b) => new Date(b.date) - new Date(a.date));
        setOrders(ordersData);
      } catch (error) {
        console.error("Error fetching orders", error);
      }
      setLoading(false);
    };

    fetchOrders();
  }, [currentUser]);

  const handleCancelRequest = (orderId) => {
    setOrderToCancel(orderId);
    setConfirmMessage('Are you sure you want to cancel this order?');
    setShowConfirm(true);
  };

  const executeCancelOrder = async () => {
    setShowConfirm(false);
    if (!orderToCancel) return;
    try {
      const orderRef = doc(db, 'orders', orderToCancel);
      await updateDoc(orderRef, { status: 'Cancelled' });
      setOrders(orders.map(o => o.id === orderToCancel ? { ...o, status: 'Cancelled' } : o));
      setToastMessage("Order cancelled successfully!");
      setToastType("success");
      setShowToast(true);
    } catch (error) {
      console.error("Error cancelling order", error);
      setToastMessage("Failed to cancel order. Please try again.");
      setToastType("error");
      setShowToast(true);
    }
    setOrderToCancel(null);
  };

  if (!currentUser) {
    return (
      <div className="container mt-3 mb-3 text-center fade-in card" style={{ maxWidth: '500px', margin: '3rem auto' }}>
        <h2 className="mb-1">Please Login</h2>
        <p className="mb-2">You need to be logged in to view your profile.</p>
        <button className="btn-primary" onClick={() => navigate('/login')}>Go to Login</button>
      </div>
    );
  }

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error("Failed to log out", error);
    }
  };

  return (
    <div className="profile-page container mt-3 mb-3 fade-in">
      <h1 className="mb-2">My Account</h1>
      
      <div className="profile-layout">
        <aside className="profile-sidebar card">
          <div className="user-avatar-section">
            <div className="user-avatar">
              {currentUser.email.charAt(0).toUpperCase()}
            </div>
            <h3 className="user-email">{currentUser.email}</h3>
          </div>
          
          <ul className="profile-nav">
            <li>
              <button 
                className={`profile-nav-btn ${activeTab === 'profile' ? 'active' : ''}`}
                onClick={() => setActiveTab('profile')}
              >
                Profile Info
              </button>
            </li>
            <li>
              <button 
                className={`profile-nav-btn ${activeTab === 'orders' ? 'active' : ''}`}
                onClick={() => setActiveTab('orders')}
              >
                My Orders
              </button>
            </li>
            {isAdmin && (
              <li>
                <button 
                  className="profile-nav-btn admin-link"
                  onClick={() => navigate('/admin')}
                >
                  Admin Dashboard
                </button>
              </li>
            )}
            <li className="theme-toggle-li">
              <div className="theme-toggle-container">
                <span className="theme-label">Theme</span>
                <button 
                  className={`theme-toggle-btn ${isDarkMode ? 'dark-active' : ''}`} 
                  onClick={toggleDarkMode}
                  aria-label="Toggle dark mode"
                >
                  <div className="toggle-circle"></div>
                </button>
              </div>
            </li>
            <li className="logout-li">
              <button className="profile-nav-btn logout-btn" onClick={handleLogout}>
                Logout
              </button>
            </li>
          </ul>
        </aside>
        
        <div className="profile-content card">
          {activeTab === 'profile' && (
            <div className="fade-in">
              <h2 className="card-title">Profile Information</h2>
              <div className="form-group-wrapper">
                <div className="mb-1">
                  <label>Email Address</label>
                  <input type="text" value={currentUser.email} disabled />
                </div>
                <div className="mb-1">
                  <label>User ID</label>
                  <input type="text" value={currentUser.uid} disabled />
                </div>
              </div>
            </div>
          )}
          
          {activeTab === 'orders' && (
            <div className="fade-in">
              <h2 className="card-title">My Orders</h2>
              {loading ? (
                <p>Loading orders...</p>
              ) : orders.length === 0 ? (
                <div className="empty-state">
                  <p className="mb-1">You haven't placed any orders yet.</p>
                  <button className="btn-primary" onClick={() => navigate('/shop')}>Start Shopping</button>
                </div>
              ) : (
                <div className="orders-list">
                  {orders.map(order => (
                    <div key={order.id} className="order-card">
                      <div className="order-card-header">
                        <div className="order-card-info">
                          <p className="order-id">Order #{order.id.substring(0, 8)}</p>
                          <p className="order-date">{new Date(order.date).toLocaleDateString()}</p>
                        </div>
                        <div className="order-card-amount">
                          <p className="amount">₹{order.totalAmount.toLocaleString('en-IN')}</p>
                          <span className="status-badge" style={{
                            backgroundColor: order.status === 'Cancelled' ? '#fee2e2' : order.status === 'Delivered' ? '#dcfce7' : 'var(--accent)',
                            color: order.status === 'Cancelled' ? '#b91c1c' : order.status === 'Delivered' ? '#15803d' : 'var(--dark)'
                          }}>
                            {order.status || 'Processing'}
                          </span>
                        </div>
                      </div>
                      
                      <div className="order-items">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="order-item">
                            <img src={item.imageUrl} alt={item.name} className="order-item-img" />
                            <div className="order-item-details">
                              <p className="order-item-name">{item.name}</p>
                              <p className="order-item-qty">Qty: {item.quantity}</p>
                            </div>
                            <p className="order-item-price">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                          </div>
                        ))}
                      </div>
                      
                      {order.status === 'Processing' && (
                        <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--gray-light)', textAlign: 'right' }}>
                          <button 
                            onClick={() => handleCancelRequest(order.id)} 
                            style={{ background: 'none', color: '#d32f2f', fontWeight: '500', padding: '0.5rem 1rem', border: '1px solid #d32f2f', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}
                          >
                            Cancel Order
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      {showToast && <Toast message={toastMessage} type={toastType} onClose={() => setShowToast(false)} />}
      {showConfirm && (
        <ConfirmModal 
          message={confirmMessage} 
          onConfirm={executeCancelOrder} 
          onCancel={() => setShowConfirm(false)} 
        />
      )}
    </div>
  );
};

export default Profile;

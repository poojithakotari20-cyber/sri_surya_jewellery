import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import Toast from '../components/Toast';
import ConfirmModal from '../components/ConfirmModal';
import './Admin.css';

const Admin = () => {
  const { currentUser, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [editingId, setEditingId] = useState(null);
  
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');

  const [confirmConfig, setConfirmConfig] = useState({
    show: false,
    message: '',
    onConfirm: () => {}
  });

  const showToastMsg = (msg, type = 'success') => {
    setToastMessage(msg);
    setToastType(type);
    setShowToast(true);
  };
  
  const initialProductState = {
    name: '', originalPrice: '', price: '', category: 'necklaces', description: '', imageUrl: '', isOutOfStock: false
  };
  const [productForm, setProductForm] = useState(initialProductState);

  useEffect(() => {
    if (!currentUser || !isAdmin) {
      navigate('/login');
      return;
    }
    
    fetchProducts();
    fetchOrders();
  }, [currentUser, isAdmin, navigate]);

  const fetchProducts = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'products'));
      setProducts(querySnapshot.docs.map(docSnap => ({ id: docSnap.id, ...docSnap.data() })));
    } catch (error) {
      console.error("Error fetching products", error);
    }
  };

  const fetchOrders = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'orders'));
      const ordersData = querySnapshot.docs.map(docSnap => ({ id: docSnap.id, ...docSnap.data() }));
      ordersData.sort((a, b) => new Date(b.date) - new Date(a.date));
      setOrders(ordersData);
    } catch (error) {
      console.error("Error fetching orders", error);
    }
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    try {
      const productData = {
        ...productForm,
        originalPrice: Number(productForm.originalPrice),
        price: Number(productForm.price),
        isOutOfStock: Boolean(productForm.isOutOfStock)
      };

      if (editingId) {
        await updateDoc(doc(db, 'products', editingId), productData);
        showToastMsg('Product updated successfully!');
      } else {
        await addDoc(collection(db, 'products'), productData);
        showToastMsg('Product added successfully!');
      }
      
      setProductForm(initialProductState);
      setEditingId(null);
      fetchProducts();
    } catch (error) {
      console.error("Error saving product", error);
      showToastMsg('Failed to save product', 'error');
    }
  };

  const handleEditClick = (product) => {
    setProductForm({
      name: product.name || '',
      originalPrice: product.originalPrice || '',
      price: product.price || '',
      category: product.category || 'necklaces',
      description: product.description || '',
      imageUrl: product.imageUrl || '',
      isOutOfStock: product.isOutOfStock || false
    });
    setEditingId(product.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setProductForm(initialProductState);
    setEditingId(null);
  };

  const handleDeleteProduct = (id) => {
    setConfirmConfig({
      show: true,
      message: 'Are you sure you want to delete this product?',
      onConfirm: async () => {
        setConfirmConfig(prev => ({ ...prev, show: false }));
        try {
          await deleteDoc(doc(db, 'products', id));
          fetchProducts();
          showToastMsg('Product deleted successfully!');
        } catch (error) {
          console.error("Error deleting product", error);
          showToastMsg('Failed to delete product', 'error');
        }
      }
    });
  };

  const handleOrderStatusChange = async (orderId, newStatus) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), { status: newStatus });
      setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      showToastMsg(`Order status updated to ${newStatus}`);
    } catch (error) {
      console.error("Error updating order status", error);
      showToastMsg('Failed to update status', 'error');
    }
  };

  const handleDeleteOrder = (orderId) => {
    setConfirmConfig({
      show: true,
      message: 'Are you sure you want to permanently delete this cancelled order?',
      onConfirm: async () => {
        setConfirmConfig(prev => ({ ...prev, show: false }));
        try {
          await deleteDoc(doc(db, 'orders', orderId));
          setOrders(orders.filter(o => o.id !== orderId));
          showToastMsg('Order deleted successfully.');
        } catch (error) {
          console.error("Error deleting order", error);
          showToastMsg("Failed to delete order", 'error');
        }
      }
    });
  };

  if (!isAdmin) return null;

  const totalRevenue = orders.reduce((sum, order) => {
    return order.status !== 'Cancelled' ? sum + (order.totalAmount || 0) : sum;
  }, 0);

  return (
    <div className="admin-dashboard container mt-3 mb-3 fade-in">
      <h1 className="mb-2">Admin Dashboard</h1>
      
      <div className="admin-layout">
        <div className="admin-stats mb-2">
          <div className="stat-card card">
            <h3>Net Revenue</h3>
            <p className="stat-value">₹{totalRevenue.toLocaleString('en-IN')}</p>
          </div>
          <div className="stat-card card">
            <h3>Total Orders</h3>
            <p className="stat-value">{orders.length}</p>
          </div>
          <div className="stat-card card">
            <h3>Total Products</h3>
            <p className="stat-value">{products.length}</p>
          </div>
        </div>
        
        <div className="admin-tabs mb-2">
          <button 
            className={`admin-tab-btn ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => setActiveTab('products')} 
          >
            Manage Products
          </button>
          <button 
            className={`admin-tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')} 
          >
            Manage Orders
          </button>
        </div>

        {activeTab === 'products' && (
          <div className="admin-products">
            <div className="add-product-form card" style={{ position: 'sticky', top: '90px' }}>
              <h3 className="card-title">{editingId ? 'Edit Product' : 'Add New Product'}</h3>
              <form onSubmit={handleProductSubmit} className="styled-form">
                <input type="text" placeholder="Product Name" required value={productForm.name} onChange={e => setProductForm({...productForm, name: e.target.value})} />
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <input type="number" placeholder="Original Price (₹)" required value={productForm.originalPrice} onChange={e => setProductForm({...productForm, originalPrice: e.target.value})} />
                  <input type="number" placeholder="Discounted Price (₹)" required value={productForm.price} onChange={e => setProductForm({...productForm, price: e.target.value})} />
                </div>
                
                <select value={productForm.category} onChange={e => setProductForm({...productForm, category: e.target.value})}>
                  <option value="necklaces">Necklaces</option>
                  <option value="earrings">Earrings</option>
                  <option value="one-gram-gold">One Gram Gold</option>
                  <option value="bangles">Bangles</option>
                </select>
                <input type="url" placeholder="Image URL" value={productForm.imageUrl} onChange={e => setProductForm({...productForm, imageUrl: e.target.value})} />
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '1rem' }}>
                  <input 
                    type="checkbox" 
                    id="isOutOfStock" 
                    checked={productForm.isOutOfStock} 
                    onChange={e => setProductForm({...productForm, isOutOfStock: e.target.checked})} 
                    style={{ width: '18px', height: '18px' }}
                  />
                  <label htmlFor="isOutOfStock">Out of Stock</label>
                </div>

                <textarea placeholder="Description" rows="4" value={productForm.description} onChange={e => setProductForm({...productForm, description: e.target.value})}></textarea>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <button type="submit" className="btn-primary" style={{ flex: 1 }}>{editingId ? 'Save Changes' : 'Add Product'}</button>
                  {editingId && (
                    <button type="button" className="btn-secondary" onClick={handleCancelEdit}>Cancel</button>
                  )}
                </div>
              </form>
            </div>
            
            <div className="products-list">
              <div className="products-grid">
                {products.map(product => (
                  <div key={product.id} className="admin-product-item card" style={{ opacity: product.isOutOfStock ? 0.7 : 1 }}>
                    <div style={{ position: 'relative' }}>
                      <img src={product.imageUrl || 'https://via.placeholder.com/100'} alt={product.name} className="admin-product-img" />
                      {product.isOutOfStock && (
                        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '4px' }}>
                          <span style={{ color: 'white', fontWeight: 'bold', fontSize: '0.6rem' }}>OUT OF STOCK</span>
                        </div>
                      )}
                    </div>
                    <div className="admin-product-details">
                      <h4>{product.name}</h4>
                      <div className="price-group" style={{ display: 'flex', gap: '0.5rem', alignItems: 'baseline', marginBottom: '0.3rem' }}>
                        <p className="price" style={{ margin: 0 }}>₹{Number(product.price).toLocaleString('en-IN')}</p>
                        {product.originalPrice && Number(product.originalPrice) > Number(product.price) && (
                          <span style={{ textDecoration: 'line-through', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                            ₹{Number(product.originalPrice).toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <span className="badge">{product.category}</span>
                        {product.isOutOfStock && <span style={{ color: '#d32f2f', fontWeight: 'bold', fontSize: '0.7rem' }}>● OUT OF STOCK</span>}
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      <button className="btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }} onClick={() => handleEditClick(product)}>
                        Edit
                      </button>
                      <button className="delete-btn" aria-label="Delete Product" onClick={() => handleDeleteProduct(product.id)}>
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
                {products.length === 0 && <p className="text-center mt-2">No products in database yet.</p>}
              </div>
            </div>
          </div>
        )}

        {/* orders tab remains exactly the same... */}
        {activeTab === 'orders' && (
          <div className="admin-orders card">
            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Date</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(order => (
                    <tr key={order.id}>
                      <td className="admin-order-id">{order.id.substring(0, 8)}...</td>
                      <td>{new Date(order.date).toLocaleDateString()}</td>
                      <td>
                        <div className="customer-info">
                          <p className="customer-name">{order.customerInfo?.name}</p>
                          <p className="customer-email">{order.customerInfo?.email}</p>
                          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Mode: {order.paymentMethod === 'cod' ? 'COD' : 'Online'}</p>
                          
                          <details>
                            <summary style={{ cursor: 'pointer', color: 'var(--secondary)', marginTop: '0.5rem', fontSize: '0.85rem', fontWeight: 500 }}>View Complete Details</summary>
                            <div style={{ padding: '0.8rem', backgroundColor: 'var(--gray-light)', borderRadius: '4px', fontSize: '0.85rem', marginTop: '0.5rem', minWidth: '220px', border: '1px solid var(--gray)' }}>
                              <p style={{ margin: '0 0 0.3rem 0' }}><strong>Phone:</strong> {order.customerInfo?.phone}</p>
                              <p style={{ margin: '0 0 0.3rem 0', whiteSpace: 'pre-wrap' }}><strong>Address:</strong><br/>{order.customerInfo?.address}</p>
                              <p style={{ margin: 0 }}>{order.customerInfo?.city}, {order.customerInfo?.state} - {order.customerInfo?.pincode}</p>
                            </div>
                          </details>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '120px', overflowY: 'auto' }}>
                          {order.items?.map((item, idx) => (
                            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <img 
                                src={item.imageUrl || 'https://images.unsplash.com/photo-1599643478524-fb66f70d00ea?auto=format&fit=crop&q=80'} 
                                alt={item.name} 
                                style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px', border: '1px solid var(--gray-light)' }} 
                              />
                              <div style={{ fontSize: '0.8rem', lineHeight: '1.2' }}>
                                <p style={{ margin: 0, fontWeight: 600 }}>{item.name}</p>
                                <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Qty: {item.quantity}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="admin-order-amount">₹{order.totalAmount?.toLocaleString('en-IN')}</td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                          <select 
                            value={order.status || 'Processing'} 
                            onChange={(e) => handleOrderStatusChange(order.id, e.target.value)}
                            style={{ 
                              padding: '0.3rem', 
                              borderRadius: '4px', 
                              border: '1px solid var(--gray)',
                              backgroundColor: order.status === 'Cancelled' ? '#fee2e2' : order.status === 'Delivered' ? '#dcfce7' : 'var(--white)'
                            }}
                          >
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                          
                          {order.status === 'Cancelled' && (
                            <button 
                              className="delete-btn"
                              onClick={() => handleDeleteOrder(order.id)}
                              style={{ padding: '0.3rem', fontSize: '0.8rem', width: '100%', border: '1px solid currentColor', borderRadius: 'var(--radius-sm)' }}
                            >
                              Delete Order
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {orders.length === 0 && <p className="text-center mt-2">No orders found.</p>}
            </div>
          </div>
        )}
      </div>
      {showToast && <Toast message={toastMessage} type={toastType} onClose={() => setShowToast(false)} />}
      {confirmConfig.show && (
        <ConfirmModal 
          message={confirmConfig.message} 
          onConfirm={confirmConfig.onConfirm} 
          onCancel={() => setConfirmConfig(prev => ({ ...prev, show: false }))} 
        />
      )}
    </div>
  );
};

export default Admin;

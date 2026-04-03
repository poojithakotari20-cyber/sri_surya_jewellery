import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { db } from '../firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';

const Shop = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const categoryFilter = searchParams.get('category');
  const searchQuery = searchParams.get('search');

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const q = categoryFilter 
          ? query(collection(db, 'products'), where('category', '==', categoryFilter))
          : collection(db, 'products');
          
        const querySnapshot = await getDocs(q);
        let productsList = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        // Filter by search term if provided
        if (searchQuery && productsList.length > 0) {
          productsList = productsList.filter(p => 
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
            (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()))
          );
        }

        setProducts(productsList);
        
      } catch (error) {
        console.error("Error fetching products", error);
        setProducts([]);
      }
      setLoading(false);
    };

    fetchProducts();
  }, [categoryFilter, searchQuery]);

  return (
    <div className="shop-page container mt-3 mb-3 fade-in">
      <h1 className="text-center mb-1">Our Collection</h1>
      {categoryFilter && (
        <p className="text-center mb-2" style={{ textTransform: 'capitalize', color: 'var(--secondary)' }}>
          Category: {categoryFilter.replace('-', ' ')}
        </p>
      )}
      {searchQuery && (
        <p className="text-center mb-2" style={{ color: 'var(--text-secondary)' }}>
          Search results for: <strong>"{searchQuery}"</strong>
        </p>
      )}
      
      {loading ? (
        <div className="text-center mt-3"><p>Loading elegant pieces...</p></div>
      ) : (
        <div className="product-grid">
          {products.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
          {products.length === 0 && (
            <div className="text-center" style={{ gridColumn: '1/-1', color: 'var(--text-secondary)', padding: '3rem 0' }}>
              <p style={{ fontSize: '1.2rem', fontWeight: '500', color: 'var(--primary)', marginBottom: '0.5rem' }}>No pieces found</p>
              <p>We couldn't find any products matching your search right now. Please check back later.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Shop;

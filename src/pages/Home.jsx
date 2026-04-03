import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './Home.css';
import ProductCard from '../components/ProductCard';
import { db } from '../firebase';
import { collection, getDocs, query, limit } from 'firebase/firestore';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const q = query(collection(db, 'products'), limit(6));
        const querySnapshot = await getDocs(q);
        const productsList = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setFeaturedProducts(productsList);
      } catch (error) {
        console.error('Error fetching featured products:', error);
      }
      setLoading(false);
    };

    fetchFeatured();
  }, []);

  return (
    <div className="home-page fade-in">

      {/* Scrollable Categories List (Myntra style) */}
      <section className="categories-scroll home-categories">
        <div className="categories-scroll-container">
          <Link to="/shop?category=necklaces" className="cat-scroll-item">
            <div className="cat-scroll-img" style={{ backgroundImage: 'url(https://i.pinimg.com/1200x/fe/5c/6d/fe5c6dd6de629e71dc31915704a18d2a.jpg)' }}></div>
            <span className="cat-scroll-label">Necklaces</span>
          </Link>
          <Link to="/shop?category=earrings" className="cat-scroll-item">
            <div className="cat-scroll-img" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80)' }}></div>
            <span className="cat-scroll-label">Earrings</span>
          </Link>
          <Link to="/shop?category=one-gram-gold" className="cat-scroll-item">
            <div className="cat-scroll-img" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&q=80)' }}></div>
            <span className="cat-scroll-label">1g Gold</span>
          </Link>
          <Link to="/shop?category=bangles" className="cat-scroll-item">
            <div className="cat-scroll-img" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&q=80)' }}></div>
            <span className="cat-scroll-label">Bangles</span>
          </Link>
        </div>
      </section>

      {/* Full-width elegant video hero */}
      <section className="hero home-hero">
        <video autoPlay loop muted playsInline className="hero-video">
          <source src="/hero-video.mp4" type="video/mp4" />
        </video>
        <div className="hero-overlay"></div>
        <div className="hero-content fade-in">
          <h1>Sri Surya Jewellery</h1>
          <p>Timeless Elegance, Crafted for You</p>
          <Link to="/shop" className="btn-primary hero-btn">Shop Now</Link>
        </div>
      </section>

      {/* Featured Products */}
      <section className="featured-products container mb-3 home-products">
        <div className="featured-header">
          <h2>Continue Shopping</h2>
          <Link to="/shop" className="view-all-link">EXPLORE ➔</Link>
        </div>

        {loading ? (
          <p className="text-center">Loading exquisite designs...</p>
        ) : featuredProducts.length > 0 ? (
          <div className="product-grid">
            {featuredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <p className="text-center">Check back shortly to view our newest additions!</p>
        )}
      </section>

    </div>
  );
};

export default Home;

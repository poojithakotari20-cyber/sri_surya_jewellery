import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiSearch, FiShoppingBag, FiUser, FiBell } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import './Header.css';

const Header = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const { getCartCount } = useCart();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  return (
    <header className="header">
      <div className="container header-container">
        {/* Mobile Top Row: Address / Brand */}
        <div className="header-mobile-brand">
          <div className="brand-location">
            <span className="location-pin">📍</span>
            <span className="location-text">Deliver to <strong style={{ color: 'var(--text-primary)' }}>517501</strong> <span style={{ fontSize: '0.8rem' }}>▾</span></span>
          </div>
        </div>

        {/* Desktop Brand */}
        <div className="logo desktop-only">
          <Link to="/">Sri Surya Jewellery</Link>
        </div>

        {/* Navigation Links - Desktop Only */}
        <nav className="nav-links desktop-only">
          <Link to="/">Home</Link>
          <Link to="/shop">Shop</Link>
          <div className="dropdown" style={{ position: 'relative', display: 'inline-block' }}>
            <span style={{ cursor: 'default', fontWeight: 500, textTransform: 'uppercase', fontSize: '0.85rem', letterSpacing: '1px' }}>Categories ▾</span>
            <div className="dropdown-content">
              <Link to="/shop?category=necklaces">Necklaces</Link>
              <Link to="/shop?category=earrings">Earrings</Link>
              <Link to="/shop?category=one-gram-gold">One Gram Gold</Link>
              <Link to="/shop?category=bangles">Bangles</Link>
            </div>
          </div>
        </nav>

        {/* Search Bar */}
        <form className="search-form" onSubmit={handleSearch}>
          <FiSearch className="search-icon-left" />
          <input
            type="text"
            placeholder="Search for jewellery..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </form>

        {/* Global Icons */}
        <div className="nav-icons">
          <Link to="/profile" className="icon-btn desktop-only" aria-label="User Profile">
            <FiUser size={22} />
          </Link>
          <Link to="/cart" className="icon-btn cart-icon-wrapper" aria-label="Cart">
            <FiShoppingBag size={22} />
            {getCartCount() > 0 && <span className="cart-badge">{getCartCount()}</span>}
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Header;

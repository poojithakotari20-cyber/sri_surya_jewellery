import React from 'react';
import { NavLink } from 'react-router-dom';
import { FiHome, FiGrid, FiShoppingBag, FiUser } from 'react-icons/fi';
import './MobileNav.css';

const MobileNav = () => {
  return (
    <nav className="mobile-bottom-nav">
      <NavLink to="/" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
        <span className="myntra-logo-icon">SJ</span>
        <span>Home</span>
      </NavLink>
      <NavLink to="/shop" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
        <FiGrid />
        <span>Shop</span>
      </NavLink>
      <NavLink to="/cart" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
        <FiShoppingBag />
        <span>Bag</span>
      </NavLink>
      <NavLink to="/profile" className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
        <FiUser />
        <span>Profile</span>
      </NavLink>
    </nav>
  );
};
export default MobileNav;

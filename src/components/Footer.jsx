import React from 'react';
import { Link } from 'react-router-dom';
import { FiFacebook, FiInstagram, FiTwitter } from 'react-icons/fi';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer fade-in">
      <div className="container footer-container">
        <div className="footer-brand">
          <h3>Sri Surya Jewellery</h3>
          <p>Timeless Elegance, Crafted for You.</p>
          <div className="social-links">
            <a href="https://www.instagram.com/sri_suryajewellery/" aria-label="Instagram"><FiInstagram /></a>
          </div>
        </div>

        <div className="footer-links">
          <h4>Quick Links</h4>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/shop">Shop</Link></li>
          </ul>
        </div>

        <div className="footer-contact">
          <h4>Contact Us</h4>
          <p>Tirumal complex</p>
          <p>shop no: 400A,Tirupati,Tirumala, 517501</p>
          <p>Email: sohtithkotari10@gmail.com</p>
          <p>Phone: +91 9391119699</p>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} Sri Surya Jewellery. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;

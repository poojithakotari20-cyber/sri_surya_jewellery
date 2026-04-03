import React, { useEffect, useState } from 'react';
import './Preloader.css';

const Preloader = () => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  if (!isVisible) return null;

  return (
    <div className="preloader-wrapper">
      <div className="preloader-content">
        <h1 className="preloader-brand">Sri Surya</h1>
        <p className="preloader-subtitle">Jewellery</p>
      </div>
    </div>
  );
};

export default Preloader;

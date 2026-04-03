import React from 'react';
import { useNotification } from '../context/NotificationContext';
import { FiCheckCircle, FiXCircle, FiInfo, FiX } from 'react-icons/fi';
import './Notification.css';

const Notification = () => {
  const { notification, hideNotification } = useNotification();
  const { message, type, isVisible } = notification;

  if (!isVisible) return null;

  const getIcon = () => {
    switch (type) {
      case 'success': return <FiCheckCircle className="notification-icon success" />;
      case 'error': return <FiXCircle className="notification-icon error" />;
      case 'info': return <FiInfo className="notification-icon info" />;
      default: return null;
    }
  };

  return (
    <div className={`notification-popup-container ${isVisible ? 'show' : ''}`}>
      <div className={`notification-popup card ${type}`}>
        <div className="notification-content">
          {getIcon()}
          <span className="notification-message">{message}</span>
        </div>
        <button className="notification-close" onClick={hideNotification}>
          <FiX />
        </button>
      </div>
    </div>
  );
};

export default Notification;

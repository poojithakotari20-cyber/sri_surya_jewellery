import React, { useEffect } from 'react';
import './Toast.css';

const Toast = ({ message, type = 'success', onClose, duration = 2000 }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  return (
    <div className="toast-overlay" onClick={onClose}>
      <div className={`toast toast-${type}`} onClick={e => e.stopPropagation()}>
        <div className="toast-content">
          {type === 'success' && <span className="toast-icon">✓</span>}
          {type === 'info' && <span className="toast-icon">ℹ</span>}
          {type === 'error' && <span className="toast-icon">✕</span>}
          <p className="toast-message">{message}</p>
        </div>
      </div>
    </div>
  );
};

export default Toast;

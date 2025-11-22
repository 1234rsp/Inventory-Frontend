import React, { useState, useEffect } from 'react';

export default function Toast({ message, type = 'info', duration = 3000 }) {
  const [visible, setVisible] = useState(!!message);

  useEffect(() => {
    if (message) {
      setVisible(true);
      const timer = setTimeout(() => setVisible(false), duration);
      return () => clearTimeout(timer);
    }
  }, [message, duration]);

  if (!visible) return null;

  const bgColor = type === 'error' ? '#dc2626' : type === 'success' ? '#059669' : '#2563eb';
  return (
    <div style={{
      position: 'fixed',
      bottom: 16,
      right: 16,
      background: bgColor,
      color: '#fff',
      padding: '12px 16px',
      borderRadius: '4px',
      zIndex: 9999
    }}>
      {message}
    </div>
  );
}

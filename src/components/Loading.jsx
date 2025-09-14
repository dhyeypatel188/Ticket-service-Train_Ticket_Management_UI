import React from 'react';
import '../styles/Loading.css';

const Loading = ({
  size = 'medium',
  color = '#4F46E5',
  message = 'Logging you in...'
}) => {
  return (
    <div className="loading-outer-bg">
      <div className="loading-card">
        <div className="loading-brand">Train Ticket Management</div>
        <div className={`loading-container ${size}`}>
          <div
            className="loading-spinner"
            style={{ borderColor: `${color} transparent transparent transparent` }}
          ></div>
        </div>
        <div className="loading-message">{message}</div>
      </div>
    </div>
  );
};

export default Loading;

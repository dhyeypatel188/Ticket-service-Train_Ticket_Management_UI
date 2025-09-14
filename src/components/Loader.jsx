import React from 'react';
import { createPortal } from 'react-dom';
import '../styles/loader.css';

// A professional, reusable global loader overlay used across the app.
// Props:
// - message: Optional message below the animation
// - fullscreen: Whether to cover the whole screen (default true)
// - variant: 'dots' | 'bar' (default 'dots')
// - overlay: 'dim' | 'solid' | 'none' (default 'solid')
const Loader = ({ message = 'Loading...', fullscreen = true, variant = 'dots', overlay = 'solid' }) => {
  const overlayExtraClass = overlay === 'dim' ? ' dim' : overlay === 'none' ? ' no-bg' : '';
  const content = (
    <div className={`gl-loader-overlay${fullscreen ? ' fullscreen' : ''}${overlayExtraClass}`} role="status" aria-live="assertive" aria-label="Loading" aria-busy="true">
      <div className="gl-loader-card">
        <div className={`gl-loader-anim ${variant}`}>
          {variant === 'dots' && (
            <>
              <span></span>
              <span></span>
              <span></span>
            </>
          )}
          {variant === 'bar' && (
            <div className="gl-loader-bar" />
          )}
        </div>
        {message && <div className="gl-loader-text">{message}</div>}
      </div>
    </div>
  );
  // If fullscreen, render to document.body so it covers the whole viewport; otherwise render inline
  return typeof document !== 'undefined'
    ? (fullscreen ? createPortal(content, document.body) : content)
    : content;
};

export default Loader;

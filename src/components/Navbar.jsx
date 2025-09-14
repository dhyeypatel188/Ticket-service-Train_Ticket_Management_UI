import React, { useState, useEffect } from 'react';
import { getAuth, logout } from '../utils/Auth';
import { Link, useLocation } from 'react-router-dom';
// If using react-router, ensure StationList is routed in App.js or your main router file.
import '../styles/navbar.css';

export default function Navbar() {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [authState, setAuthState] = useState(getAuth());

  // Update auth st
  // ate when location changes (which happens after login/logout)
  useEffect(() => {
    setAuthState(getAuth());
  }, [location]);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleLogout = () => {
    logout();
    setAuthState(null); // Force update of auth state
    window.location.href = '/';
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <h4 className="text-white">Train Ticket Management</h4>
      </div>
      {location.pathname !== '/' && (
        <div className="navbar-links">
          {authState?.role === 'admin' && (
            <>
              <Link to="/trains" className={`nav-link${location.pathname === '/trains' ? ' active' : ''}`}>Trains</Link>
              <Link to="/stations" className={`nav-link${location.pathname === '/stations' ? ' active' : ''}`}>Stations</Link>
            </>
          )}
          {authState?.role === 'user' && (
            <>
              <Link to="/home" className={`nav-link${location.pathname === '/home' ? ' active' : ''}`}>Book Ticket</Link>
              <Link to="/my-booked-tickets" className={`nav-link${location.pathname === '/my-booked-tickets' ? ' active' : ''}`}>My Tickets</Link>
            </>
          )}
          {!authState && (
            <>
              <Link to="/login" className={`nav-link${location.pathname === '/login' ? ' active' : ''}`}>Login</Link>
              <Link to="/register" className={`nav-link${location.pathname === '/register' ? ' active' : ''}`}>Register</Link>
            </>
          )}
          {authState && (
            <button className="nav-link" onClick={handleLogout}>
              Logout
            </button>
          )}
        </div>
      )}
      <button className="mobile-menu-toggle" onClick={toggleMobileMenu} aria-label="Toggle menu">
        <span className="hamburger"></span>
        <span className="hamburger"></span>
        <span className="hamburger"></span>
      </button>
      <div className={`mobile-menu ${isMobileMenuOpen ? 'active' : ''}`}>
        <div className="mobile-menu-links">
          {authState?.role === 'admin' && (
            <>
            </>
          )}
          {authState?.role === 'user' && (
            <>
              <Link to="/book-ticket" className={`nav-link${location.pathname === '/book-ticket' ? ' active' : ''}`} onClick={toggleMobileMenu}>Book Ticket</Link>
              <Link to="/my-tickets" className={`nav-link${location.pathname === '/my-tickets' ? ' active' : ''}`} onClick={toggleMobileMenu}>My Tickets</Link>
            </>
          )}
          {!authState && (
            <>
              <Link to="/login" className={`nav-link${location.pathname === '/login' ? ' active' : ''}`} onClick={toggleMobileMenu}>Login</Link>
              <Link to="/register" className={`nav-link${location.pathname === '/register' ? ' active' : ''}`} onClick={toggleMobileMenu}>Register</Link>
            </>
          )}
          {authState && (
            <button className="nav-link" onClick={() => { handleLogout(); toggleMobileMenu(); }}>
              Logout
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

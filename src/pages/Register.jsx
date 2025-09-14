import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { post } from '../utils/api';
import { saveAuth } from '../utils/Auth';
import Loader from '../components/Loader';
import Navbar from '../components/Navbar';
import '../styles/auth.css';



const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({...formData, [e.target.name]: e.target.value});
  };

  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setError('');
    setIsLoading(true);
    try {
      const data = await post('/users', {
        name: formData.name,
        email: formData.email,
        password: formData.password,
      });
      // Extract the relevant data from the response structure
      if (data.responseStatusList.statusList[0].statusCode === 200) {
        const userData = data.responseObject.data;
        saveAuth({
          token: userData.accessToken,
          refreshToken: userData.refreshToken,
          role: userData.role,
          email: userData.email,
          name: userData.name,
          // Ensure user ID is stored just like in Login.jsx
          // Prefer `id` but fall back to `user_id` if backend uses that key
          user_id: userData.id || userData.user_id
        });
        navigate('/home');
      } else {
        setError(data.responseStatusList.statusList[0].statusDesc || 'Registration failed');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {isLoading ? (
        <div className="auth-container page-register" style={{ minHeight: 400, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Loader message="Creating your account..." variant="bar" overlay="solid" />
        </div>
      ) : (
        <div className="auth-container page-register">
          <div className="auth-box">
            <h2 className="auth-title">Create Your Account</h2>
          {/* <p className="subtitle">Join us today to book your train tickets</p> */}
          
          {error && <div className="error-message">{error}</div>}
          
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                className="form-input"
                value={formData.name}
                onChange={handleChange}
                disabled={isLoading}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="form-input"
                value={formData.email}
                onChange={handleChange}
                disabled={isLoading}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                required
                className="form-input"
                value={formData.password}
                onChange={handleChange}
                disabled={isLoading}
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                className="form-input"
                value={formData.confirmPassword}
                onChange={handleChange}
                disabled={isLoading}
              />
            </div>
            
            <button 
              type="submit" 
              className="auth-button"
              disabled={isLoading}
            >
              Create Account
            </button>
            
            <div className="auth-footer">
              <p>Already have an account? <Link to="/">Sign In</Link></p>
            </div>
          </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Register;

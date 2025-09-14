import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { post } from '../utils/api';
import { saveAuth } from '../utils/Auth';
import Loader from '../components/Loader';
import Navbar from '../components/Navbar';
import '../styles/login.css';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const data = await post('/login', formData);
      // Extract the relevant data from the response structure
      if (data.responseStatusList.statusList[0].statusCode === 200) {
        const userData = data.responseObject.data;
        saveAuth({
          token: userData.accessToken,
          refreshToken: userData.refreshToken,
          role: userData.role,
          email: userData.email,
          name: userData.name,
          // Normalize to support either `id` or `user_id` from backend
          user_id: userData.id || userData.user_id
        });
        if (userData.role === 'admin') {
          navigate('/trains');
        } else {
          navigate('/home');
        }
      } else {
        setError(data.responseStatusList.statusList[0].statusDesc || 'Login failed');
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
        <div className="auth-container page-login" style={{ minHeight: 400, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Loader />
        </div>
      ) : (
        <div className="auth-container page-login">
          <div className="auth-box">
            <h2 className="auth-title">Login</h2>
            {error && <div className="error-message">{error}</div>}
            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label htmlFor="password">Password</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  autoComplete="current-password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                  className="form-input"
                />
              </div>
              <button type="submit" className="auth-button" disabled={isLoading}>
                Login
              </button>
              <div className="relative flex text-center text-sm mt-1">
                <span className="text-white-500">
                  Or
                </span>
              </div>
              <div className="text-center mb-4">
                <Link
                  to="/register"
                >
                  Create a new account
                </Link>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Login;

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AuthPage.css';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ emailOrUsername: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-page__left">
        <div className="auth-page__phone-mockup">
          <div className="auth-page__phone-screen">
            <div className="auth-page__phone-posts">
              {[1,2,3].map(i => <div key={i} className="auth-page__phone-post" />)}
            </div>
          </div>
        </div>
      </div>

      <div className="auth-page__right">
        <div className="auth-card">
          <div className="auth-card__logo">Instagram</div>

          <form className="auth-card__form" onSubmit={handleSubmit}>
            <input
              type="text"
              name="emailOrUsername"
              className="auth-card__input"
              placeholder="Phone number, username, or email"
              value={form.emailOrUsername}
              onChange={handleChange}
              required
              autoComplete="username"
            />
            <input
              type="password"
              name="password"
              className="auth-card__input"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              required
              autoComplete="current-password"
            />
            {error && <p className="auth-card__error">{error}</p>}
            <button type="submit" className="auth-card__submit btn-primary" disabled={loading || !form.emailOrUsername || !form.password}>
              {loading ? <span className="spinner" /> : 'Log in'}
            </button>
          </form>

          <div className="auth-card__divider">
            <span className="auth-card__divider-line" />
            <span className="auth-card__divider-text">OR</span>
            <span className="auth-card__divider-line" />
          </div>

          <p className="auth-card__forgot">
            <Link to="#">Forgot password?</Link>
          </p>
        </div>

        <div className="auth-card auth-card--secondary">
          <p>Don't have an account? <Link to="/register" className="auth-card__link">Sign up</Link></p>
        </div>

        <div className="auth-page__app-links">
          <p>Get the app.</p>
          <div className="auth-page__badges">
            <div className="auth-page__badge">App Store</div>
            <div className="auth-page__badge">Google Play</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;

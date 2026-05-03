import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AuthPage.css';

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', fullName: '', username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-page__right" style={{ margin: '0 auto' }}>
        <div className="auth-card">
          <div className="auth-card__logo">Instagram</div>
          <p className="auth-card__subtitle">Sign up to see photos and videos from your friends.</p>

          <form className="auth-card__form" onSubmit={handleSubmit}>
            <input type="email" name="email" className="auth-card__input" placeholder="Mobile Number or Email" value={form.email} onChange={handleChange} required />
            <input type="text" name="fullName" className="auth-card__input" placeholder="Full Name" value={form.fullName} onChange={handleChange} required />
            <input type="text" name="username" className="auth-card__input" placeholder="Username" value={form.username} onChange={handleChange} required />
            <input type="password" name="password" className="auth-card__input" placeholder="Password" value={form.password} onChange={handleChange} required />
            {error && <p className="auth-card__error">{error}</p>}
            <p className="auth-card__terms">
              By signing up, you agree to our <Link to="#">Terms</Link>, <Link to="#">Privacy Policy</Link> and <Link to="#">Cookies Policy</Link>.
            </p>
            <button type="submit" className="auth-card__submit btn-primary" disabled={loading || !form.email || !form.fullName || !form.username || !form.password}>
              {loading ? <span className="spinner" /> : 'Sign up'}
            </button>
          </form>
        </div>

        <div className="auth-card auth-card--secondary">
          <p>Have an account? <Link to="/login" className="auth-card__link">Log in</Link></p>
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

export default RegisterPage;

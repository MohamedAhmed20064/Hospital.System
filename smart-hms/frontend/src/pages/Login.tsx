import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin, CredentialResponse } from '@react-oauth/google';
import { authService } from '../services/auth';
import { useAuthStore } from '../store/authStore';
import { getApiErrorMessage } from '../lib/appError';
import { useToast } from '../hooks/useToast';
import { Activity } from 'lucide-react';
import consultationImg from '../assets/consultation-illustration.jpg';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const setAuth = useAuthStore((s) => s.setAuth);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await authService.login({ email, password });
      setAuth(response.user, response.token);
      showToast('Signed in successfully', 'success');
      navigate('/dashboard');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Login failed. Check credentials and try again.'));
      showToast('Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse: CredentialResponse) => {
    setError('');
    setLoading(true);
    try {
      if (!credentialResponse.credential) {
        throw new Error('No credential received from Google');
      }

      const response = await authService.googleLogin(credentialResponse.credential);
      setAuth(response.user, response.token);
      showToast('تم تسجيل الدخول بنجاح عبر جوجل', 'success');
      navigate('/dashboard');
    } catch (err) {
      setError(getApiErrorMessage(err, 'فشل تسجيل الدخول بجوجل'));
      showToast('فشل تسجيل الدخول بجوجل', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleError = () => {
    setError('فشل تسجيل الدخول بجوجل. حاول مرة أخرى.');
    showToast('فشل تسجيل الدخول بجوجل', 'error');
  };

  const handleDemoLogin = async (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
    setLoading(true);
    try {
      const response = await authService.login({ email: demoEmail, password: demoPassword });
      setAuth(response.user, response.token);
      showToast('Signed in successfully', 'success');
      navigate('/dashboard');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Login failed. Check credentials and try again.'));
      showToast('Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mastery-login-page">
      {/* Left Side - Illustration */}
      <div className="mastery-left">
        <div className="mastery-illustration-container">
          <img 
            src={consultationImg}
            alt="Hospital Consultation" 
            className="mastery-illustration"
          />
          
          <div className="mastery-content">
            <h1 className="mastery-title">Ivora Health System</h1>
            <p className="mastery-subtitle">
              Streamline Your Healthcare Management with Ivora's Comprehensive Digital Platform
            </p>
            
            {/* Carousel dots */}
            <div className="mastery-dots">
              <span className="mastery-dot"></span>
              <span className="mastery-dot mastery-dot-active"></span>
              <span className="mastery-dot"></span>
              <span className="mastery-dot"></span>
            </div>
          </div>

          {/* Additional decorative elements */}
          <div className="mastery-left-blob-1"></div>
          <div className="mastery-left-blob-2"></div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="mastery-right">
        {/* Logo */}
        <div className="mastery-logo">
          <Activity className="mastery-logo-icon" />
          <span className="mastery-logo-text brand-logo">IVORA</span>
        </div>

        {/* Login Form */}
        <div className="mastery-form-container">
          <form onSubmit={handleSubmit} className="mastery-form">
            {error && (
              <div className="mastery-error">
                {error}
              </div>
            )}

            <div className="mastery-form-group">
              <label htmlFor="email" className="mastery-label">
                Username or email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                placeholder="johnsmith007"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mastery-input"
              />
            </div>

            <div className="mastery-form-group">
              <label htmlFor="password" className="mastery-label">
                Password
              </label>
              <div className="mastery-password-container">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="mastery-input"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="mastery-password-toggle"
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>

            <div className="mastery-forgot">
              <Link to="/forgot-password" className="mastery-forgot-link">
                Forgot password?
              </Link>
            </div>

            <button 
              type="submit" 
              className="mastery-submit-btn" 
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>

            <div className="mastery-divider">
              <span>or</span>
            </div>

            <div className="mastery-google-wrapper">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={handleGoogleError}
                theme="outline"
                size="large"
                text="signin_with"
                shape="rectangular"
                logo_alignment="left"
                width="100%"
              />
            </div>

            <div className="mastery-footer">
              Are you new? <Link to="/register" className="mastery-footer-link">Create an Account</Link>
            </div>

            {/* Demo accounts */}
            <div className="mastery-demo">
              <p className="mastery-demo-title">Demo Accounts</p>
              <div className="mastery-demo-buttons">
                <button
                  type="button"
                  className="mastery-demo-btn mastery-demo-btn-admin"
                  onClick={() => handleDemoLogin('admin@smarthms.com', 'admin123')}
                  disabled={loading}
                >
                  <span className="mastery-demo-btn-icon">🛡️</span>
                  <span className="mastery-demo-btn-info">
                    <strong>Admin</strong>
                    <small>admin@smarthms.com</small>
                  </span>
                </button>
                <button
                  type="button"
                  className="mastery-demo-btn mastery-demo-btn-doctor"
                  onClick={() => handleDemoLogin('dr.smith@smarthms.com', 'doctor123')}
                  disabled={loading}
                >
                  <span className="mastery-demo-btn-icon">🩺</span>
                  <span className="mastery-demo-btn-info">
                    <strong>Doctor</strong>
                    <small>dr.smith@smarthms.com</small>
                  </span>
                </button>
                <button
                  type="button"
                  className="mastery-demo-btn mastery-demo-btn-reception"
                  onClick={() => handleDemoLogin('reception@smarthms.com', 'recep123')}
                  disabled={loading}
                >
                  <span className="mastery-demo-btn-icon">🏥</span>
                  <span className="mastery-demo-btn-info">
                    <strong>Receptionist</strong>
                    <small>reception@smarthms.com</small>
                  </span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

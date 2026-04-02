import { useState, useEffect, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getApiErrorMessage } from '../lib/appError';
import { authService } from '../services/auth';
import { useAuthStore } from '../store/authStore';
import { useToast } from '../hooks/useToast';
import { Activity } from 'lucide-react';
import waitingRoomImg from '../assets/waiting-room.jpg';

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpTimer, setOtpTimer] = useState(0);
  const [showPw, setShowPw] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore((s) => s.setAuth);
  const navigate = useNavigate();
  const { showToast } = useToast();

  /* ---- OTP Timer ---- */
  useEffect(() => {
    if (otpTimer <= 0) return;
    const interval = setInterval(() => {
      setOtpTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [otpTimer]);

  /* ---- Send OTP ---- */
  const handleSendOtp = async () => {
    if (!phone || phone.length < 10) {
      setError('Please enter a valid phone number');
      showToast('Please enter a valid phone number', 'error');
      return;
    }
    setOtpLoading(true);
    setError('');
    try {
      await authService.sendOtp(phone);
      setOtpSent(true);
      setOtpTimer(60);
      showToast('Verification code sent successfully', 'success');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to send verification code'));
      showToast('Failed to send verification code', 'error');
    } finally {
      setOtpLoading(false);
    }
  };

  /* ---- Verify OTP ---- */
  const handleVerifyOtp = async (otpCode?: string) => {
    const code = otpCode || otp;
    if (!code || code.length < 4) {
      setError('Please enter the verification code');
      showToast('Please enter the verification code', 'error');
      return;
    }
    setOtpLoading(true);
    setError('');
    try {
      await authService.verifyOtp(phone, code);
      setOtpVerified(true);
      showToast('Phone number verified successfully ✓', 'success');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Invalid verification code'));
      showToast('Invalid verification code', 'error');
    } finally {
      setOtpLoading(false);
    }
  };

  /* ---- Submit ---- */
  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (!agreeTerms) {
      setError('You must agree to the terms and conditions');
      showToast('You must agree to the terms and conditions', 'error');
      return;
    }
    if (!otpVerified) {
      setError('Please verify your phone number first');
      showToast('Please verify your phone number first', 'error');
      return;
    }
    setLoading(true);
    try {
      const payload = { email, password, phone };
      const response = await authService.register(payload);
      setAuth(response.user, response.token);
      showToast('Account created successfully', 'success');
      navigate('/dashboard');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Registration failed. Please try again.'));
      showToast('Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  /* ============================================================== */
  /*  RENDER                                                         */
  /* ============================================================== */
  return (
    <div className="mastery-login-page">
      {/* Left Side - Illustration */}
      <div className="mastery-left">
        <div className="mastery-illustration-container">
          <img
            src={waitingRoomImg}
            alt="Hospital Waiting Room"
            className="mastery-illustration"
          />

          <div className="mastery-content">
            <h1 className="mastery-title">Join Ivora Health</h1>
            <p className="mastery-subtitle">
              Create your account and start managing healthcare operations seamlessly
            </p>

            <div className="mastery-dots">
              <span className="mastery-dot"></span>
              <span className="mastery-dot"></span>
              <span className="mastery-dot mastery-dot-active"></span>
              <span className="mastery-dot"></span>
            </div>
          </div>

          <div className="mastery-left-blob-1"></div>
          <div className="mastery-left-blob-2"></div>
        </div>
      </div>

      {/* Right Side - Register Form */}
      <div className="mastery-right">
        {/* Logo */}
        <div className="mastery-logo">
          <Activity className="mastery-logo-icon" />
          <span className="mastery-logo-text brand-logo">IVORA</span>
        </div>

        {/* Register Form */}
        <div className="mastery-form-container">
          <form onSubmit={handleSubmit} className="mastery-form">
            {error && (
              <div className="mastery-error">{error}</div>
            )}

            {/* Name Row */}
            <div className="mastery-form-row">
              <div className="mastery-form-group">
                <label htmlFor="reg-fname" className="mastery-label">First Name</label>
                <input
                  id="reg-fname"
                  type="text"
                  autoComplete="given-name"
                  placeholder="John"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="mastery-input"
                />
              </div>
              <div className="mastery-form-group">
                <label htmlFor="reg-lname" className="mastery-label">Last Name</label>
                <input
                  id="reg-lname"
                  type="text"
                  autoComplete="family-name"
                  placeholder="Smith"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="mastery-input"
                />
              </div>
            </div>

            {/* Username */}
            <div className="mastery-form-group">
              <label htmlFor="reg-uname" className="mastery-label">Username</label>
              <input
                id="reg-uname"
                type="text"
                autoComplete="username"
                placeholder="johnsmith007"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="mastery-input"
              />
            </div>

            {/* Email */}
            <div className="mastery-form-group">
              <label htmlFor="reg-email" className="mastery-label">Email</label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                placeholder="john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mastery-input"
              />
            </div>

            {/* Password */}
            <div className="mastery-form-group">
              <label htmlFor="reg-pw" className="mastery-label">Password</label>
              <div className="mastery-password-container">
                <input
                  id="reg-pw"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="mastery-input"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="mastery-password-toggle"
                >
                  {showPw ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
            </div>

            {/* Phone + OTP */}
            <div className="mastery-form-group">
              <label htmlFor="reg-phone" className="mastery-label">Phone Number (WhatsApp)</label>
              <div className="mastery-password-container">
                <input
                  id="reg-phone"
                  type="tel"
                  placeholder="+966XXXXXXXXX"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (otpVerified) {
                      setOtpVerified(false);
                      setOtpSent(false);
                      setOtp('');
                    }
                  }}
                  required
                  disabled={otpVerified}
                  className="mastery-input"
                  style={otpVerified ? { borderColor: '#22c55e', background: 'rgba(34,197,94,0.08)' } : {}}
                />
                <button
                  type="button"
                  className="mastery-password-toggle"
                  style={{
                    fontSize: '11px',
                    width: 'auto',
                    padding: '0 8px',
                    color: otpVerified ? '#22c55e' : otpTimer > 0 ? '#888' : '#3b82f6',
                    cursor: otpVerified ? 'default' : otpTimer > 0 ? 'not-allowed' : 'pointer',
                  }}
                  onClick={otpVerified ? undefined : handleSendOtp}
                  disabled={otpLoading || otpTimer > 0 || otpVerified}
                  tabIndex={-1}
                >
                  {otpVerified ? '✓ Verified' : otpLoading ? '...' : otpTimer > 0 ? `${otpTimer}s` : otpSent ? 'Resend' : 'Send Code'}
                </button>
              </div>
            </div>

            {/* OTP Input */}
            {otpSent && !otpVerified && (
              <div className="mastery-form-group">
                <label htmlFor="reg-otp" className="mastery-label">Verification Code (OTP)</label>
                <div className="mastery-password-container">
                  <input
                    id="reg-otp"
                    type="text"
                    inputMode="numeric"
                    placeholder="Enter 6-digit code"
                    value={otp}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '');
                      setOtp(val);
                      if (val.length === 6) {
                        handleVerifyOtp(val);
                      }
                    }}
                    maxLength={6}
                    required
                    className="mastery-input"
                    style={{ letterSpacing: '6px', textAlign: 'center', fontWeight: 'bold' }}
                  />
                  <button
                    type="button"
                    className="mastery-password-toggle"
                    style={{ fontSize: '11px', width: 'auto', padding: '0 8px', color: '#3b82f6' }}
                    onClick={() => handleVerifyOtp()}
                    disabled={otpLoading || otp.length < 4}
                    tabIndex={-1}
                  >
                    {otpLoading ? '...' : 'Verify'}
                  </button>
                </div>
              </div>
            )}

            {/* Terms */}
            <div className="mastery-form-group" style={{ marginTop: '0.5rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: '#64748b', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  style={{ accentColor: '#3b82f6', width: '16px', height: '16px' }}
                />
                I agree to the <a href="#" style={{ color: '#3b82f6', textDecoration: 'none' }}>Terms & Privacy Policy</a>
              </label>
            </div>

            {/* Warnings */}
            {!otpVerified && otpSent && (
              <div style={{ color: '#f59e0b', fontSize: '12px', textAlign: 'center', marginBottom: '8px' }}>
                ⚠ Please enter the verification code sent to your phone
              </div>
            )}
            {!otpSent && phone.length >= 10 && (
              <div style={{ color: '#f59e0b', fontSize: '12px', textAlign: 'center', marginBottom: '8px' }}>
                ⚠ Press "Send Code" to verify your phone number
              </div>
            )}

            <button type="submit" className="mastery-submit-btn" disabled={loading}>
              {loading ? 'Creating account…' : 'Create Account'}
            </button>

            <div className="mastery-footer">
              Already have an account? <Link to="/login" className="mastery-footer-link">Sign in</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

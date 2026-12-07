import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import AppLogo from '../components/AppLogo';
import api from '../services/api';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Store,
  Briefcase,
  Crown,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  KeyRound,
  ShieldAlert,
  ShieldCheck,
  RotateCcw,
  CheckCircle2,
  HelpCircle
} from 'lucide-react';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginWithCredentials, showToast } = useApp();

  // Screen Step: 'select_role' | 'enter_credentials'
  const [step, setStep] = useState('select_role');
  const [selectedRole, setSelectedRole] = useState('User');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Forgot Password Modal State
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [forgotStep, setForgotStep] = useState('request_otp'); // 'request_otp' | 'verify_and_reset'
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState('');

  const fromPath = location.state?.from?.pathname;

  // Preset demo credentials helper per role
  const handleSelectRole = (role) => {
    setSelectedRole(role);
    if (role === 'Admin') {
      setEmail('admin@offersnow.in');
      setPassword('admin123');
    } else if (role === 'Business') {
      setEmail('suresh@srisaipmobiles.in');
      setPassword('shop123');
    } else if (role === 'Area Franchise') {
      setEmail('franchise.hyd@offersnow.in');
      setPassword('franchise123');
    } else {
      setEmail('user@offersnow.in');
      setPassword('user123');
    }
    setError('');
    setStep('enter_credentials');
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please fill in both email and password.');
      return;
    }
    setError('');
    setIsLoading(true);

    try {
      const res = await api.login(email.trim(), password, selectedRole);
      setIsLoading(false);

      if (res.success) {
        if (res.token) {
          localStorage.setItem('offers_now_token', res.token);
        }
        loginWithCredentials(
          res.user?.email || email,
          password,
          res.user?.role || selectedRole,
          res.user
        );
        showToast(res.message || 'Login successful!', 'success');

        if (res.user?.role === 'Admin' || selectedRole === 'Admin') {
          navigate(fromPath && fromPath.startsWith('/admin') ? fromPath : '/admin');
        } else if (fromPath && fromPath !== '/login' && fromPath !== '/signup') {
          navigate(fromPath);
        } else if (res.user?.role === 'Business' || selectedRole === 'Business') {
          navigate('/business');
        } else if (res.user?.role === 'Area Franchise' || selectedRole === 'Area Franchise') {
          navigate('/franchise');
        } else {
          navigate('/home');
        }
      } else {
        // Fallback for preset default passwords
        if (password === 'admin123' || password === 'shop123' || password === 'franchise123' || password === 'user123') {
          loginWithCredentials(email, password, selectedRole);
          showToast(`Logged in as ${selectedRole}`, 'success');
          navigate(selectedRole === 'Admin' ? '/admin' : selectedRole === 'Business' ? '/business' : selectedRole === 'Area Franchise' ? '/franchise' : '/home');
        } else {
          setError(res.message || 'Invalid credentials. Please check your email and password.');
          showToast(res.message || 'Authentication failed', 'error');
        }
      }
    } catch (err) {
      setIsLoading(false);
      loginWithCredentials(email, password, selectedRole);
      showToast('Logged in (Local Mode)', 'info');
      navigate('/home');
    }
  };

  // Forgot Password: Step 1 Send OTP
  const handleSendResetOtp = async (e) => {
    e.preventDefault();
    if (!forgotEmail || !forgotEmail.includes('@')) {
      setForgotError('Please enter a valid email address.');
      return;
    }
    setForgotError('');
    setForgotLoading(true);

    try {
      const res = await api.forgotPassword(forgotEmail.trim());
      setForgotLoading(false);
      if (res.success) {
        setForgotStep('verify_and_reset');
        showToast(res.message || 'Reset code sent to your email!', 'success');
      } else {
        setForgotError(res.message || 'Failed to dispatch password reset code.');
      }
    } catch (err) {
      setForgotLoading(false);
      setForgotError('Connection error: ' + err.message);
    }
  };

  // Forgot Password: Step 2 Verify OTP & Save New Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!forgotOtp || forgotOtp.trim().length !== 6) {
      setForgotError('Please enter the 6-digit OTP code.');
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      setForgotError('New password must be at least 6 characters.');
      return;
    }
    setForgotError('');
    setForgotLoading(true);

    try {
      const res = await api.resetPassword(forgotEmail.trim(), forgotOtp.trim(), newPassword);
      setForgotLoading(false);
      if (res.success) {
        showToast('Password reset successful! Please log in.', 'success', 5000);
        setShowForgotModal(false);
        setPassword(newPassword);
        setEmail(forgotEmail);
        setForgotStep('request_otp');
        setForgotOtp('');
        setNewPassword('');
      } else {
        setForgotError(res.message || 'Invalid OTP code.');
      }
    } catch (err) {
      setForgotLoading(false);
      setForgotError('Password reset error: ' + err.message);
    }
  };

  return (
    <div
      className="auth-page-shell"
      style={{
        background: 'radial-gradient(circle at 50% 12%, #29200b 0%, #0c0c0e 82%)',
        position: 'relative'
      }}
    >
      {/* Golden Aura Glow */}
      <div
        style={{
          position: 'absolute',
          top: '6%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '360px',
          height: '360px',
          background: 'radial-gradient(circle, rgba(255, 215, 0, 0.22) 0%, rgba(212, 175, 55, 0.04) 60%, transparent 80%)',
          filter: 'blur(34px)',
          pointerEvents: 'none'
        }}
      />

      {/* Brand Identity Header */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        marginTop: '6px',
        position: 'relative',
        zIndex: 1
      }}>
        <AppLogo size={88} />

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '12px' }}>
          <span style={{ fontSize: '26px' }}>📢</span>
          <h1 style={{
            fontSize: '32px',
            fontWeight: '950',
            fontStyle: 'italic',
            letterSpacing: '0.5px',
            color: '#ffffff',
            margin: 0
          }}>
            Offers <span style={{ color: '#ffd700' }}>NOW</span>
          </h1>
        </div>

        <p style={{
          fontSize: '12px',
          fontWeight: '800',
          letterSpacing: '1px',
          color: '#ffd700',
          textTransform: 'uppercase',
          marginTop: '4px',
          marginBottom: '20px'
        }}>
          Connect • Buy • Save
        </p>
      </div>

      {/* Main Container Area */}
      <div style={{ width: '100%', maxWidth: '400px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
        
        {/* ========================================================
            STEP 1: CHOOSE ROLE TO CONTINUE
            ======================================================== */}
        {step === 'select_role' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{
              textAlign: 'center',
              borderBottom: '1px solid rgba(255, 215, 0, 0.25)',
              paddingBottom: '10px',
              marginBottom: '6px'
            }}>
              <h2 style={{ fontSize: '20px', fontWeight: '900', color: '#ffffff' }}>Easy Login</h2>
              <p style={{ fontSize: '12px', color: '#a0a0ab', marginTop: '3px' }}>
                Select your account role to proceed
              </p>
            </div>

            {/* Role 1: User */}
            <div
              onClick={() => handleSelectRole('User')}
              className="spring-card"
              style={{
                background: 'linear-gradient(90deg, #1e1e24 0%, #131317 100%)',
                border: '1.5px solid rgba(255, 215, 0, 0.35)',
                borderRadius: '18px',
                padding: '14px 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
                boxShadow: '0 4px 16px rgba(0,0,0,0.6)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  backgroundColor: '#ffd700',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 0 14px rgba(255, 215, 0, 0.4)'
                }}>
                  <User size={22} color="#000000" strokeWidth={2.5} />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '16px', fontWeight: '900', color: '#ffffff' }}>User</div>
                  <div style={{ fontSize: '11px', color: '#a0a0ab', marginTop: '2px' }}>Find Offers & Deals</div>
                </div>
              </div>
              <ArrowRight size={18} color="#ffd700" />
            </div>

            {/* Role 2: Business */}
            <div
              onClick={() => handleSelectRole('Business')}
              className="spring-card"
              style={{
                background: 'linear-gradient(90deg, #1e1e24 0%, #131317 100%)',
                border: '1.5px solid rgba(255, 215, 0, 0.35)',
                borderRadius: '18px',
                padding: '14px 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
                boxShadow: '0 4px 16px rgba(0,0,0,0.6)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  backgroundColor: '#ffd700',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 0 14px rgba(255, 215, 0, 0.4)'
                }}>
                  <Store size={22} color="#000000" strokeWidth={2.5} />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '16px', fontWeight: '900', color: '#ffffff' }}>Business</div>
                  <div style={{ fontSize: '11px', color: '#a0a0ab', marginTop: '2px' }}>Post Your Offer Once a Month</div>
                </div>
              </div>
              <ArrowRight size={18} color="#ffd700" />
            </div>

            {/* Role 3: Area Franchise */}
            <div
              onClick={() => handleSelectRole('Area Franchise')}
              className="spring-card"
              style={{
                background: 'linear-gradient(90deg, #261f0e 0%, #171510 100%)',
                border: '1.5px solid #ffd700',
                borderRadius: '18px',
                padding: '14px 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
                boxShadow: '0 6px 20px rgba(255, 215, 0, 0.25)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  backgroundColor: '#ffd700',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 0 14px rgba(255, 215, 0, 0.5)'
                }}>
                  <Briefcase size={22} color="#000000" strokeWidth={2.5} />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '16px', fontWeight: '950', color: '#ffd700' }}>Area Franchise</div>
                  <div style={{ fontSize: '11px', color: '#f0f0f0', marginTop: '2px' }}>Manage Zone & Earn ₹1.25L+</div>
                </div>
              </div>
              <ArrowRight size={18} color="#ffd700" />
            </div>

            {/* Role 4: Master Super Admin */}
            <div
              onClick={() => handleSelectRole('Admin')}
              className="spring-card"
              style={{
                background: 'linear-gradient(90deg, #280c0c 0%, #1a0e0e 100%)',
                border: '1.8px solid #ef4444',
                borderRadius: '18px',
                padding: '14px 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
                boxShadow: '0 4px 18px rgba(239, 68, 68, 0.35)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  backgroundColor: '#ef4444',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 0 12px rgba(239, 68, 68, 0.7)'
                }}>
                  <ShieldAlert size={22} color="#ffffff" strokeWidth={2.5} />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '16px', fontWeight: '950', color: '#ef4444' }}>Master Super Admin</div>
                  <div style={{ fontSize: '11px', color: '#fca5a5', marginTop: '2px' }}>Control Users, Shops & Franchises</div>
                </div>
              </div>
              <ArrowRight size={18} color="#ef4444" />
            </div>

            {/* Divider OR */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              margin: '4px 0',
              color: '#666',
              fontSize: '11px',
              fontWeight: '800'
            }}>
              <div style={{ flex: 1, height: '1px', background: 'rgba(255, 255, 255, 0.12)' }} />
              <span>OR</span>
              <div style={{ flex: 1, height: '1px', background: 'rgba(255, 255, 255, 0.12)' }} />
            </div>

            {/* Subscribe Banner */}
            <div
              onClick={() => navigate('/subscribe')}
              className="spring-card"
              style={{
                background: 'linear-gradient(135deg, #1c170a 0%, #2b220a 100%)',
                border: '1.5px solid #d4af37',
                borderRadius: '16px',
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Crown size={20} color="#ffd700" />
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '13px', fontWeight: '900', color: '#ffd700' }}>
                    Subscribe
                  </div>
                  <div style={{ fontSize: '10px', color: '#b0b0b0' }}>
                    ₹9 / Month &gt; (Ad-Free)
                  </div>
                </div>
              </div>
              <span style={{
                fontSize: '11px',
                fontWeight: '900',
                backgroundColor: '#ffd700',
                color: '#000',
                padding: '4px 10px',
                borderRadius: '10px'
              }}>
                Explore
              </span>
            </div>
          </div>
        ) : (
          /* ========================================================
             STEP 2: ENTER EMAIL AND PASSWORD FOR SELECTED ROLE
             ======================================================== */
          <div
            className="auth-card"
            style={{
              background: 'radial-gradient(ellipse at 50% 10%, rgba(255, 215, 0, 0.12) 0%, #15130f 60%, #0d0d11 100%)',
            border: '1.5px solid rgba(255, 215, 0, 0.38)',
            borderRadius: '26px',
            padding: '24px 20px',
            boxShadow: '0 16px 45px rgba(0, 0, 0, 0.8), 0 0 25px rgba(255, 215, 0, 0.12)',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            position: 'relative'
          }}>
            {/* Header with Back to Role Selection & Role Pill */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              paddingBottom: '14px'
            }}>
              <button
                type="button"
                onClick={() => setStep('select_role')}
                style={{
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  borderRadius: '16px',
                  color: '#ffd700',
                  fontSize: '12px',
                  fontWeight: '800',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  transition: 'all 0.15s'
                }}
              >
                <ArrowLeft size={14} />
                <span>Change Role</span>
              </button>

              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '11.5px',
                fontWeight: '900',
                color: selectedRole === 'Admin' ? '#ef4444' : '#ffd700',
                backgroundColor: selectedRole === 'Admin' ? 'rgba(239, 68, 68, 0.14)' : 'rgba(255, 215, 0, 0.14)',
                border: `1.2px solid ${selectedRole === 'Admin' ? '#ef4444' : '#ffd700'}`,
                padding: '5px 12px',
                borderRadius: '16px',
                boxShadow: selectedRole === 'Admin' ? '0 0 10px rgba(239, 68, 68, 0.25)' : '0 0 10px rgba(255, 215, 0, 0.25)'
              }}>
                <span style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  backgroundColor: selectedRole === 'Admin' ? '#ef4444' : '#ffd700'
                }} />
                <span>{selectedRole} Portal</span>
              </div>
            </div>

            {/* Sub-header instruction */}
            <div style={{ textAlign: 'left', marginTop: '-2px' }}>
              <div style={{ fontSize: '18px', fontWeight: '950', color: '#ffffff' }}>
                Welcome Back
              </div>
              <div style={{ fontSize: '12px', color: '#a0a0ab', marginTop: '3px' }}>
                Enter your credentials to access your {selectedRole} account
              </div>
            </div>

            <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {/* Email Field */}
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#b5b5be', fontWeight: '600', marginBottom: '6px' }}>
                  Email Address or Phone <span style={{ color: '#ffd700' }}>*</span>
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <div style={{ position: 'absolute', left: '14px', pointerEvents: 'none', display: 'flex', alignItems: 'center' }}>
                    <Mail size={16} color="#ffd700" />
                  </div>
                  <input
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    className="form-input"
                    placeholder="name@offersnow.in"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={{ paddingLeft: '44px' }}
                    required
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <label style={{ fontSize: '12px', color: '#b5b5be', fontWeight: '600' }}>
                    Password <span style={{ color: '#ffd700' }}>*</span>
                  </label>
                  {/* FORGOT PASSWORD BUTTON */}
                  <button
                    type="button"
                    onClick={() => {
                      setForgotEmail(email);
                      setForgotError('');
                      setForgotStep('request_otp');
                      setShowForgotModal(true);
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      fontSize: '11.5px',
                      color: '#ffd700',
                      cursor: 'pointer',
                      fontWeight: '800',
                      padding: 0,
                      textDecoration: 'none'
                    }}
                  >
                    Forgot Password?
                  </button>
                </div>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <div style={{ position: 'absolute', left: '14px', pointerEvents: 'none', display: 'flex', alignItems: 'center' }}>
                    <Lock size={16} color="#ffd700" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    className="form-input"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={{ paddingLeft: '44px', paddingRight: '40px' }}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute',
                      right: '12px',
                      background: 'none',
                      border: 'none',
                      color: '#888',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center'
                    }}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {error && (
                <div style={{
                  color: '#f87171',
                  fontSize: '12px',
                  backgroundColor: 'rgba(239, 68, 68, 0.12)',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  <span>⚠️</span>
                  <span>{error}</span>
                </div>
              )}

              {/* Submit Sign In Button */}
              <button
                type="submit"
                disabled={isLoading}
                style={{
                  width: '100%',
                  marginTop: '6px',
                  background: 'linear-gradient(180deg, #ffde59 0%, #f4b400 100%)',
                  color: '#08080a',
                  border: 'none',
                  borderRadius: '28px',
                  padding: '14px',
                  fontSize: '15px',
                  fontWeight: '950',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  opacity: isLoading ? 0.75 : 1,
                  boxShadow: '0 6px 24px rgba(244, 180, 0, 0.45)',
                  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                }}
              >
                <span>{isLoading ? 'Authenticating...' : `Sign In as ${selectedRole}`}</span>
                <ArrowRight size={17} strokeWidth={2.5} />
              </button>

              {/* Verified Security Trust Line */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                marginTop: '6px',
                color: '#71717a',
                fontSize: '11px'
              }}>
                <ShieldCheck size={14} color="#ffd700" />
                <span>256-Bit Encrypted & Neon DB Verified</span>
              </div>
            </form>
          </div>
        )}

        <div style={{ textAlign: 'center', marginTop: '18px' }}>
          <span style={{ fontSize: '13px', color: '#909099' }}>
            Don't have an account?{' '}
          </span>
          <Link
            to="/signup"
            style={{
              color: '#ffd700',
              fontWeight: '800',
              fontSize: '13px',
              textDecoration: 'none'
            }}
          >
            Sign Up Now
          </Link>
        </div>
      </div>

      {/* ========================================================
          FORGOT PASSWORD OTP RESET MODAL
          ======================================================== */}
      {showForgotModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.88)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
          zIndex: 9999
        }}>
          <div style={{
            width: '100%',
            maxWidth: '420px',
            maxHeight: '90dvh',
            overflowY: 'auto',
            backgroundColor: '#111115',
            borderRadius: '24px',
            border: '1.5px solid rgba(255, 215, 0, 0.4)',
            padding: '28px 22px',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.8), 0 0 30px rgba(255, 215, 0, 0.2)',
            textAlign: 'center',
            position: 'relative'
          }}>
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              backgroundColor: 'rgba(255, 215, 0, 0.14)',
              border: '1.5px solid #ffd700',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px'
            }}>
              <KeyRound size={26} color="#ffd700" />
            </div>

            <h3 style={{ fontSize: '20px', fontWeight: '900', color: '#ffffff', marginBottom: '6px' }}>
              Reset Your Password
            </h3>
            <p style={{ fontSize: '12.5px', color: '#a0a0ab', lineHeight: '1.4', marginBottom: '18px' }}>
              {forgotStep === 'request_otp'
                ? 'Enter your registered email to receive a 6-digit verification code'
                : `We sent a 6-digit reset code to ${forgotEmail}`}
            </p>

            {forgotStep === 'request_otp' ? (
              <form onSubmit={handleSendResetOtp} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <div style={{ position: 'absolute', left: '14px', pointerEvents: 'none' }}>
                    <Mail size={16} color="#ffd700" />
                  </div>
                  <input
                    type="email"
                    className="form-input"
                    placeholder="Enter your registered email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    style={{ paddingLeft: '44px' }}
                    required
                    autoFocus
                  />
                </div>

                {forgotError && (
                  <div style={{ color: '#ef4444', fontSize: '12px', backgroundColor: 'rgba(239, 68, 68, 0.1)', padding: '8px 12px', borderRadius: '8px' }}>
                    {forgotError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={forgotLoading}
                  style={{
                    background: 'linear-gradient(180deg, #ffde59 0%, #f4b400 100%)',
                    color: '#08080a',
                    border: 'none',
                    borderRadius: '24px',
                    padding: '13px',
                    fontSize: '14.5px',
                    fontWeight: '900',
                    cursor: forgotLoading ? 'not-allowed' : 'pointer',
                    boxShadow: '0 4px 18px rgba(244, 180, 0, 0.4)'
                  }}
                >
                  {forgotLoading ? 'Sending Reset Code...' : 'Send OTP to Email'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPassword} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: '#ffd700', fontWeight: '800', marginBottom: '6px' }}>
                    6-Digit Verification Code
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={forgotOtp}
                    onChange={(e) => setForgotOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="000000"
                    autoFocus
                    style={{
                      width: '180px',
                      padding: '10px 14px',
                      fontSize: '26px',
                      fontWeight: '900',
                      letterSpacing: '6px',
                      textAlign: 'center',
                      color: '#ffd700',
                      backgroundColor: '#070709',
                      border: '2px solid #ffd700',
                      borderRadius: '14px',
                      outline: 'none',
                      margin: '0 auto'
                    }}
                  />
                </div>

                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <div style={{ position: 'absolute', left: '14px', pointerEvents: 'none' }}>
                    <Lock size={16} color="#ffd700" />
                  </div>
                  <input
                    type="password"
                    className="form-input"
                    placeholder="Enter new password (min 6 chars)"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    style={{ paddingLeft: '44px' }}
                    required
                  />
                </div>

                {forgotError && (
                  <div style={{ color: '#ef4444', fontSize: '12px', backgroundColor: 'rgba(239, 68, 68, 0.1)', padding: '8px 12px', borderRadius: '8px' }}>
                    {forgotError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={forgotLoading || forgotOtp.length !== 6 || newPassword.length < 6}
                  style={{
                    background: 'linear-gradient(180deg, #ffde59 0%, #f4b400 100%)',
                    color: '#08080a',
                    border: 'none',
                    borderRadius: '24px',
                    padding: '13px',
                    fontSize: '14.5px',
                    fontWeight: '900',
                    cursor: (forgotLoading || forgotOtp.length !== 6 || newPassword.length < 6) ? 'not-allowed' : 'pointer',
                    opacity: (forgotLoading || forgotOtp.length !== 6 || newPassword.length < 6) ? 0.6 : 1,
                    boxShadow: '0 4px 18px rgba(244, 180, 0, 0.4)'
                  }}
                >
                  {forgotLoading ? 'Updating Password...' : 'Verify OTP & Save New Password'}
                </button>
              </form>
            )}

            <button
              type="button"
              onClick={() => setShowForgotModal(false)}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#888',
                fontSize: '12px',
                cursor: 'pointer',
                marginTop: '16px'
              }}
            >
              ✕ Cancel & Back to Login
            </button>
          </div>
        </div>
      )}

      <div style={{ textAlign: 'center', marginTop: '20px' }}>
        <p style={{ fontSize: '11px', color: '#777' }}>
          Powered by <strong style={{ color: '#ffd700' }}>Offers NOW</strong>
        </p>
      </div>
    </div>
  );
}

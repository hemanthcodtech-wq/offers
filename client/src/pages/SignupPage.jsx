import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import AppLogo from '../components/AppLogo';
import api from '../services/api';
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  MapPin,
  Store,
  Briefcase,
  ArrowRight,
  Building,
  KeyRound,
  RotateCcw,
  CheckCircle2,
  Sparkles
} from 'lucide-react';

export default function SignupPage() {
  const navigate = useNavigate();
  const { signupUser, submitShopRequest, submitFranchiseRequest, showToast } = useApp();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('User'); // 'User' | 'Business' | 'Area Franchise'
  const [city, setCity] = useState('Hyderabad');
  const [businessName, setBusinessName] = useState('');
  const [franchiseZone, setFranchiseZone] = useState('Kukatpally & Ameerpet Zone');
  const [aadhaar, setAadhaar] = useState('');
  const [pan, setPan] = useState('');
  const [bankAccount, setBankAccount] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [bankName, setBankName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(true);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // OTP Verification State
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [otpMessage, setOtpMessage] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  // Trigger Send OTP Email via Nodemailer
  const handleRequestOtp = async (e) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !password.trim()) {
      setError('Please fill all mandatory fields.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (!agreed) {
      setError('Please agree to terms & conditions.');
      return;
    }

    setError('');
    setIsLoading(true);

    try {
      const result = await api.sendOtp(email, fullName);
      setIsLoading(false);

      if (result.success) {
        setShowOtpModal(true);
        setOtpMessage(`Verification OTP has been dispatched to ${email}. Please check your inbox.`);
        showToast(`Verification code sent to ${email}`, 'success');
        startCooldown();
      } else {
        setError(result.message || 'Failed to send verification code. Please check email address.');
        showToast(result.message || 'Could not send OTP', 'error');
      }
    } catch (err) {
      setIsLoading(false);
      setError('Network connection error: ' + err.message);
    }
  };

  const startCooldown = () => {
    setResendCooldown(45);
    const interval = setInterval(() => {
      setResendCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0) return;
    setError('');
    setIsLoading(true);
    const result = await api.sendOtp(email, fullName);
    setIsLoading(false);
    if (result.success) {
      showToast('New verification code sent!', 'info');
      startCooldown();
    } else {
      setError(result.message || 'Could not resend OTP');
    }
  };

  // Verify OTP and complete registration
  const handleVerifyOtpAndRegister = async () => {
    if (!otpCode || otpCode.trim().length !== 6) {
      setError('Please enter the full 6-digit verification code.');
      return;
    }

    setError('');
    setIsVerifyingOtp(true);

    try {
      const response = await api.verifyOtpAndSignup({
        email: email.trim(),
        otp: otpCode.trim(),
        fullName: fullName.trim(),
        phone: phone.trim(),
        password,
        role,
        city,
        businessName: role === 'Business' ? businessName : undefined,
        franchiseZone: role === 'Area Franchise' ? franchiseZone : undefined,
        aadhaar: role === 'Area Franchise' ? aadhaar.trim() : undefined,
        pan: role === 'Area Franchise' ? pan.trim().toUpperCase() : undefined,
        bankAccount: role === 'Area Franchise' ? bankAccount.trim() : undefined,
        ifsc: role === 'Area Franchise' ? ifscCode.trim().toUpperCase() : undefined,
        bankName: role === 'Area Franchise' ? bankName.trim() : undefined
      });

      setIsVerifyingOtp(false);

      if (response.success) {
        showToast('Email verified! Account created successfully.', 'success', 4000);

        if (role === 'Business') {
          submitShopRequest({
            businessName: businessName || `${fullName}'s Store`,
            owner: fullName,
            email,
            phone,
            city,
            category: 'Retail & Mobiles',
            plan: '₹499/mo Merchant Pass',
            notes: 'Registered via signup portal. Email verified with OTP.'
          });
          signupUser({
            name: fullName,
            email,
            phone,
            role: 'Business',
            city,
            token: response.token,
            isNewBusiness: true
          });
          navigate('/business');
        } else if (role === 'Area Franchise') {
          submitFranchiseRequest({
            applicantName: fullName,
            zone: franchiseZone || `${city} Central & West Hub`,
            city,
            phone,
            email,
            aadharNumber: 'XXXX-XXXX-Pending',
            panNumber: 'Pending Verification',
            bankAccount: 'To be collected upon approval',
            ifscCode: 'Pending',
            bankName: 'Pending'
          });
          signupUser({
            name: fullName,
            email,
            phone,
            role: 'Area Franchise',
            city,
            token: response.token
          });
          navigate('/franchise');
        } else {
          signupUser({
            name: fullName,
            email,
            phone,
            role: 'User',
            city,
            token: response.token
          });
          navigate('/home');
        }
      } else {
        setError(response.message || 'Invalid or expired OTP code.');
        showToast(response.message || 'Verification failed', 'error');
      }
    } catch (err) {
      setIsVerifyingOtp(false);
      setError('Verification request error: ' + err.message);
    }
  };

  return (
    <div style={{
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '24px 20px 36px',
      background: 'radial-gradient(circle at 50% 8%, #28200c 0%, #0c0c0e 82%)',
      position: 'relative'
    }}>
      <div className="gold-burst" />

      {/* Header with real logo.png */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        marginTop: '4px',
        position: 'relative',
        zIndex: 1
      }}>
        <AppLogo size={78} showLiveBadge={true} />

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '12px' }}>
          <span style={{ fontSize: '22px' }}>📢</span>
          <h1 style={{
            fontSize: '28px',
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
          fontSize: '11.5px',
          fontWeight: '800',
          letterSpacing: '1px',
          color: '#ffd700',
          textTransform: 'uppercase',
          marginTop: '6px',
          marginBottom: '18px',
          opacity: 0.95
        }}>
          Create Your Account With OTP Verification
        </p>
      </div>

      {/* Form Container */}
      <div style={{ width: '100%', maxWidth: '420px', margin: '0 auto', position: 'relative', zIndex: 1 }}>
        <form onSubmit={handleRequestOtp} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          
          {/* Account Type Selector */}
          <div>
            <label style={{ display: 'block', fontSize: '12px', color: '#ffd700', fontWeight: '800', marginBottom: '8px' }}>
              Choose Account Type
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
              {[
                { name: 'User', icon: User, desc: 'Find Deals' },
                { name: 'Business', icon: Store, desc: 'Post Offers' },
                { name: 'Area Franchise', icon: Briefcase, desc: 'Manage Zone' }
              ].map((item) => {
                const Icon = item.icon;
                const isSelected = role === item.name;
                return (
                  <div
                    key={item.name}
                    onClick={() => setRole(item.name)}
                    style={{
                      padding: '12px 6px',
                      borderRadius: '14px',
                      border: isSelected ? '1.8px solid #ffd700' : '1px solid rgba(255, 255, 255, 0.08)',
                      backgroundColor: isSelected ? 'rgba(255, 215, 0, 0.14)' : '#121215',
                      boxShadow: isSelected ? '0 0 14px rgba(255, 215, 0, 0.22)' : 'none',
                      textAlign: 'center',
                      cursor: 'pointer',
                      transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                    }}
                  >
                    <Icon size={20} color={isSelected ? '#ffd700' : '#8a8a93'} style={{ margin: '0 auto 6px' }} />
                    <div style={{ fontSize: '11.5px', fontWeight: '800', color: isSelected ? '#ffd700' : '#dcdce0' }}>
                      {item.name === 'Area Franchise' ? 'Franchise' : item.name}
                    </div>
                    <div style={{ fontSize: '9px', color: isSelected ? '#ffde59' : '#71717a', marginTop: '2px' }}>
                      {item.desc}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Full Name */}
          <div>
            <label style={{ display: 'block', fontSize: '12px', color: '#b5b5be', fontWeight: '600', marginBottom: '5px' }}>
              Full Name <span style={{ color: '#ffd700' }}>*</span>
            </label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <div style={{ position: 'absolute', left: '14px', pointerEvents: 'none', display: 'flex', alignItems: 'center' }}>
                <User size={17} color="#ffd700" />
              </div>
              <input
                type="text"
                className="form-input"
                style={{ paddingLeft: '44px' }}
                placeholder="Ramesh Kumar"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Conditional Business Name */}
          {role === 'Business' && (
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: '#ffd700', fontWeight: '600', marginBottom: '5px' }}>
                Store / Business Name <span style={{ color: '#ffd700' }}>*</span>
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <div style={{ position: 'absolute', left: '14px', pointerEvents: 'none', display: 'flex', alignItems: 'center' }}>
                  <Store size={17} color="#ffd700" />
                </div>
                <input
                  type="text"
                  className="form-input"
                  style={{ paddingLeft: '44px' }}
                  placeholder="Sri Sai Mobiles & Electronics"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  required
                />
              </div>
            </div>
          )}

          {/* Conditional Franchise Area Zone & KYC/Bank Details */}
          {role === 'Area Franchise' && (
            <div style={{
              background: 'rgba(255, 215, 0, 0.05)',
              border: '1px solid rgba(255, 215, 0, 0.25)',
              borderRadius: '16px',
              padding: '12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#ffd700', fontWeight: '600', marginBottom: '5px' }}>
                  Requested Area / Zone <span style={{ color: '#ffd700' }}>*</span>
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <div style={{ position: 'absolute', left: '14px', pointerEvents: 'none', display: 'flex', alignItems: 'center' }}>
                    <Building size={17} color="#ffd700" />
                  </div>
                  <input
                    type="text"
                    className="form-input"
                    style={{ paddingLeft: '44px' }}
                    placeholder="e.g. Kukatpally & Ameerpet Zone"
                    value={franchiseZone}
                    onChange={(e) => setFranchiseZone(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="auth-grid-2">
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', color: '#ffd700', fontWeight: '600', marginBottom: '4px' }}>
                    Aadhaar Number *
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="XXXX-XXXX-8921"
                    value={aadhaar}
                    onChange={(e) => setAadhaar(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', color: '#ffd700', fontWeight: '600', marginBottom: '4px' }}>
                    PAN Number *
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="ABCDE1234F"
                    value={pan}
                    onChange={(e) => setPan(e.target.value.toUpperCase())}
                    required
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11.5px', color: '#ffd700', fontWeight: '600', marginBottom: '4px' }}>
                  Bank Account Number *
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Account Number for Payouts"
                  value={bankAccount}
                  onChange={(e) => setBankAccount(e.target.value)}
                  required
                />
              </div>

              <div className="auth-grid-2">
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', color: '#ffd700', fontWeight: '600', marginBottom: '4px' }}>
                    IFSC Code *
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="HDFC0001234"
                    value={ifscCode}
                    onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11.5px', color: '#ffd700', fontWeight: '600', marginBottom: '4px' }}>
                    Bank Name *
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="HDFC Bank"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>
          )}

          {/* Email & Phone grid */}
          <div className="auth-grid-2">
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: '#b5b5be', fontWeight: '600', marginBottom: '5px' }}>
                Email (For OTP) <span style={{ color: '#ffd700' }}>*</span>
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <div style={{ position: 'absolute', left: '13px', pointerEvents: 'none', display: 'flex', alignItems: 'center' }}>
                  <Mail size={16} color="#ffd700" />
                </div>
                <input
                  type="email"
                  className="form-input"
                  placeholder="user@example.com"
                  style={{ paddingLeft: '40px', fontSize: '13px' }}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', color: '#b5b5be', fontWeight: '600', marginBottom: '5px' }}>
                Phone No.
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <div style={{ position: 'absolute', left: '13px', pointerEvents: 'none', display: 'flex', alignItems: 'center' }}>
                  <Phone size={16} color="#ffd700" />
                </div>
                <input
                  type="tel"
                  className="form-input"
                  placeholder="+91 98765 00000"
                  style={{ paddingLeft: '40px', fontSize: '13px' }}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* City Selector */}
          <div>
            <label style={{ display: 'block', fontSize: '12px', color: '#b5b5be', fontWeight: '600', marginBottom: '5px' }}>
              City / Territory
            </label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <div style={{ position: 'absolute', left: '14px', pointerEvents: 'none', display: 'flex', alignItems: 'center', zIndex: 2 }}>
                <MapPin size={17} color="#ffd700" />
              </div>
              <select
                className="form-input"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                style={{
                  paddingLeft: '44px',
                  appearance: 'none',
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23ffd700' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`,
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'right 16px center'
                }}
              >
                <option value="Hyderabad">Hyderabad</option>
                <option value="Bengaluru">Bengaluru</option>
                <option value="Mumbai">Mumbai</option>
                <option value="Delhi NCR">Delhi NCR</option>
                <option value="Chennai">Chennai</option>
              </select>
            </div>
          </div>

          {/* Passwords */}
          <div className="auth-grid-2">
            <div>
              <label style={{ display: 'block', fontSize: '12px', color: '#b5b5be', fontWeight: '600', marginBottom: '5px' }}>
                Password <span style={{ color: '#ffd700' }}>*</span>
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <div style={{ position: 'absolute', left: '13px', pointerEvents: 'none', display: 'flex', alignItems: 'center' }}>
                  <Lock size={16} color="#ffd700" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  placeholder="••••••••"
                  style={{ paddingLeft: '40px', paddingRight: '36px', fontSize: '13px' }}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: '#8e8e99',
                    display: 'flex',
                    alignItems: 'center'
                  }}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', color: '#b5b5be', fontWeight: '600', marginBottom: '5px' }}>
                Confirm <span style={{ color: '#ffd700' }}>*</span>
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <div style={{ position: 'absolute', left: '13px', pointerEvents: 'none', display: 'flex', alignItems: 'center' }}>
                  <Lock size={16} color="#ffd700" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  placeholder="••••••••"
                  style={{ paddingLeft: '40px', fontSize: '13px' }}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>
          </div>

          {/* Terms checkbox */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '9px', marginTop: '2px' }}>
            <input
              type="checkbox"
              id="terms"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              style={{
                accentColor: '#ffd700',
                width: '17px',
                height: '17px',
                cursor: 'pointer',
                borderRadius: '4px'
              }}
            />
            <label htmlFor="terms" style={{ fontSize: '11.5px', color: '#a0a0a8', cursor: 'pointer', userSelect: 'none' }}>
              I agree to Offers NOW{' '}
              <a href="/privacy" target="_blank" rel="noopener noreferrer" style={{ color: '#ffd700', textDecoration: 'underline' }}>
                Privacy Policy
              </a>{' '}
              and{' '}
              <a href="/terms" target="_blank" rel="noopener noreferrer" style={{ color: '#ffd700', textDecoration: 'underline' }}>
                User Terms
              </a>.
            </label>
          </div>

          {error && !showOtpModal && (
            <div style={{
              color: '#f87171',
              fontSize: '12px',
              backgroundColor: 'rgba(239, 68, 68, 0.12)',
              padding: '10px 14px',
              borderRadius: '10px',
              border: '1px solid rgba(239, 68, 68, 0.28)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <span>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          {/* Submit Sign Up Button: Triggers Nodemailer OTP */}
          <button
            type="submit"
            disabled={isLoading}
            style={{
              width: '100%',
              marginTop: '6px',
              background: 'linear-gradient(180deg, #ffde59 0%, #f5a623 100%)',
              color: '#08080a',
              border: 'none',
              borderRadius: '28px',
              padding: '14px',
              fontSize: '15px',
              fontWeight: '900',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              opacity: isLoading ? 0.75 : 1,
              boxShadow: '0 6px 24px rgba(245, 166, 35, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.4)',
              transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
            }}
          >
            <span>{isLoading ? 'Sending Verification Code...' : `Verify Email & Register (${role === 'Area Franchise' ? 'Franchise' : role})`}</span>
            <ArrowRight size={17} />
          </button>

          {/* Already have an account */}
          <div style={{ textAlign: 'center', marginTop: '6px' }}>
            <span style={{ fontSize: '13px', color: '#909099' }}>
              Already registered?{' '}
            </span>
            <Link
              to="/login"
              style={{
                color: '#ffd700',
                fontWeight: '800',
                fontSize: '13px',
                textDecoration: 'none',
                marginLeft: '3px'
              }}
            >
              Sign In
            </Link>
          </div>
        </form>
      </div>

      {/* Interactive OTP Verification Modal */}
      {showOtpModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.85)',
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
            backgroundColor: '#111115',
            borderRadius: '24px',
            border: '1.5px solid rgba(255, 215, 0, 0.4)',
            padding: '28px 24px',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.8), 0 0 30px rgba(255, 215, 0, 0.2)',
            textAlign: 'center',
            position: 'relative'
          }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: 'rgba(255, 215, 0, 0.15)',
              border: '1.5px solid #ffd700',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px'
            }}>
              <KeyRound size={28} color="#ffd700" />
            </div>

            <h3 style={{ fontSize: '20px', fontWeight: '900', color: '#ffffff', marginBottom: '8px' }}>
              Enter Verification Code
            </h3>
            <p style={{ fontSize: '13px', color: '#bbb', lineHeight: '1.5', marginBottom: '20px' }}>
              We sent a 6-digit one-time password (OTP) via email to{' '}
              <strong style={{ color: '#ffd700' }}>{email}</strong>
            </p>

            <div style={{ marginBottom: '16px' }}>
              <input
                type="text"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                autoFocus
                style={{
                  width: '200px',
                  padding: '12px 16px',
                  fontSize: '28px',
                  fontWeight: '900',
                  letterSpacing: '8px',
                  textAlign: 'center',
                  color: '#ffd700',
                  backgroundColor: '#070709',
                  border: '2px solid #ffd700',
                  borderRadius: '16px',
                  outline: 'none',
                  boxShadow: '0 0 15px rgba(255, 215, 0, 0.3)'
                }}
              />
            </div>

            {error && (
              <div style={{
                color: '#ef4444',
                fontSize: '12px',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                padding: '8px 12px',
                borderRadius: '8px',
                border: '1px solid rgba(239, 68, 68, 0.2)',
                marginBottom: '16px'
              }}>
                {error}
              </div>
            )}

            <button
              onClick={handleVerifyOtpAndRegister}
              disabled={isVerifyingOtp || otpCode.length !== 6}
              style={{
                width: '100%',
                background: 'linear-gradient(180deg, #ffde59 0%, #f4b400 100%)',
                color: '#000000',
                border: 'none',
                borderRadius: '24px',
                padding: '14px',
                fontSize: '15px',
                fontWeight: '900',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: (isVerifyingOtp || otpCode.length !== 6) ? 'not-allowed' : 'pointer',
                opacity: (isVerifyingOtp || otpCode.length !== 6) ? 0.6 : 1,
                boxShadow: '0 6px 20px rgba(244, 180, 0, 0.45)',
                marginBottom: '12px'
              }}
            >
              <CheckCircle2 size={18} />
              <span>{isVerifyingOtp ? 'Verifying...' : 'Verify OTP & Complete Signup'}</span>
            </button>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '12px' }}>
              <button
                onClick={() => setShowOtpModal(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#888',
                  fontSize: '12px',
                  cursor: 'pointer'
                }}
              >
                ← Edit Details
              </button>

              <button
                onClick={handleResendOtp}
                disabled={resendCooldown > 0 || isLoading}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: resendCooldown > 0 ? '#666' : '#ffd700',
                  fontSize: '12px',
                  fontWeight: '700',
                  cursor: resendCooldown > 0 ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <RotateCcw size={13} />
                <span>{resendCooldown > 0 ? `Resend code in ${resendCooldown}s` : 'Resend Code'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <div style={{ textAlign: 'center', marginTop: '16px' }}>
        <p style={{ fontSize: '11px', color: '#777' }}>
          Offers NOW Platform • Powered by Express & Neon DB
        </p>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import MapboxLocationPicker from '../components/MapboxLocationPicker';
import { useApp } from '../context/AppContext';
import api from '../services/api';
import {
  Store,
  User,
  Phone,
  Mail,
  MapPin,
  Layers,
  ChevronDown,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  TrendingUp,
  LocateFixed
} from 'lucide-react';

export default function BecomeBusinessPage() {
  const navigate = useNavigate();
  const { user, selectedCity, switchToBusinessRole, loginWithCredentials, showToast } = useApp();

  const [checkingExisting, setCheckingExisting] = useState(true);

  const [businessName, setBusinessName] = useState(user?.businessName || '');
  const [ownerName, setOwnerName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [email, setEmail] = useState(user?.email || '');
  const [category, setCategory] = useState('Mobiles');
  const [city, setCity] = useState(user?.location || selectedCity || 'Hyderabad');
  const [address, setAddress] = useState('');
  const [lat, setLat] = useState(17.44);
  const [lng, setLng] = useState(78.45);
  const [isLocating, setIsLocating] = useState(false);
  const [locationCaptured, setLocationCaptured] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isAlreadyBusiness = user?.role === 'Business' || user?.role === 'Admin';

  useEffect(() => {
    let active = true;
    const verifyExistingBusiness = async () => {
      if (isAlreadyBusiness) {
        navigate('/business', { replace: true });
        return;
      }
      if (!user?.email) {
        if (active) setCheckingExisting(false);
        return;
      }
      try {
        const res = await api.checkBusinessAccount(user.email);
        if (active && res?.exists && res?.user) {
          if (res.token) localStorage.setItem('offers_now_token', res.token);
          loginWithCredentials(res.user.email, '', 'Business', res.user);
          showToast('Business account found! Switching to Merchant Panel...', 'success');
          navigate('/business', { replace: true });
          return;
        }
      } catch {}
      if (active) setCheckingExisting(false);
    };
    verifyExistingBusiness();
    return () => { active = false; };
  }, [user?.email, isAlreadyBusiness]);

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported by your browser', 'error');
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const detectedLat = Number(pos.coords.latitude.toFixed(6));
        const detectedLng = Number(pos.coords.longitude.toFixed(6));
        setLat(detectedLat);
        setLng(detectedLng);
        setLocationCaptured(true);
        setIsLocating(false);
        showToast(`📍 Shop GPS locked: ${detectedLat}, ${detectedLng}`, 'success');
      },
      () => {
        setIsLocating(false);
        showToast('Could not fetch GPS. You can enter landmark manually.', 'error');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSwitchToBusiness = async (e) => {
    e.preventDefault();
    if (!businessName.trim() || !ownerName.trim() || !phone.trim() || !email.trim()) {
      showToast('Please fill your Store Name, Owner Name, Phone, and Email.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await switchToBusinessRole({
        businessName: businessName.trim(),
        ownerName: ownerName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        category,
        city,
        address: address.trim(),
        lat,
        lng
      });

      if (res?.success) {
        showToast(`Welcome Merchant! Switched to Business Portal for ${businessName.trim()} 🚀`, 'success', 4000);
        navigate('/business');
      } else {
        showToast('Could not switch account right now. Please try again.', 'error');
      }
    } catch (err) {
      showToast('Error switching account: ' + err.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (checkingExisting) {
    return (
      <div style={{ paddingBottom: '95px' }}>
        <Header title="Switch to Business" showBack={true} showNotifications={false} />
        <div style={{ padding: '60px 20px', textAlign: 'center', color: '#ffd700', fontWeight: '800', fontSize: '14px' }}>
          Checking for existing business account...
        </div>
      </div>
    );
  }

  return (
    <div style={{ paddingBottom: '95px' }}>
      <Header title="Switch to Business" showBack={true} showNotifications={false} />

      <div style={{ padding: '16px 18px', maxWidth: '580px', margin: '0 auto' }}>
        {/* Hero Upgrade Card */}
        <div style={{
          background: 'linear-gradient(135deg, #241c08 0%, #141418 100%)',
          border: '1.5px solid #ffd700',
          borderRadius: '20px',
          padding: '20px',
          marginBottom: '20px',
          boxShadow: '0 8px 25px rgba(255, 215, 0, 0.2)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            backgroundColor: '#ffd700',
            color: '#000',
            padding: '4px 10px',
            borderRadius: '12px',
            fontSize: '10px',
            fontWeight: '900',
            marginBottom: '10px'
          }}>
            <Sparkles size={12} />
            <span>MERCHANT UPGRADE</span>
          </div>

          <h2 style={{ fontSize: '20px', fontWeight: '950', color: '#fff', lineHeight: '1.25' }}>
            Switch Your Account to <span style={{ color: '#ffd700' }}>Business Man</span>
          </h2>
          <p style={{ fontSize: '12.5px', color: '#bbb', marginTop: '6px', lineHeight: '1.5' }}>
            Promote your local shop, publish live discount deals, and get direct customer calls & walk-ins across {city}.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginTop: '14px' }}>
            {[
              { icon: Store, label: 'Store Profile' },
              { icon: TrendingUp, label: 'Live Analytics' },
              { icon: ShieldCheck, label: '₹499/mo Pass' }
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  style={{
                    background: 'rgba(255, 215, 0, 0.08)',
                    border: '1px solid rgba(255, 215, 0, 0.22)',
                    borderRadius: '12px',
                    padding: '8px 6px',
                    textAlign: 'center'
                  }}
                >
                  <Icon size={16} color="#ffd700" style={{ margin: '0 auto 4px' }} />
                  <div style={{ fontSize: '10.5px', fontWeight: '800', color: '#fff' }}>{item.label}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* If already Business, offer instant shortcut */}
        {isAlreadyBusiness && (
          <div style={{
            background: 'rgba(34, 197, 94, 0.1)',
            border: '1.5px solid #22c55e',
            borderRadius: '16px',
            padding: '14px 16px',
            marginBottom: '18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <CheckCircle2 size={22} color="#22c55e" />
              <div>
                <div style={{ fontSize: '13px', fontWeight: '900', color: '#fff' }}>
                  Business Access Already Active
                </div>
                <div style={{ fontSize: '11px', color: '#a0a0ab' }}>
                  Jump straight into your Merchant Dashboard
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/business')}
              style={{
                background: '#22c55e',
                color: '#000',
                fontWeight: '900',
                fontSize: '12px',
                border: 'none',
                borderRadius: '12px',
                padding: '8px 14px',
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              Open Panel →
            </button>
          </div>
        )}

        {/* Store Details Form */}
        <form onSubmit={handleSwitchToBusiness} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#ffd700', fontWeight: '800', marginBottom: '6px' }}>
              <Store size={14} color="#ffd700" />
              <span>Store / Business Name *</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Sri Sai Mobiles & Electronics"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              required
              style={{
                width: '100%',
                backgroundColor: '#121216',
                border: '1.5px solid rgba(255, 215, 0, 0.35)',
                borderRadius: '14px',
                padding: '13px 15px',
                color: '#fff',
                fontSize: '14px',
                fontWeight: '600',
                outline: 'none'
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#c4c4cc', fontWeight: '700', marginBottom: '6px' }}>
                <User size={13} color="#ffd700" />
                <span>Owner Name *</span>
              </label>
              <input
                type="text"
                placeholder="Your Full Name"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                required
                style={{
                  width: '100%',
                  backgroundColor: '#121216',
                  border: '1.5px solid rgba(255, 215, 0, 0.25)',
                  borderRadius: '14px',
                  padding: '12px 14px',
                  color: '#fff',
                  fontSize: '13px',
                  outline: 'none'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#c4c4cc', fontWeight: '700', marginBottom: '6px' }}>
                <Phone size={13} color="#ffd700" />
                <span>Business Phone *</span>
              </label>
              <input
                type="tel"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                style={{
                  width: '100%',
                  backgroundColor: '#121216',
                  border: '1.5px solid rgba(255, 215, 0, 0.25)',
                  borderRadius: '14px',
                  padding: '12px 14px',
                  color: '#fff',
                  fontSize: '13px',
                  outline: 'none'
                }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#c4c4cc', fontWeight: '700', marginBottom: '6px' }}>
              <Mail size={13} color="#ffd700" />
              <span>Account Email ID *</span>
            </label>
            <input
              type="email"
              placeholder="owner@store.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{
                width: '100%',
                backgroundColor: '#121216',
                border: '1.5px solid rgba(255, 215, 0, 0.25)',
                borderRadius: '14px',
                padding: '12px 14px',
                color: '#fff',
                fontSize: '13px',
                outline: 'none'
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#c4c4cc', fontWeight: '700', marginBottom: '6px' }}>
                <Layers size={13} color="#ffd700" />
                <span>Category</span>
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  style={{
                    width: '100%',
                    backgroundColor: '#121216',
                    border: '1.5px solid rgba(255, 215, 0, 0.25)',
                    borderRadius: '14px',
                    padding: '12px 30px 12px 14px',
                    color: '#fff',
                    fontSize: '13px',
                    outline: 'none',
                    appearance: 'none',
                    cursor: 'pointer'
                  }}
                >
                  <option value="Mobiles">📱 Mobiles & Tech</option>
                  <option value="Fashion">👗 Fashion & Clothing</option>
                  <option value="Grocery">🛒 Supermarket / Grocery</option>
                  <option value="Dining">🍽️ Restaurant / Cafe</option>
                  <option value="Electronics">⚡ Home Electronics</option>
                </select>
                <ChevronDown size={14} color="#ffd700" style={{ position: 'absolute', right: '12px', pointerEvents: 'none' }} />
              </div>
            </div>

            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#c4c4cc', fontWeight: '700', marginBottom: '6px' }}>
                <MapPin size={13} color="#ffd700" />
                <span>City</span>
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  style={{
                    width: '100%',
                    backgroundColor: '#121216',
                    border: '1.5px solid rgba(255, 215, 0, 0.25)',
                    borderRadius: '14px',
                    padding: '12px 30px 12px 14px',
                    color: '#fff',
                    fontSize: '13px',
                    outline: 'none',
                    appearance: 'none',
                    cursor: 'pointer'
                  }}
                >
                  <option value="Hyderabad">Hyderabad</option>
                  <option value="Bengaluru">Bengaluru</option>
                  <option value="Mumbai">Mumbai</option>
                  <option value="Delhi NCR">Delhi NCR</option>
                  <option value="Chennai">Chennai</option>
                </select>
                <ChevronDown size={14} color="#ffd700" style={{ position: 'absolute', right: '12px', pointerEvents: 'none' }} />
              </div>
            </div>
          </div>

          <div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#c4c4cc', fontWeight: '700', marginBottom: '6px' }}>
              <MapPin size={13} color="#ffd700" />
              <span>Shop Address / Landmark</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Ameerpet Main Road, Near Metro Pillar 14"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              style={{
                width: '100%',
                backgroundColor: '#121216',
                border: '1.5px solid rgba(255, 215, 0, 0.25)',
                borderRadius: '14px',
                padding: '12px 14px',
                color: '#fff',
                fontSize: '13px',
                outline: 'none'
              }}
            />
          </div>

          {/* Interactive Mapbox Location Picker */}
          <div style={{
            background: '#15151a',
            border: '1px solid rgba(255, 215, 0, 0.25)',
            borderRadius: '14px',
            padding: '12px 14px'
          }}>
            <div style={{ fontSize: '12px', fontWeight: '800', color: '#ffd700', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <MapPin size={14} color="#ffd700" />
              <span>Pin Shop Location on Mapbox</span>
            </div>
            <MapboxLocationPicker
              lat={lat}
              lng={lng}
              height="190px"
              onChange={(newLat, newLng) => {
                setLat(newLat);
                setLng(newLng);
                setLocationCaptured(true);
              }}
              onAddressFound={(placeName) => {
                if (!address.trim()) setAddress(placeName);
              }}
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              width: '100%',
              marginTop: '6px',
              background: 'linear-gradient(180deg, #ffde59 0%, #f4b400 100%)',
              color: '#000',
              fontWeight: '950',
              fontSize: '15px',
              padding: '15px',
              borderRadius: '26px',
              border: 'none',
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: '0 6px 20px rgba(244, 180, 0, 0.4)',
              opacity: isSubmitting ? 0.75 : 1
            }}
          >
            <span>{isSubmitting ? 'Switching Account...' : 'Switch to Business Portal'}</span>
            <ArrowRight size={18} strokeWidth={2.5} />
          </button>
        </form>
      </div>
    </div>
  );
}

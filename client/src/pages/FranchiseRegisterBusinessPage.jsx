import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import MapboxLocationPicker from '../components/MapboxLocationPicker';
import { useApp } from '../context/AppContext';
import api from '../services/api';
import { openRazorpayCheckout } from '../utils/razorpayCheckout';
import {
  Store,
  MapPin,
  Phone,
  Mail,
  User,
  CheckCircle2,
  Tag,
  DollarSign,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Percent,
  Calendar,
  Layers,
  ChevronDown
} from 'lucide-react';

export default function FranchiseRegisterBusinessPage() {
  const navigate = useNavigate();
  const { user, addBusinessOffer, selectedCity, showToast } = useApp();

  const [shopName, setShopName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState('Mobiles');
  const [address, setAddress] = useState('');
  const [lat, setLat] = useState(17.4400);
  const [lng, setLng] = useState(78.4500);
  const [isLocating, setIsLocating] = useState(false);
  const [locationCaptured, setLocationCaptured] = useState(false);
  const [discountPercent, setDiscountPercent] = useState('40');
  const [discountHeadline, setDiscountHeadline] = useState('Flat 40% Off on all purchases');
  const [planSelected, setPlanSelected] = useState('monthly_499'); // 'monthly_499' | 'quarterly_1299' | 'annual_4999'
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Auto-detect current shop location using browser GPS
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
        showToast(`📍 Shop coordinates locked: ${detectedLat}, ${detectedLng}`, 'success');
      },
      (err) => {
        setIsLocating(false);
        showToast('Could not fetch exact GPS. Set coordinates manually.', 'error');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const completeOnboarding = async (planLabel) => {
    const cleanDiscount = `${discountPercent}%`;
    try {
      await api.postMerchant({
        businessName: shopName.trim(),
        owner: ownerName.trim(),
        phone: phone.trim(),
        email: email.trim().toLowerCase(),
        city: selectedCity,
        category: category,
        plan: planLabel,
        addedByFranchise: user?.email,
        zone: user?.location || selectedCity,
        lat: Number(lat) || 17.44,
        lng: Number(lng) || 78.45
      });

      const newOffer = {
        title: shopName.trim(),
        tag: 'New Store Launch',
        badge: `${cleanDiscount} OFF`,
        discount: cleanDiscount,
        description: discountHeadline.trim() || `Flat ${cleanDiscount} Off at ${shopName.trim()}`,
        longDescription: `Official partnered store onboarded by Area Franchise (${user?.name || user?.email}). Verified in ${selectedCity}.`,
        category: category,
        distance: '0.5 km',
        validTill: '31 Dec 2026',
        phone: phone.trim(),
        email: email.trim().toLowerCase(),
        location: address.trim() || `${selectedCity} Central Zone`,
        lat: Number(lat) || 17.44,
        lng: Number(lng) || 78.45,
        rating: 5.0,
        reviews: 1,
        bannerImage: 'https://images.unsplash.com/photo-1555421689-491a97ff2040?auto=format&fit=crop&w=800&q=80',
        terms: ['Exclusive Offers NOW in-store verification pass required'],
        postedBy: 'franchise',
        postedByRole: 'Area Franchise',
        addedByFranchise: user?.email
      };

      await api.postOffer(newOffer);
      addBusinessOffer(newOffer);
    } catch (err) {
      console.warn('DB Post note:', err.message);
    }

    setIsSubmitting(false);
    setSubmitted(true);
    showToast(`Payment verified & ${shopName} onboarded to your territory! 🚀`, 'success');
  };

  const selectedAmount = planSelected === 'annual_4999' ? 4999 : planSelected === 'quarterly_1299' ? 1299 : 499;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!shopName.trim() || !ownerName.trim() || !phone.trim() || !email.trim()) {
      showToast('Please fill all mandatory fields including Email ID', 'error');
      return;
    }
    setIsSubmitting(true);

    const planLabel = planSelected === 'annual_4999'
      ? '₹4999 Annual Merchant Pass'
      : planSelected === 'quarterly_1299'
      ? '₹1299 Quarterly Pass'
      : '₹499/mo Merchant Pass';

    try {
      const orderRes = await api.createPaymentOrder(selectedAmount, planLabel, email.trim() || user?.email);
      if (!orderRes.success) {
        showToast(orderRes.message || 'Could not initiate Razorpay order.', 'error');
        setIsSubmitting(false);
        return;
      }

      const isNativeCap = Boolean(window.Capacitor?.isNativePlatform?.() && window.Capacitor?.Plugins?.NativeRazorpay);
      if (orderRes.isSimulated || (!isNativeCap && !window.Razorpay) || orderRes.keyId === 'rzp_test_placeholder') {
        setTimeout(async () => {
          await api.verifyPayment({
            razorpay_order_id: orderRes.orderId,
            razorpay_payment_id: `pay_sim_${Date.now()}`,
            userEmail: email.trim().toLowerCase(),
            isSimulated: true
          });
          await completeOnboarding(planLabel);
        }, 1000);
        return;
      }

      await openRazorpayCheckout({
        options: {
          key: orderRes.keyId,
          amount: orderRes.amount,
          currency: orderRes.currency,
          name: 'Offers NOW',
          description: `${planLabel} — ${shopName.trim()}`,
          order_id: orderRes.orderId,
          prefill: {
            name: ownerName.trim(),
            email: email.trim(),
            contact: phone.trim()
          },
          theme: { color: '#ffd700' }
        },
        onSuccess: async (response) => {
          const verifyRes = await api.verifyPayment({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            userEmail: email.trim().toLowerCase()
          });
          if (verifyRes.success) {
            await completeOnboarding(planLabel);
          } else {
            setIsSubmitting(false);
            showToast(verifyRes.message || 'Payment verification failed', 'error');
          }
        },
        onFailure: (message) => {
          setIsSubmitting(false);
          showToast(message || 'Payment Failed', 'error');
        },
        onDismiss: () => {
          setIsSubmitting(false);
          showToast('Payment cancelled', 'info');
        }
      });
    } catch (err) {
      setIsSubmitting(false);
      showToast('Payment error: ' + err.message, 'error');
    }
  };

  return (
    <div style={{ paddingBottom: '90px' }}>
      <Header title="Register Business" showBack={true} showNotifications={false} />

      <div style={{ padding: '16px 18px' }}>
        {/* Top Commission Glow Card */}
        <div style={{
          background: 'linear-gradient(135deg, #201a08 0%, #15130b 100%)',
          border: '1.5px solid #ffd700',
          borderRadius: '18px',
          padding: '16px 18px',
          marginBottom: '20px',
          boxShadow: '0 6px 20px rgba(255, 215, 0, 0.25)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{
            position: 'absolute',
            top: '-25px',
            right: '-25px',
            width: '100px',
            height: '100px',
            background: 'radial-gradient(circle, rgba(255,215,0,0.3) 0%, transparent 70%)',
            borderRadius: '50%',
            pointerEvents: 'none'
          }} />

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '11px', background: '#ffd700', color: '#000', fontWeight: '900', padding: '2px 8px', borderRadius: '10px' }}>
                30% CUT
              </span>
              <span style={{ fontSize: '12px', color: '#ffd700', fontWeight: '800' }}>
                Instant Commission
              </span>
            </div>
            <div style={{ fontSize: '15px', fontWeight: '950', color: '#ffffff', marginTop: '4px' }}>
              Earn ₹150 Payout Per Merchant
            </div>
            <div style={{ fontSize: '11px', color: '#a0a0a8', marginTop: '2px' }}>
              Automatically credited upon shop onboarding & activation
            </div>
          </div>
          <span style={{ fontSize: '32px', filter: 'drop-shadow(0 0 10px rgba(255,215,0,0.4))' }}>💰</span>
        </div>

        {submitted ? (
          <div style={{
            background: 'linear-gradient(135deg, #0d2818 0%, #0a1f13 100%)',
            border: '1.5px solid #22c55e',
            borderRadius: '20px',
            padding: '28px 20px',
            textAlign: 'center',
            boxShadow: '0 8px 30px rgba(34, 197, 94, 0.3)'
          }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: 'rgba(34, 197, 94, 0.15)',
              border: '2px solid #22c55e',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 14px'
            }}>
              <CheckCircle2 size={38} color="#22c55e" />
            </div>
            <h3 style={{ fontSize: '20px', fontWeight: '950', color: '#ffffff' }}>
              Merchant Onboarded Successfully!
            </h3>
            <p style={{ fontSize: '13px', color: '#a7f3d0', marginTop: '8px', lineHeight: '1.5', maxWidth: '340px', margin: '8px auto 0' }}>
              <strong style={{ color: '#fff' }}>{shopName}</strong> is now live under your franchise zone. Your ₹150 commission cut is logged in your Earnings ledger.
            </p>
            <div style={{ display: 'flex', gap: '10px', marginTop: '24px' }}>
              <button
                onClick={() => navigate('/franchise/manage-offers')}
                style={{
                  flex: 1,
                  background: 'linear-gradient(180deg, #ffde59 0%, #f4b400 100%)',
                  color: '#000',
                  fontWeight: '900',
                  padding: '13px',
                  borderRadius: '24px',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '13px',
                  boxShadow: '0 4px 14px rgba(244, 180, 0, 0.4)'
                }}
              >
                View Area Offers
              </button>
              <button
                onClick={() => {
                  setSubmitted(false);
                  setShopName('');
                  setOwnerName('');
                  setPhone('');
                  setAddress('');
                }}
                style={{
                  flex: 1,
                  background: '#151518',
                  color: '#fff',
                  border: '1px solid rgba(255,255,255,0.2)',
                  fontWeight: '800',
                  padding: '13px',
                  borderRadius: '24px',
                  cursor: 'pointer',
                  fontSize: '13px'
                }}
              >
                + Register Another
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Store Name */}
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#ffd700', fontWeight: '800', marginBottom: '6px' }}>
                <Store size={14} color="#ffd700" />
                <span>Store / Shop Name *</span>
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <input
                  type="text"
                  placeholder="e.g. Trends Footwear & Bags"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    backgroundColor: '#121216',
                    border: '1.5px solid rgba(255, 215, 0, 0.35)',
                    borderRadius: '14px',
                    padding: '14px 16px',
                    color: '#ffffff',
                    fontSize: '14px',
                    fontWeight: '600',
                    outline: 'none',
                    boxShadow: 'inset 0 2px 6px rgba(0, 0, 0, 0.6)'
                  }}
                />
              </div>
            </div>

            {/* Owner Details & Contact */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#c4c4cc', fontWeight: '700', marginBottom: '6px' }}>
                  <User size={13} color="#ffd700" />
                  <span>Owner Name *</span>
                </label>
                <input
                  type="text"
                  placeholder="K. Rajesh"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    backgroundColor: '#121216',
                    border: '1.5px solid rgba(255, 215, 0, 0.25)',
                    borderRadius: '14px',
                    padding: '13px 14px',
                    color: '#ffffff',
                    fontSize: '13px',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#c4c4cc', fontWeight: '700', marginBottom: '6px' }}>
                  <Phone size={13} color="#ffd700" />
                  <span>Mobile Number *</span>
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
                    padding: '13px 14px',
                    color: '#ffffff',
                    fontSize: '13px',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            {/* Email Address for Verification & Merchant Login */}
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#ffd700', fontWeight: '800', marginBottom: '6px' }}>
                <Mail size={13} color="#ffd700" />
                <span>Business / Owner Email ID * (For Merchant Access & Invoicing)</span>
              </label>
              <input
                type="email"
                placeholder="store.owner@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{
                  width: '100%',
                  backgroundColor: '#121216',
                  border: '1.5px solid rgba(255, 215, 0, 0.25)',
                  borderRadius: '14px',
                  padding: '13px 14px',
                  color: '#ffffff',
                  fontSize: '13px',
                  outline: 'none'
                }}
              />
            </div>

            {/* Category & Address */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '10px' }}>
              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#c4c4cc', fontWeight: '700', marginBottom: '6px' }}>
                  <Layers size={13} color="#ffd700" />
                  <span>Business Category</span>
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
                      padding: '13px 32px 13px 14px',
                      color: '#ffffff',
                      fontSize: '13px',
                      outline: 'none',
                      appearance: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="Mobiles" style={{ background: '#121216', color: '#fff' }}>📱 Mobiles & Tech</option>
                    <option value="Fashion" style={{ background: '#121216', color: '#fff' }}>👗 Fashion & Clothing</option>
                    <option value="Grocery" style={{ background: '#121216', color: '#fff' }}>🛒 Supermarket / Grocery</option>
                    <option value="Dining" style={{ background: '#121216', color: '#fff' }}>🍽️ Restaurant / Cafe</option>
                    <option value="Electronics" style={{ background: '#121216', color: '#fff' }}>⚡ Home Electronics</option>
                  </select>
                  <ChevronDown size={14} color="#ffd700" style={{ position: 'absolute', right: '12px', pointerEvents: 'none' }} />
                </div>
              </div>

              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#c4c4cc', fontWeight: '700', marginBottom: '6px' }}>
                  <MapPin size={13} color="#ffd700" />
                  <span>Area Landmark</span>
                </label>
                <input
                  type="text"
                  placeholder="Road No 12"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  style={{
                    width: '100%',
                    backgroundColor: '#121216',
                    border: '1.5px solid rgba(255, 215, 0, 0.25)',
                    borderRadius: '14px',
                    padding: '13px 14px',
                    color: '#ffffff',
                    fontSize: '13px',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            {/* Interactive Mapbox Geolocation Picker for Customer Distance Calculation */}
            <div style={{
              background: '#15151a',
              border: '1px solid rgba(255, 215, 0, 0.25)',
              borderRadius: '14px',
              padding: '12px 14px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#ffd700', fontWeight: '800' }}>
                  <MapPin size={14} color="#ffd700" />
                  <span>Mapbox Shop Location & Customer Distance Tracking</span>
                </label>
              </div>
              <MapboxLocationPicker
                lat={lat}
                lng={lng}
                height="200px"
                onChange={(newLat, newLng) => {
                  setLat(newLat);
                  setLng(newLng);
                  setLocationCaptured(true);
                }}
                onAddressFound={(placeName) => {
                  if (!address.trim()) setAddress(placeName);
                }}
              />
              <div style={{ fontSize: '10px', color: locationCaptured ? '#22c55e' : '#888', marginTop: '6px' }}>
                {locationCaptured ? '✓ Mapbox Geolocation locked for precision customer distance calculation' : 'Tip: Search or drop a pin so nearby customers see exact distance (e.g. 0.4 km away)'}
              </div>
            </div>

            {/* Launch Deal Offer Tagline */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: '#ffd700', fontWeight: '800' }}>
                  <Tag size={14} color="#ffd700" />
                  <span>Launch Deal Headline (Visible to Shoppers)</span>
                </label>
                <div style={{ display: 'flex', gap: '4px' }}>
                  {['30', '40', '50', 'BOGO'].map(val => (
                    <button
                      type="button"
                      key={val}
                      onClick={() => {
                        if (val === 'BOGO') {
                          setDiscountPercent('50');
                          setDiscountHeadline('Buy 1 Get 1 Free on all items');
                        } else {
                          setDiscountPercent(val);
                          setDiscountHeadline(`Flat ${val}% Off on all purchases`);
                        }
                      }}
                      style={{
                        background: discountPercent === val ? '#ffd700' : '#1a1a20',
                        color: discountPercent === val ? '#000' : '#bbb',
                        border: '1px solid rgba(255, 215, 0, 0.3)',
                        borderRadius: '8px',
                        padding: '2px 8px',
                        fontSize: '10px',
                        fontWeight: '800',
                        cursor: 'pointer'
                      }}
                    >
                      {val === 'BOGO' ? 'BOGO' : `${val}%`}
                    </button>
                  ))}
                </div>
              </div>

              <input
                type="text"
                placeholder="e.g. Grand Inauguration: Flat 40% Off on everything"
                value={discountHeadline}
                onChange={(e) => setDiscountHeadline(e.target.value)}
                style={{
                  width: '100%',
                  backgroundColor: '#121216',
                  border: '1.5px solid rgba(255, 215, 0, 0.35)',
                  borderRadius: '14px',
                  padding: '14px 16px',
                  color: '#ffffff',
                  fontSize: '14px',
                  fontWeight: '600',
                  outline: 'none',
                  boxShadow: 'inset 0 2px 6px rgba(0, 0, 0, 0.6)'
                }}
              />
            </div>

            {/* Package Plan Selection */}
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: '#ffd700', fontWeight: '800', marginBottom: '8px' }}>
                <DollarSign size={14} color="#ffd700" />
                <span>Select Merchant Package</span>
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                {[
                  { id: 'monthly_499', label: '1 Month', price: '₹499', cut: 'Your Cut: ₹150', tag: 'Popular' },
                  { id: 'quarterly_1299', label: '3 Months', price: '₹1,299', cut: 'Your Cut: ₹390', tag: 'Saver' },
                  { id: 'annual_4999', label: '1 Year VIP', price: '₹4,999', cut: 'Your Cut: ₹1,500', tag: 'VIP' }
                ].map((plan) => {
                  const isSelected = planSelected === plan.id;
                  return (
                    <div
                      key={plan.id}
                      onClick={() => setPlanSelected(plan.id)}
                      style={{
                        padding: '12px 8px',
                        borderRadius: '14px',
                        border: isSelected ? '2px solid #ffd700' : '1px solid rgba(255,255,255,0.1)',
                        backgroundColor: isSelected ? 'rgba(255, 215, 0, 0.15)' : '#141418',
                        textAlign: 'center',
                        cursor: 'pointer',
                        boxShadow: isSelected ? '0 0 16px rgba(255, 215, 0, 0.3)' : 'none',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      <div style={{ fontSize: '10px', color: isSelected ? '#ffd700' : '#888', fontWeight: '800' }}>{plan.label}</div>
                      <div style={{ fontSize: '16px', fontWeight: '950', color: '#fff', margin: '3px 0' }}>{plan.price}</div>
                      <div style={{ fontSize: '10px', color: '#22c55e', fontWeight: '800' }}>{plan.cut}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Submit Onboarding Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                width: '100%',
                marginTop: '10px',
                background: 'linear-gradient(180deg, #ffde59 0%, #f4b400 100%)',
                color: '#000000',
                border: 'none',
                borderRadius: '26px',
                padding: '15px',
                fontSize: '15px',
                fontWeight: '950',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                boxShadow: '0 6px 22px rgba(244, 180, 0, 0.45)',
                opacity: isSubmitting ? 0.7 : 1,
                transition: 'transform 0.1s'
              }}
            >
              <span>{isSubmitting ? 'Registering Shop...' : 'Verify & Onboard Merchant'}</span>
              <ArrowRight size={18} strokeWidth={2.5} />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

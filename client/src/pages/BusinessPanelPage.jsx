import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';
import api from '../services/api';
import QrPaymentModal from '../components/QrPaymentModal';
import {
  Store,
  Upload,
  CheckCircle2,
  TrendingUp,
  Sparkles,
  BarChart3,
  Calendar,
  Eye,
  ArrowRight,
  ShieldCheck,
  PlusCircle,
  Clock,
  PhoneCall,
  Lock,
  CreditCard,
  QrCode,
  AlertTriangle,
  Zap
} from 'lucide-react';

export default function BusinessPanelPage() {
  const navigate = useNavigate();
  const { user, offers, businessPaid, setBusinessPaid, payBusinessPass, showToast } = useApp();
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  // If user object specifically marks plan as unpaid or status as pending, ensure businessPaid is strictly false
  const isActuallyPaid = Boolean(businessPaid && user?.plan !== 'Unpaid Merchant' && user?.status !== 'Pending Approval');

  // Find store's active deals
  const myLiveOffer = offers[0];

  // Razorpay Checkout Trigger
  const handleRazorpayPayment = async () => {
    setIsProcessingPayment(true);

    try {
      // 1. Create order on backend
      const orderRes = await api.createPaymentOrder(499, '₹499/mo Merchant Growth Pass', user?.email);

      if (!orderRes.success) {
        showToast(orderRes.message || 'Could not initiate Razorpay order.', 'error');
        setIsProcessingPayment(false);
        return;
      }

      const isNativeCap = Boolean(window.Capacitor?.isNativePlatform?.() && window.Capacitor?.Plugins?.NativeRazorpay);
      // Check if running in test simulation mode (e.g. before user pastes keys in .env)
      if (orderRes.isSimulated || (!isNativeCap && !window.Razorpay) || orderRes.keyId === 'rzp_test_placeholder') {
        setTimeout(async () => {
          await api.verifyPayment({
            razorpay_order_id: orderRes.orderId,
            razorpay_payment_id: `pay_sim_${Date.now()}`,
            userEmail: user?.email,
            isSimulated: true
          });
          setIsProcessingPayment(false);
          setShowPaymentModal(false);
          payBusinessPass();
        }, 1200);
        return;
      }

      // 2. Launch Razorpay Checkout (Native Android SDK in Capacitor, Web Modal in browser)
      await openRazorpayCheckout({
        options: {
          key: orderRes.keyId,
          amount: orderRes.amount,
          currency: orderRes.currency,
          name: 'Offers NOW',
          description: '₹499/mo Merchant Growth Pass',
          image: '/src/assets/logo.png',
          order_id: orderRes.orderId,
          prefill: {
            name: user?.name || 'Store Merchant',
            email: user?.email || '',
            contact: user?.phone || ''
          },
          theme: {
            color: '#ffd700'
          }
        },
        onSuccess: async (response) => {
          try {
            const verifyRes = await api.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              userEmail: user?.email
            });

            setIsProcessingPayment(false);
            setShowPaymentModal(false);

            if (verifyRes.success) {
              payBusinessPass();
            } else {
              showToast(verifyRes.message || 'Signature verification failed.', 'error');
            }
          } catch (err) {
            setIsProcessingPayment(false);
            showToast('Payment verification error: ' + err.message, 'error');
          }
        },
        onFailure: (message) => {
          setIsProcessingPayment(false);
          showToast(message || 'Payment Failed', 'error');
        },
        onDismiss: () => {
          setIsProcessingPayment(false);
          showToast('Payment cancelled.', 'info');
        }
      });
    } catch (err) {
      console.error('Razorpay checkout error:', err);
      setIsProcessingPayment(false);
      showToast('Payment gateway error: ' + err.message, 'error');
    }
  };

  const handleLockedFeatureClick = (featureName) => {
    showToast(`🔒 ${featureName} is locked! Complete ₹499 payment to activate your merchant pass.`, 'warning', 4000);
    setShowPaymentModal(true);
  };

  return (
    <div style={{ paddingBottom: '90px' }}>
      {/* Business Panel Header with Menu icon */}
      <Header
        title="Business Panel"
        showBack={false}
        showNotifications={false}
      />

      {/* Dynamic Hero Section: DIFFERENT BEFORE VS AFTER PAYMENT */}
      {!isActuallyPaid ? (
        /* ================= 1. PRE-PAYMENT LOCKED HERO SECTION ================= */
        <div style={{
          position: 'relative',
          padding: '24px 18px 20px',
          background: 'linear-gradient(180deg, #181105 0%, #0d0c08 50%, #09090b 100%)',
          borderBottom: '2px solid rgba(239, 68, 68, 0.45)',
          overflow: 'hidden'
        }}>
          {/* Background Ambient Glow */}
          <div style={{
            position: 'absolute',
            top: '-40px',
            right: '-30px',
            width: '180px',
            height: '180px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(239, 68, 68, 0.25) 0%, transparent 70%)',
            pointerEvents: 'none'
          }} />

          {/* Pending Verification / Locked Badge */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: 'rgba(239, 68, 68, 0.15)',
            border: '1.5px solid #ef4444',
            padding: '6px 14px',
            borderRadius: '24px',
            marginBottom: '14px',
            boxShadow: '0 0 15px rgba(239, 68, 68, 0.3)'
          }}>
            <Lock size={14} color="#ef4444" strokeWidth={2.5} />
            <span style={{ fontSize: '11px', fontWeight: '900', color: '#ef4444', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Account Activation Pending • Locked
            </span>
          </div>

          <h2 style={{ fontSize: '24px', fontWeight: '950', color: '#ffffff', letterSpacing: '0.2px', lineHeight: '1.2' }}>
            Welcome, {user?.name || 'Business Partner'}! 🏪
          </h2>
          <p style={{ fontSize: '13px', color: '#e2e8f0', marginTop: '6px', lineHeight: '1.4' }}>
            Your merchant account has been registered. Complete the one-time monthly activation pass of <strong style={{ color: '#ffd700' }}>₹499/-</strong> to unlock your store tools and start broadcasting offers to 50,000+ local customers.
          </p>

          {/* Status Warning Banner */}
          <div style={{
            marginTop: '16px',
            background: 'rgba(245, 158, 11, 0.12)',
            border: '1px solid rgba(245, 158, 11, 0.35)',
            borderRadius: '14px',
            padding: '12px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <AlertTriangle size={20} color="#f59e0b" style={{ flexShrink: 0 }} />
            <div style={{ fontSize: '12px', color: '#fef3c7', lineHeight: '1.35' }}>
              All dashboard features (Posting Offers, Deal Analytics & Customer Leads) remain locked until activation.
            </div>
          </div>

          {/* Instant Pay & Unlock Button */}
          <button
            onClick={() => setShowPaymentModal(true)}
            style={{
              width: '100%',
              marginTop: '18px',
              background: 'linear-gradient(135deg, #ffd700 0%, #f59e0b 100%)',
              color: '#000000',
              border: 'none',
              borderRadius: '28px',
              padding: '14px',
              fontSize: '15px',
              fontWeight: '950',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              cursor: 'pointer',
              boxShadow: '0 6px 20px rgba(245, 158, 11, 0.45)'
            }}
          >
            <CreditCard size={18} color="#000" strokeWidth={2.5} />
            <span>Pay ₹499 & Unlock All Merchant Pages Now</span>
            <ArrowRight size={16} color="#000" strokeWidth={3} />
          </button>
        </div>
      ) : (
        /* ================= 2. POST-PAYMENT ACTIVATED LUXURY HERO ================= */
        <div style={{ position: 'relative', height: '225px', overflow: 'hidden', background: '#0e0e12' }}>
          <img
            src="https://images.unsplash.com/photo-1555421689-491a97ff2040?auto=format&fit=crop&w=900&q=85"
            alt="Business Store Front"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center 40%',
              filter: 'brightness(0.85) contrast(1.05)'
            }}
          />
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(8, 8, 10, 0.45) 0%, rgba(8, 8, 10, 0.15) 35%, rgba(12, 12, 14, 0.98) 100%)'
          }} />

          {/* Verified Active Merchant Badge */}
          <div style={{
            position: 'absolute',
            top: '16px',
            left: '18px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: 'rgba(10, 10, 14, 0.9)',
            backdropFilter: 'blur(12px)',
            padding: '6px 14px',
            borderRadius: '24px',
            border: '1.8px solid #22c55e',
            boxShadow: '0 0 16px rgba(34, 197, 94, 0.45)'
          }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#22c55e', boxShadow: '0 0 8px #22c55e' }} />
            <ShieldCheck size={15} color="#22c55e" strokeWidth={2.5} />
            <span style={{ fontSize: '11px', fontWeight: '900', color: '#22c55e', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
              Active Merchant Partner (Paid ₹499)
            </span>
          </div>

          {/* Hero Title & Live Status */}
          <div style={{
            position: 'absolute',
            bottom: '16px',
            left: '18px',
            right: '18px'
          }}>
            <h2 style={{ fontSize: '26px', fontWeight: '950', color: '#ffffff', letterSpacing: '0.4px', lineHeight: '1.15' }}>
              Business Man Panel
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
              <Zap size={14} color="#ffd700" fill="#ffd700" />
              <p style={{ fontSize: '13px', color: '#ffd700', fontWeight: '800' }}>
                Store Broadcast Active • Post Your Deal 24/7 to 50,000+ Buyers
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Main Body Content */}
      <div style={{ padding: '16px 18px' }}>
        {/* Price Card: ₹499/- */}
        <div style={{
          background: isActuallyPaid
            ? 'linear-gradient(135deg, #ffd700 0%, #f5a623 50%, #d48806 100%)'
            : 'linear-gradient(135deg, #2a2415 0%, #1c180e 100%)',
          border: isActuallyPaid ? 'none' : '2px dashed #ffd700',
          borderRadius: '22px',
          padding: '20px 22px',
          color: isActuallyPaid ? '#000000' : '#ffffff',
          textAlign: 'center',
          boxShadow: isActuallyPaid ? '0 8px 30px rgba(244, 180, 0, 0.4)' : '0 8px 24px rgba(0, 0, 0, 0.6)',
          marginBottom: '20px',
          position: 'relative'
        }}>
          <div style={{
            fontSize: '12px',
            fontWeight: '900',
            textTransform: 'uppercase',
            letterSpacing: '0.8px',
            backgroundColor: isActuallyPaid ? '#000' : 'rgba(255, 215, 0, 0.15)',
            color: '#ffd700',
            border: isActuallyPaid ? 'none' : '1px solid #ffd700',
            display: 'inline-block',
            padding: '4px 14px',
            borderRadius: '12px',
            marginBottom: '8px'
          }}>
            {isActuallyPaid ? '✓ Merchant Growth Pass Active' : '🔒 Activation Required'}
          </div>

          <div style={{ fontSize: '44px', fontWeight: '950', lineHeight: '1', color: isActuallyPaid ? '#000' : '#ffd700' }}>
            ₹499/-
          </div>

          <div style={{ fontSize: '15px', fontWeight: '900', marginTop: '4px', color: isActuallyPaid ? '#000' : '#fff' }}>
            Post Your Offer Once a Month
          </div>
          <p style={{ fontSize: '12px', fontWeight: '700', opacity: 0.9, marginTop: '4px', color: isActuallyPaid ? '#222' : '#a0a0a0' }}>
            Active across Hyderabad Near-Me Feeds, Maps & Category Search
          </p>

          {!isActuallyPaid && (
            <button
              onClick={() => setShowPaymentModal(true)}
              style={{
                marginTop: '14px',
                background: 'linear-gradient(180deg, #ffde59 0%, #f4b400 100%)',
                color: '#000000',
                border: 'none',
                borderRadius: '24px',
                padding: '10px 24px',
                fontSize: '14px',
                fontWeight: '900',
                cursor: 'pointer',
                boxShadow: '0 4px 15px rgba(244, 180, 0, 0.5)'
              }}
            >
              💳 Complete Payment (₹499)
            </button>
          )}
        </div>

        {/* Feature Checkmarks */}
        <div style={{
          background: '#151518',
          border: '1.5px solid rgba(255, 215, 0, 0.28)',
          borderRadius: '20px',
          padding: '18px 20px',
          marginBottom: '22px',
          boxShadow: '0 4px 16px rgba(0,0,0,0.5)',
          position: 'relative'
        }}>
          {[
            { text: 'Upload Offer Image & Storefront Photo', desc: 'High-res visuals in nearby customer feeds' },
            { text: 'Edit Unlimited Times Anytime in Cycle', desc: 'Switch your discounts & products 24/7' },
            { text: 'Track Real-Time Views & Customer Leads', desc: 'Direct phone calls, directions & QR scans' }
          ].map((item, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: i === 2 ? 0 : '16px' }}>
              <div style={{
                width: '26px',
                height: '26px',
                borderRadius: '50%',
                backgroundColor: isActuallyPaid ? '#22c55e' : '#333',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: isActuallyPaid ? '0 0 12px rgba(34, 197, 94, 0.5)' : 'none',
                flexShrink: 0,
                marginTop: '2px'
              }}>
                {isActuallyPaid ? <CheckCircle2 size={16} strokeWidth={3} /> : <Lock size={12} color="#aaa" />}
              </div>
              <div>
                <div style={{ fontSize: '14px', fontWeight: '800', color: '#ffffff' }}>
                  {item.text}
                </div>
                <div style={{ fontSize: '11px', color: '#888', marginTop: '2px' }}>
                  {item.desc}
                </div>
              </div>
            </div>
          ))}

          {/* Primary CTA: Post Your Offer or Unlock */}
          {isActuallyPaid ? (
            <button
              onClick={() => navigate('/business/post-offer')}
              style={{
                width: '100%',
                marginTop: '20px',
                background: 'linear-gradient(180deg, #ffde59 0%, #f4b400 100%)',
                color: '#000000',
                border: 'none',
                borderRadius: '28px',
                padding: '15px',
                fontSize: '16px',
                fontWeight: '950',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer',
                boxShadow: '0 6px 22px rgba(244, 180, 0, 0.5)'
              }}
            >
              <span>✏️</span>
              <span>Post Your Offer</span>
            </button>
          ) : (
            <button
              onClick={() => handleLockedFeatureClick('Post Deal Page')}
              style={{
                width: '100%',
                marginTop: '20px',
                background: 'linear-gradient(180deg, #37332d 0%, #22201c 100%)',
                color: '#fef08a',
                border: '1px solid rgba(255, 215, 0, 0.4)',
                borderRadius: '28px',
                padding: '15px',
                fontSize: '15px',
                fontWeight: '900',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer'
              }}
            >
              <Lock size={16} color="#ffd700" />
              <span>Post Offer (Pay ₹499 to Unlock)</span>
            </button>
          )}
        </div>

        {/* Live Active Deal Snapshot (or Locked Placeholder) */}
        <h3 style={{ fontSize: '15px', fontWeight: '900', color: '#ffd700', marginBottom: '10px' }}>
          Your Currently Active Deal
        </h3>
        
        {isActuallyPaid && myLiveOffer ? (
          <div
            style={{
              background: '#151518',
              border: '1.5px solid rgba(255, 215, 0, 0.3)',
              borderRadius: '18px',
              padding: '14px',
              display: 'flex',
              gap: '12px',
              marginBottom: '20px',
              cursor: 'pointer'
            }}
            onClick={() => navigate(`/offers/${myLiveOffer.id}`)}
          >
            <img
              src={myLiveOffer?.bannerImage || '/logo.png'}
              alt={myLiveOffer?.title || 'Live Offer'}
              style={{ width: '80px', height: '80px', borderRadius: '12px', objectFit: 'cover' }}
            />
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <h4 style={{ fontSize: '15px', fontWeight: '900', color: '#fff' }}>{myLiveOffer?.title}</h4>
                <span style={{ backgroundColor: '#ffd700', color: '#000', fontSize: '10px', fontWeight: '900', padding: '2px 7px', borderRadius: '8px' }}>
                  {myLiveOffer?.discount}
                </span>
              </div>
              <p style={{ fontSize: '12px', color: '#a0a0a0', marginTop: '2px' }}>{myLiveOffer?.description}</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: '#22c55e', marginTop: '6px', fontWeight: '700' }}>
                <span className="live-beacon" />
                <span>Status: LIVE</span>
                <span>•</span>
                <span style={{ color: '#ffd700' }}>{myLiveOffer?.views ?? 0} Views</span>
              </div>
            </div>
          </div>
        ) : isActuallyPaid ? (
          <div
            style={{
              background: '#151518',
              border: '1.5px dashed rgba(255, 215, 0, 0.45)',
              borderRadius: '18px',
              padding: '20px',
              textAlign: 'center',
              marginBottom: '20px',
              cursor: 'pointer'
            }}
            onClick={() => navigate('/business/post-offer')}
          >
            <h4 style={{ fontSize: '15px', fontWeight: '900', color: '#ffd700', marginBottom: '6px' }}>
              No active offer yet — Post Your First Offer
            </h4>
            <p style={{ fontSize: '12px', color: '#a0a0a0', margin: 0 }}>
              Your account is activated! Tap here to publish your first deal for local customers.
            </p>
          </div>
        ) : (
          <div
            onClick={() => handleLockedFeatureClick('Live Deal Preview')}
            style={{
              background: '#151518',
              border: '1.5px dashed rgba(255, 215, 0, 0.3)',
              borderRadius: '18px',
              padding: '18px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              marginBottom: '20px',
              cursor: 'pointer',
              opacity: 0.8
            }}
          >
            <div style={{
              width: '54px',
              height: '54px',
              borderRadius: '14px',
              backgroundColor: 'rgba(255, 215, 0, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <Lock size={22} color="#ffd700" />
            </div>
            <div>
              <div style={{ fontSize: '14px', fontWeight: '900', color: '#ffffff' }}>No Deal Broadcasted Yet</div>
              <p style={{ fontSize: '11px', color: '#a0a0a0', marginTop: '2px' }}>
                Activate your merchant plan to showcase discounts on city feeds.
              </p>
            </div>
          </div>
        )}

        {/* Quick Hub Navigation Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '10px',
          marginBottom: '20px'
        }}>
          <div
            onClick={() => isActuallyPaid ? navigate('/business/analytics') : handleLockedFeatureClick('Lead Analytics')}
            style={{
              background: '#151518',
              border: '1px solid rgba(255, 215, 0, 0.25)',
              borderRadius: '16px',
              padding: '14px',
              cursor: 'pointer',
              position: 'relative',
              opacity: isActuallyPaid ? 1 : 0.7
            }}
          >
            {!isActuallyPaid && (
              <div style={{
                position: 'absolute',
                top: '10px',
                right: '10px',
                backgroundColor: '#ef4444',
                borderRadius: '50%',
                padding: '3px'
              }}>
                <Lock size={10} color="#fff" />
              </div>
            )}
            <BarChart3 size={20} color="#ffd700" style={{ marginBottom: '4px' }} />
            <div style={{ fontSize: '14px', fontWeight: '900', color: '#fff' }}>Lead Analytics</div>
            <div style={{ fontSize: '11px', color: isActuallyPaid ? '#22c55e' : '#888', marginTop: '2px' }}>
              {isActuallyPaid ? '482 Phone Calls >' : 'Locked'}
            </div>
          </div>

          <div
            onClick={() => navigate('/business/profile')}
            style={{
              background: '#151518',
              border: '1px solid rgba(255, 215, 0, 0.25)',
              borderRadius: '16px',
              padding: '14px',
              cursor: 'pointer'
            }}
          >
            <Store size={20} color="#ffd700" style={{ marginBottom: '4px' }} />
            <div style={{ fontSize: '14px', fontWeight: '900', color: '#fff' }}>Store Settings</div>
            <div style={{ fontSize: '11px', color: '#888', marginTop: '2px' }}>Manage Profile &gt;</div>
          </div>
        </div>
      </div>

      {/* ================= PAYMENT MODAL POPUP ================= */}
      {showPaymentModal && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.85)',
          backdropFilter: 'blur(8px)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}>
          <div style={{
            background: '#151518',
            border: '2px solid #ffd700',
            borderRadius: '24px',
            width: '100%',
            maxWidth: '380px',
            padding: '24px 20px',
            boxShadow: '0 10px 40px rgba(255, 215, 0, 0.35)',
            textAlign: 'center',
            position: 'relative'
          }}>
            <button
              onClick={() => setShowPaymentModal(false)}
              style={{
                position: 'absolute',
                top: '14px',
                right: '16px',
                background: 'transparent',
                border: 'none',
                color: '#aaa',
                fontSize: '18px',
                cursor: 'pointer'
              }}
            >
              ✕
            </button>

            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: 'rgba(255, 215, 0, 0.15)',
              border: '2px solid #ffd700',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 14px'
            }}>
              <CreditCard size={32} color="#ffd700" />
            </div>

            <h3 style={{ fontSize: '20px', fontWeight: '950', color: '#fff', marginBottom: '6px' }}>
              Merchant Pass Activation
            </h3>
            <p style={{ fontSize: '13px', color: '#a0a0a0', marginBottom: '16px' }}>
              Unlock posting deals, lead analytics, and city-wide broadcast.
            </p>

            <div style={{
              background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.1) 0%, rgba(212, 175, 55, 0.05) 100%)',
              border: '1px solid rgba(255, 215, 0, 0.3)',
              borderRadius: '16px',
              padding: '14px',
              marginBottom: '18px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span style={{ fontSize: '14px', fontWeight: '800', color: '#ffd700' }}>Monthly Fee:</span>
              <span style={{ fontSize: '24px', fontWeight: '950', color: '#ffffff' }}>₹499/-</span>
            </div>

            <div style={{ fontSize: '12px', color: '#888', marginBottom: '18px', textAlign: 'left', lineHeight: '1.5' }}>
              ✓ Instant unlock of all merchant features<br />
              ✓ Post deals to 50,000+ local customers<br />
              ✓ Direct customer calls & directions
            </div>

            <button
              onClick={() => {
                setShowPaymentModal(false);
                setIsProcessingPayment(true);
              }}
              style={{
                width: '100%',
                background: 'linear-gradient(180deg, #ffde59 0%, #f4b400 100%)',
                color: '#000000',
                border: 'none',
                borderRadius: '26px',
                padding: '14px',
                fontSize: '15px',
                fontWeight: '950',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 4px 18px rgba(244, 180, 0, 0.45)'
              }}
            >
              <span>Pay ₹499 via UPI QR</span>
              <ArrowRight size={16} strokeWidth={3} />
            </button>
          </div>
        </div>
      )}

      <QrPaymentModal
        isOpen={isProcessingPayment}
        onClose={() => setIsProcessingPayment(false)}
        amount={499}
        planType="₹499/mo Merchant Growth Pass"
        customerName={user?.name}
        customerEmail={user?.email}
        customerPhone={user?.phone}
        role="Business"
      />
    </div>
  );
}

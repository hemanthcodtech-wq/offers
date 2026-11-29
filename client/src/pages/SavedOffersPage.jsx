import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import OfferCard from '../components/OfferCard';
import { useApp } from '../context/AppContext';
import { QRCodeSVG } from 'qrcode.react';
import { triggerGoldConfetti } from '../utils/confetti';
import {
  Heart,
  ArrowRight,
  ArrowLeft,
  Search,
  Filter,
  CheckCircle2,
  Tag,
  ShieldCheck,
  Store,
  MapPin,
  QrCode,
  Copy,
  X,
  Trash2
} from 'lucide-react';

export default function SavedOffersPage() {
  const navigate = useNavigate();
  const { offers, savedOfferIds, toggleSaveOffer, showToast } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOfferForPass, setSelectedOfferForPass] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Dynamic filter of saved offers from Neon DB / live offers
  const savedList = offers.filter((o) => savedOfferIds.includes(o.id));

  // Search filter
  const filteredSaved = savedList.filter((offer) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      offer.title?.toLowerCase().includes(q) ||
      offer.category?.toLowerCase().includes(q) ||
      offer.description?.toLowerCase().includes(q)
    );
  });

  const handleOpenQuickPass = (offer, e) => {
    if (e) e.stopPropagation();
    setSelectedOfferForPass(offer);
  };

  const handleCopyPassCode = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(true);
    triggerGoldConfetti();
    showToast(`Code ${code} copied! Ready to redeem.`);
    setTimeout(() => setCopiedCode(false), 2200);
  };

  const currentCouponCode = selectedOfferForPass 
    ? `OFFERSNOW-${(selectedOfferForPass.discount || '50%').replace(/[^0-9]/g, '') || '50'}OFF` 
    : '';

  const qrPayload = selectedOfferForPass && typeof window !== 'undefined'
    ? `${window.location.origin}/offers/${selectedOfferForPass.id}?code=${currentCouponCode}`
    : `https://offersnow.in/offers`;

  return (
    <div style={{ paddingBottom: '90px' }}>
      <Header title="Saved Offers" showBack={true} showNotifications={false} />

      <div className="desktop-page-container">
        {/* Hero Header Banner */}
        <div style={{
          background: 'radial-gradient(ellipse at 15% 50%, rgba(255, 45, 85, 0.18) 0%, #151419 65%, #0e0d11 100%)',
          borderRadius: '22px',
          border: '1.5px solid rgba(255, 45, 85, 0.45)',
          padding: '20px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '20px',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.6), 0 0 25px rgba(255, 45, 85, 0.15)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Subtle Ambient Crimson Glow */}
          <div style={{
            position: 'absolute',
            left: '-10%',
            top: '-20%',
            width: '180px',
            height: '180px',
            background: 'radial-gradient(circle, rgba(255, 45, 85, 0.3) 0%, transparent 70%)',
            filter: 'blur(30px)',
            pointerEvents: 'none'
          }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', position: 'relative', zIndex: 1 }}>
            <div style={{
              width: '52px',
              height: '52px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #ff416c 0%, #ff4b2b 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              boxShadow: '0 6px 20px rgba(255, 65, 108, 0.45)',
              flexShrink: 0
            }}>
              <Heart size={26} fill="#ffffff" stroke="#ffffff" />
            </div>
            <div>
              <div style={{
                fontSize: '20px',
                fontWeight: '950',
                color: '#ffffff',
                letterSpacing: '0.3px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <span>{savedList.length} Bookmarked Deal{savedList.length === 1 ? '' : 's'}</span>
                <span style={{
                  fontSize: '11px',
                  fontWeight: '800',
                  color: '#ffd700',
                  backgroundColor: 'rgba(255, 215, 0, 0.12)',
                  border: '1px solid rgba(255, 215, 0, 0.3)',
                  padding: '2px 8px',
                  borderRadius: '12px'
                }}>
                  ● Ready in Pocket
                </span>
              </div>
              <div style={{ fontSize: '13px', color: '#c4b5b8', marginTop: '4px', lineHeight: '1.4' }}>
                Your saved discount passes ready for instant in-store checkout
              </div>
            </div>
          </div>

          <button
            onClick={() => navigate('/offers')}
            className="spring-btn"
            style={{
              background: 'linear-gradient(180deg, #ffde59 0%, #f4b400 100%)',
              border: 'none',
              color: '#08080a',
              padding: '11px 22px',
              borderRadius: '26px',
              fontSize: '13px',
              fontWeight: '900',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: '0 4px 18px rgba(244, 180, 0, 0.35)',
              position: 'relative',
              zIndex: 1,
              whiteSpace: 'nowrap'
            }}
          >
            <span>Explore More Deals</span>
            <ArrowRight size={15} />
          </button>
        </div>

        {/* Search Bar for Saved Deals */}
        {savedList.length > 0 && (
          <div style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            marginBottom: '22px'
          }}>
            <Search size={18} color="#ff416c" style={{ position: 'absolute', left: '16px', pointerEvents: 'none' }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search your bookmarked stores and deals..."
              style={{
                width: '100%',
                backgroundColor: '#111116',
                border: '1.5px solid rgba(255, 65, 108, 0.35)',
                borderRadius: '16px',
                padding: '12px 16px 12px 46px',
                fontSize: '13.5px',
                color: '#ffffff',
                outline: 'none',
                boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.5)'
              }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                style={{
                  position: 'absolute',
                  right: '14px',
                  background: 'none',
                  border: 'none',
                  color: '#888',
                  cursor: 'pointer'
                }}
              >
                <X size={16} />
              </button>
            )}
          </div>
        )}

        {/* Multi-Column Grid */}
        <div className="desktop-feed-grid">
          {filteredSaved.length > 0 ? (
            filteredSaved.map((offer, idx) => (
              <OfferCard 
                key={offer.id} 
                offer={offer} 
                index={idx}
                onQuickPass={handleOpenQuickPass}
              />
            ))
          ) : (
            <div style={{
              textAlign: 'center',
              padding: '60px 20px',
              color: '#888',
              gridColumn: '1 / -1',
              background: '#141418',
              borderRadius: '20px',
              border: '1px solid rgba(255,255,255,0.08)'
            }}>
              <Heart size={42} color="#ff2d55" style={{ margin: '0 auto 12px' }} />
              <h3 style={{ fontSize: '16px', fontWeight: '900', color: '#fff' }}>
                {searchQuery ? 'No Matching Saved Deals' : 'No Saved Offers Yet'}
              </h3>
              <p style={{ fontSize: '12px', color: '#888', marginTop: '4px' }}>
                {searchQuery 
                  ? `No bookmarked offers matched "${searchQuery}".` 
                  : 'Tap the heart icon on any deal card to save it here for later.'}
              </p>
              <button
                onClick={() => {
                  if (searchQuery) setSearchQuery('');
                  else navigate('/offers');
                }}
                className="gold-glow-button"
                style={{
                  marginTop: '16px',
                  padding: '9px 22px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  cursor: 'pointer'
                }}
              >
                {searchQuery ? 'Clear Search' : 'Explore Hot Deals'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Dynamic Instant QR Code Pass Modal */}
      {selectedOfferForPass && (
        <div
          onClick={() => setSelectedOfferForPass(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            backgroundColor: 'rgba(5, 5, 8, 0.88)',
            backdropFilter: 'blur(12px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            animation: 'fadeIn 0.25s ease'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: 'linear-gradient(180deg, #18181f 0%, #0e0e12 100%)',
              border: '1.5px solid rgba(255, 215, 0, 0.65)',
              borderRadius: '26px',
              padding: '24px 20px',
              width: '100%',
              maxWidth: '350px',
              textAlign: 'center',
              boxShadow: '0 0 45px rgba(255, 215, 0, 0.38), 0 20px 40px rgba(0,0,0,0.8)',
              position: 'relative'
            }}
          >
            <button
              onClick={() => setSelectedOfferForPass(null)}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: 'rgba(255, 255, 255, 0.08)',
                border: 'none',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#fff'
              }}
            >
              <X size={16} />
            </button>

            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(255, 215, 0, 0.12)', border: '1px solid rgba(255, 215, 0, 0.3)', padding: '4px 12px', borderRadius: '100px', marginBottom: '10px' }}>
              <ShieldCheck size={14} color="#ffd700" />
              <span style={{ fontSize: '11px', fontWeight: '800', color: '#ffd700', letterSpacing: '0.5px', textTransform: 'uppercase' }}>Verified Store Pass</span>
            </div>

            <h3 style={{ fontSize: '20px', fontWeight: '900', color: '#ffffff', lineHeight: '1.2', margin: '4px 0' }}>
              {selectedOfferForPass.title}
            </h3>
            <p style={{ fontSize: '13px', color: '#ffde59', fontWeight: '700', marginBottom: '16px' }}>
              🏷️ {selectedOfferForPass.discount} Instant In-Store Redemption
            </p>

            <div style={{
              margin: '0 auto 16px',
              width: '210px',
              height: '210px',
              backgroundColor: '#ffffff',
              borderRadius: '20px',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 30px rgba(0, 0, 0, 0.7), 0 0 20px rgba(255, 215, 0, 0.25)',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <div 
                className="laser-scanner" 
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  height: '3px',
                  background: 'linear-gradient(90deg, transparent, #ffd700, #ffde59, #ffd700, transparent)',
                  boxShadow: '0 0 12px 3px rgba(255, 215, 0, 0.9)',
                  zIndex: 10,
                  pointerEvents: 'none'
                }} 
              />
              <QRCodeSVG
                value={qrPayload}
                size={178}
                bgColor="#ffffff"
                fgColor="#0c0c0e"
                level="H"
                includeMargin={false}
              />
            </div>

            <p style={{ fontSize: '11px', color: '#9e9ea7', marginBottom: '10px' }}>
              Show this pass at billing or tap code to copy
            </p>

            <button
              onClick={() => handleCopyPassCode(currentCouponCode)}
              type="button"
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 14px',
                background: '#09090c',
                border: copiedCode ? '1.5px solid #22c55e' : '1px solid rgba(255, 215, 0, 0.4)',
                borderRadius: '12px',
                cursor: 'pointer',
                marginBottom: '16px',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Tag size={15} color="#ffd700" />
                <span style={{ fontSize: '14px', fontWeight: '900', letterSpacing: '1px', color: copiedCode ? '#22c55e' : '#ffd700', fontFamily: 'monospace' }}>
                  {currentCouponCode}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: copiedCode ? '#22c55e' : '#ffde59', fontWeight: '700' }}>
                {copiedCode ? <CheckCircle2 size={14} color="#22c55e" /> : <Copy size={14} color="#ffd700" />}
                <span>{copiedCode ? 'COPIED!' : 'TAP TO COPY'}</span>
              </div>
            </button>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: '#8e8e99', marginBottom: '16px', padding: '0 4px' }}>
              <span>📍 {selectedOfferForPass.location || 'Hyderabad'}</span>
              <span>⏳ Valid till {selectedOfferForPass.validTill || '31 Dec 2026'}</span>
            </div>

            <button
              onClick={() => setSelectedOfferForPass(null)}
              className="gold-glow-button"
              style={{
                width: '100%',
                borderRadius: '16px',
                padding: '13px',
                fontSize: '14px',
                fontWeight: '900',
                cursor: 'pointer'
              }}
            >
              Done / Close Pass
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import OfferCard from '../components/OfferCard';
import { useApp } from '../context/AppContext';
import { QRCodeSVG } from 'qrcode.react';
import { triggerGoldConfetti } from '../utils/confetti';
import {
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Search,
  Filter,
  CheckCircle2,
  Tag,
  ShieldCheck,
  Store,
  MapPin,
  QrCode,
  Copy,
  X
} from 'lucide-react';

export default function MyOffersPage() {
  const navigate = useNavigate();
  const { offers, user, showToast } = useApp();

  const [activeTab, setActiveTab] = useState('all'); // 'all', 'merchant', 'franchise', 'claimed'
  const [searchFilter, setSearchFilter] = useState('');
  const [selectedOfferForPass, setSelectedOfferForPass] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Dynamic filter: can view all offers or offers specifically posted by merchants / franchises
  const filteredOffers = offers.filter((offer) => {
    // Search match
    const matchesSearch = !searchFilter.trim() || 
      (offer.title?.toLowerCase().includes(searchFilter.toLowerCase())) ||
      (offer.category?.toLowerCase().includes(searchFilter.toLowerCase())) ||
      (offer.description?.toLowerCase().includes(searchFilter.toLowerCase()));

    if (!matchesSearch) return false;

    if (activeTab === 'merchant') {
      return offer.postedByRole === 'Business' || offer.posted_by_role === 'Business' || offer.source === 'merchant_upload';
    }
    if (activeTab === 'franchise') {
      return offer.postedByRole === 'Area Franchise' || offer.posted_by_role === 'Area Franchise';
    }
    return true;
  });

  const handleOpenQuickPass = (offer, e) => {
    if (e) e.stopPropagation();
    setSelectedOfferForPass(offer);
  };

  const handleCopyPassCode = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(true);
    triggerGoldConfetti();
    showToast(`Redemption code ${code} copied! 🎉`);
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
      <Header title="My Offers & Passes" showBack={true} showNotifications={false} />

      <div className="desktop-page-container">
        {/* Hero Header Banner */}
        <div style={{
          background: 'radial-gradient(ellipse at 15% 50%, rgba(255, 215, 0, 0.18) 0%, #171510 65%, #0e0d0c 100%)',
          borderRadius: '22px',
          border: '1.5px solid rgba(255, 215, 0, 0.45)',
          padding: '22px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '20px',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.6), 0 0 25px rgba(255, 215, 0, 0.15)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Subtle Ambient Gold Glow */}
          <div style={{
            position: 'absolute',
            left: '-10%',
            top: '-20%',
            width: '180px',
            height: '180px',
            background: 'radial-gradient(circle, rgba(255, 215, 0, 0.3) 0%, transparent 70%)',
            filter: 'blur(30px)',
            pointerEvents: 'none'
          }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', position: 'relative', zIndex: 1 }}>
            <div style={{
              width: '54px',
              height: '54px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #ffd700 0%, #f59e0b 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#08080a',
              boxShadow: '0 6px 20px rgba(245, 158, 11, 0.45)',
              flexShrink: 0
            }}>
              <ShoppingBag size={28} strokeWidth={2.4} />
            </div>
            <div>
              <div style={{
                fontSize: '22px',
                fontWeight: '950',
                color: '#ffffff',
                letterSpacing: '0.3px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <span>{filteredOffers.length} Live In-Store Passes</span>
                <span style={{
                  fontSize: '11px',
                  fontWeight: '800',
                  color: '#22c55e',
                  backgroundColor: 'rgba(34, 197, 94, 0.14)',
                  border: '1px solid rgba(34, 197, 94, 0.35)',
                  padding: '2px 8px',
                  borderRadius: '12px'
                }}>
                  ● Ready to Redeem
                </span>
              </div>
              <div style={{ fontSize: '13px', color: '#c4c4cc', marginTop: '4px', lineHeight: '1.4' }}>
                Instant verification passes for stores across Hyderabad & Telangana
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              onClick={() => navigate('/map')}
              className="spring-btn"
              style={{
                background: 'linear-gradient(180deg, #ffde59 0%, #f4b400 100%)',
                border: 'none',
                color: '#08080a',
                padding: '11px 20px',
                borderRadius: '26px',
                fontSize: '13px',
                fontWeight: '900',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 4px 18px rgba(244, 180, 0, 0.35)',
                whiteSpace: 'nowrap'
              }}
            >
              <span>Map View</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>

        {/* Dynamic Interactive Filter Tabs & Search Bar */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          marginBottom: '22px'
        }}>
          {/* Search Input Bar */}
          <div style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center'
          }}>
            <Search size={18} color="#ffd700" style={{ position: 'absolute', left: '16px', pointerEvents: 'none' }} />
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Search your passes by shop name, category, or discount..."
              style={{
                width: '100%',
                backgroundColor: '#111116',
                border: '1.5px solid rgba(255, 215, 0, 0.35)',
                borderRadius: '16px',
                padding: '12px 16px 12px 46px',
                fontSize: '13.5px',
                color: '#ffffff',
                outline: 'none',
                boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.5)'
              }}
            />
            {searchFilter && (
              <button
                onClick={() => setSearchFilter('')}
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

          {/* Quick Filter Pill Buttons */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            overflowX: 'auto',
            paddingBottom: '4px',
            scrollbarWidth: 'none'
          }}>
            {[
              { id: 'all', label: `All Deals (${offers.length})` },
              { id: 'merchant', label: 'Merchant Direct Deals' },
              { id: 'franchise', label: 'Franchise Partner Stores' }
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    backgroundColor: active ? '#ffd700' : '#14141a',
                    color: active ? '#0c0c0e' : '#a0a0ab',
                    border: active ? '1.5px solid #ffd700' : '1px solid rgba(255, 255, 255, 0.1)',
                    padding: '8px 16px',
                    borderRadius: '20px',
                    fontSize: '12px',
                    fontWeight: active ? '900' : '700',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.2s ease',
                    boxShadow: active ? '0 0 16px rgba(255, 215, 0, 0.35)' : 'none'
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Multi-Column Grid */}
        <div className="desktop-feed-grid">
          {filteredOffers.length > 0 ? (
            filteredOffers.map((offer, idx) => (
              <OfferCard 
                key={offer.id || idx} 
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
              <ShoppingBag size={46} color="#ffd700" style={{ margin: '0 auto 14px' }} />
              <h3 style={{ fontSize: '18px', fontWeight: '900', color: '#fff' }}>
                No Matching Offers Found
              </h3>
              <p style={{ fontSize: '13px', color: '#888', marginTop: '6px' }}>
                {searchFilter ? `No active deals found for "${searchFilter}". Try another keyword.` : 'No offers currently under this filter.'}
              </p>
              <button
                onClick={() => { setSearchFilter(''); setActiveTab('all'); }}
                className="gold-glow-button"
                style={{
                  marginTop: '18px',
                  padding: '10px 24px',
                  borderRadius: '22px',
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                Reset All Filters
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

            {/* Dynamic QR Code Canvas with Scanning Beam */}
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

            {/* Voucher Code Tap-to-Copy */}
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

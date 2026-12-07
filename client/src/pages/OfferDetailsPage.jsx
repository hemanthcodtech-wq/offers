import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';
import { triggerGoldConfetti } from '../utils/confetti';
import { calculateDistanceKm, formatDistance } from '../utils/mapbox';
import { QRCodeSVG } from 'qrcode.react';
import {
  Phone,
  Navigation,
  Share2,
  Calendar,
  MapPin,
  CheckCircle2,
  ShieldCheck,
  Heart,
  QrCode,
  Copy,
  Clock,
  Sparkles,
  Store,
  Star,
  ExternalLink,
  Info,
  ArrowLeft,
  X,
  Zap,
  Tag
} from 'lucide-react';

export default function OfferDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { offers, savedOfferIds, toggleSaveOffer, showToast, trackEngagement, userCoords, selectedCity } = useApp();

  const offer = offers.find(o => o.id === id) || offers[0];
  const cityCenters = {
    Hyderabad: { lat: 17.4375, lng: 78.4482 },
    Bengaluru: { lat: 12.9716, lng: 77.5946 },
    Mumbai: { lat: 19.0760, lng: 72.8777 },
    'Delhi NCR': { lat: 28.6139, lng: 77.2090 },
    Chennai: { lat: 13.0827, lng: 80.2707 }
  };
  const effectiveCoords = userCoords || cityCenters[selectedCity] || { lat: 17.4375, lng: 78.4482 };
  const computedDistance =
    offer?.lat && offer?.lng
      ? formatDistance(
          calculateDistanceKm(effectiveCoords.lat, effectiveCoords.lng, Number(offer.lat), Number(offer.lng)),
          offer.distance
        )
      : offer?.distance;
  const isSaved = savedOfferIds.includes(offer?.id);
  const [couponCopied, setCouponCopied] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Track customer view on page open
  React.useEffect(() => {
    if (offer?.id) {
      trackEngagement(offer.id, 'view');
    }
  }, [offer?.id]);

  const rawDiscount = (offer?.discount || '50%').replace(/[^0-9]/g, '') || '50';
  const couponCode = `OFFERSNOW-${rawDiscount}OFF`;
  const [copiedModalCode, setCopiedModalCode] = useState(false);

  // Dynamic QR Code payload encodes a real verification URL or payload
  const qrVerificationPayload = typeof window !== 'undefined' 
    ? `${window.location.origin}/offers/${offer?.id || id}?redeemCode=${couponCode}`
    : `https://offersnow.in/offers/${offer?.id || id}?code=${couponCode}`;

  const handleCopyCoupon = () => {
    navigator.clipboard?.writeText(couponCode);
    setCouponCopied(true);
    if (offer?.id) trackEngagement(offer.id, 'qr_claim');
    triggerGoldConfetti();
    showToast(`Code ${couponCode} copied! Ready to redeem.`);
    setTimeout(() => setCouponCopied(false), 2500);
  };

  const handleCopyModalCode = (e) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(couponCode);
    setCopiedModalCode(true);
    if (offer?.id) trackEngagement(offer.id, 'qr_claim');
    triggerGoldConfetti();
    showToast(`Coupon ${couponCode} copied to clipboard! 🎟️`);
    setTimeout(() => setCopiedModalCode(false), 2000);
  };

  return (
    <div style={{ paddingBottom: '90px' }}>
      {/* Mobile Back Header */}
      <Header title="Offer Details" showBack={true} showShare={true} showNotifications={false} />

      {/* Main Responsive Grid Layout (Split screen on Desktop, Stacked on Mobile) */}
      <div className="desktop-details-layout">
        
        {/* ================= LEFT COLUMN: VISUAL SHOWCASE & PASS ================= */}
        <div>
          {/* Main Showcase Banner Image */}
          <div style={{
            position: 'relative',
            width: '100%',
            height: '320px',
            borderRadius: '24px',
            overflow: 'hidden',
            border: '1.5px solid rgba(255, 215, 0, 0.3)',
            boxShadow: '0 12px 35px rgba(0,0,0,0.85)',
            marginBottom: '18px'
          }}>
            <img
              src={(offer.gallery && offer.gallery[activeImageIndex]) || offer.bannerImage}
              alt={offer.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <div style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(12,12,14,0.92) 100%)'
            }} />

            {/* Special Offer Tag */}
            <div style={{
              position: 'absolute',
              top: '16px',
              left: '16px',
              background: 'linear-gradient(135deg, #ff2a54 0%, #ff1744 100%)',
              color: '#ffffff',
              fontWeight: '900',
              fontSize: '12px',
              padding: '6px 14px',
              borderRadius: '20px',
              boxShadow: '0 4px 14px rgba(255, 23, 68, 0.7)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              🔥 {offer.tag}
            </div>

            {/* Circular Discount Tag */}
            <div style={{
              position: 'absolute',
              top: '16px',
              right: '16px',
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: '#ffd700',
              color: '#000000',
              fontWeight: '950',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 20px rgba(255, 215, 0, 0.9)',
              border: '3px solid #ffffff',
              lineHeight: '1.05'
            }}>
              <span style={{ fontSize: '17px' }}>{offer.discount}</span>
              <span style={{ fontSize: '9px', fontWeight: '900' }}>OFF</span>
            </div>

            {/* Store title overlay */}
            <div style={{ position: 'absolute', bottom: '16px', left: '18px', right: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <span style={{ fontSize: '11px', color: '#ffd700', fontWeight: '800', letterSpacing: '0.4px', textTransform: 'uppercase' }}>
                  {offer.category} • {offer.location.split(',')[0]}
                </span>
                {offer.postedByRole && (
                  <span style={{
                    backgroundColor: 'rgba(0, 0, 0, 0.75)',
                    border: '1px solid #22c55e',
                    color: '#22c55e',
                    fontSize: '9.5px',
                    fontWeight: '900',
                    padding: '2px 8px',
                    borderRadius: '12px'
                  }}>
                    ✓ Verified {offer.postedByRole}
                  </span>
                )}
              </div>
              <h2 style={{ fontSize: '24px', fontWeight: '950', color: '#fff', marginTop: '2px' }}>
                {offer.title}
              </h2>
            </div>
          </div>

          {/* Multi-Photo Carousel / Gallery Thumbnails */}
          {offer.gallery && offer.gallery.length > 1 && (
            <div style={{
              background: 'linear-gradient(145deg, #16161b 0%, #101014 100%)',
              border: '1.5px solid rgba(255, 215, 0, 0.28)',
              borderRadius: '20px',
              padding: '14px 16px',
              marginBottom: '18px',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <div style={{ fontSize: '12.5px', fontWeight: '900', color: '#ffd700', letterSpacing: '0.3px' }}>
                  📸 Store & Offer Showcase
                </div>
                <span style={{
                  fontSize: '10.5px',
                  fontWeight: '800',
                  color: '#ffd700',
                  background: 'rgba(255, 215, 0, 0.12)',
                  border: '1px solid rgba(255, 215, 0, 0.3)',
                  padding: '3px 9px',
                  borderRadius: '10px'
                }}>
                  {activeImageIndex + 1} / {offer.gallery.length} Photos
                </span>
              </div>

              <div style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '4px' }}>
                {offer.gallery.map((img, idx) => {
                  const isActive = idx === activeImageIndex;
                  return (
                    <div
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      style={{
                        position: 'relative',
                        width: '96px',
                        height: '68px',
                        borderRadius: '14px',
                        overflow: 'hidden',
                        cursor: 'pointer',
                        flexShrink: 0,
                        border: isActive ? '2px solid #ffd700' : '1.5px solid rgba(255, 255, 255, 0.12)',
                        boxShadow: isActive ? '0 0 14px rgba(255, 215, 0, 0.45)' : '0 4px 10px rgba(0,0,0,0.45)',
                        opacity: isActive ? 1 : 0.65,
                        transform: isActive ? 'scale(1.02)' : 'scale(1)',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <img
                        src={img}
                        alt={`Showcase ${idx + 1}`}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          display: 'block'
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* In-Store Coupon Pass Card */}
          <div style={{
            background: 'linear-gradient(135deg, #221c08 0%, #15151a 100%)',
            borderRadius: '20px',
            border: '2px dashed #ffd700',
            padding: '20px',
            boxShadow: '0 8px 25px rgba(255, 215, 0, 0.22)',
            position: 'relative'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <div style={{ fontSize: '11px', color: '#ffd700', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                OFFICIAL IN-STORE COUPON CODE
              </div>
              <button
                onClick={() => {
                  setShowQrModal(true);
                  triggerGoldConfetti();
                }}
                className="spring-btn"
                style={{
                  background: 'rgba(255,215,0,0.18)',
                  border: '1.5px solid #ffd700',
                  borderRadius: '10px',
                  padding: '5px 10px',
                  color: '#ffd700',
                  fontSize: '11.5px',
                  fontWeight: '800',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px'
                }}
              >
                <QrCode size={14} />
                <span>Show QR Pass</span>
              </button>
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: '#0a0a0d',
              borderRadius: '14px',
              padding: '12px 16px',
              border: '1px solid rgba(255,255,255,0.08)'
            }}>
              <span style={{ fontSize: '17px', fontWeight: '950', letterSpacing: '1px', color: '#ffffff' }}>
                {couponCode}
              </span>
              <button
                onClick={handleCopyCoupon}
                className="spring-btn"
                style={{
                  background: couponCopied ? '#22c55e' : 'linear-gradient(180deg, #ffde59 0%, #f4b400 100%)',
                  color: '#000000',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '8px 16px',
                  fontSize: '12px',
                  fontWeight: '900',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px'
                }}
              >
                <Copy size={13} />
                <span>{couponCopied ? 'Copied!' : 'Copy Code'}</span>
              </button>
            </div>
            <p style={{ fontSize: '11.5px', color: '#888', marginTop: '8px' }}>
              Present this pass or coupon code to cashier at checkout to claim the discount.
            </p>
          </div>
        </div>

        {/* ================= RIGHT COLUMN: DETAILS, STORE & ACTIONS ================= */}
        <div>
          {/* Rating, Reviews & Merchant verification */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '16px'
          }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(34, 197, 94, 0.15)',
              border: '1px solid #22c55e',
              color: '#22c55e',
              borderRadius: '14px',
              padding: '4px 10px',
              fontWeight: '800',
              fontSize: '12px'
            }}>
              <ShieldCheck size={15} />
              <span>Verified Storefront Partner</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#ffd700' }}>
              <Star size={15} fill="#ffd700" />
              <span style={{ fontWeight: '900', color: '#fff', fontSize: '14px' }}>{offer.rating}</span>
              <span style={{ color: '#888', fontSize: '12px' }}>({offer.reviews} Reviews)</span>
            </div>
          </div>

          {/* Key Info Strip (Location & Validity) */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '12px',
            padding: '16px',
            background: '#151518',
            borderRadius: '18px',
            border: '1.5px solid rgba(255, 215, 0, 0.22)',
            marginBottom: '20px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: 'rgba(255, 215, 0, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <MapPin size={18} color="#ffd700" />
              </div>
              <div>
                <div style={{ fontSize: '10.5px', color: '#888', fontWeight: '800' }}>PROXIMITY</div>
                <div style={{ fontWeight: '800', color: '#fff', fontSize: '13.5px' }}>
                  {computedDistance} ({(offer.location || '').split(',')[0]})
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: 'rgba(34, 197, 94, 0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Clock size={18} color="#22c55e" />
              </div>
              <div>
                <div style={{ fontSize: '10.5px', color: '#888', fontWeight: '800' }}>VALID UNTIL</div>
                <div style={{ fontWeight: '800', color: '#22c55e', fontSize: '13.5px' }}>
                  {offer.validTill}
                </div>
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div style={{ display: 'flex', gap: '12px', marginBottom: '22px' }}>
            <button
              onClick={() => {
                if (offer?.id) trackEngagement(offer.id, 'call');
                window.location.href = `tel:${offer.phone}`;
              }}
              className="spring-btn"
              style={{
                flex: 2,
                background: 'linear-gradient(180deg, #ffde59 0%, #f4b400 100%)',
                color: '#000000',
                fontWeight: '950',
                fontSize: '15px',
                border: 'none',
                borderRadius: '28px',
                padding: '14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer',
                boxShadow: '0 6px 20px rgba(244, 180, 0, 0.5)'
              }}
            >
              <Phone size={18} fill="#000" />
              <span>Call Store ({offer.phone})</span>
            </button>

            <button
              onClick={() => {
                if (offer?.id) trackEngagement(offer.id, 'map');
                navigate('/map');
              }}
              className="spring-btn"
              style={{
                flex: 1,
                background: '#1b1b22',
                border: '1.5px solid rgba(255, 215, 0, 0.35)',
                borderRadius: '28px',
                padding: '14px',
                color: '#ffffff',
                fontSize: '13px',
                fontWeight: '800',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                cursor: 'pointer'
              }}
            >
              <Navigation size={16} color="#ffd700" />
              <span>Map Route</span>
            </button>
          </div>

          {/* About Offer Section */}
          <div style={{
            background: '#141418',
            padding: '18px',
            borderRadius: '18px',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            marginBottom: '16px'
          }}>
            <h3 style={{ fontSize: '15px', fontWeight: '900', color: '#fff', marginBottom: '8px' }}>
              📝 About This In-Store Deal
            </h3>
            <p style={{ fontSize: '13px', color: '#a0a0ab', lineHeight: '1.6' }}>
              {offer.longDescription}
            </p>
          </div>

          {/* Terms & Conditions */}
          <div style={{
            background: '#131316',
            borderRadius: '18px',
            padding: '18px',
            border: '1px solid rgba(255, 255, 255, 0.06)'
          }}>
            <div style={{ fontSize: '13px', fontWeight: '900', color: '#ffd700', marginBottom: '10px' }}>
              Terms & Conditions:
            </div>
            {offer.terms.map((term, index) => (
              <div key={index} style={{ display: 'flex', gap: '8px', fontSize: '12px', color: '#9e9ea7', marginBottom: '6px', lineHeight: '1.4' }}>
                <span style={{ color: '#ffd700', fontWeight: '900' }}>•</span>
                <span>{term}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Enhanced Dynamic In-Store QR Code Pass Modal */}
      {showQrModal && (
        <div
          onClick={() => setShowQrModal(false)}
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
            {/* Top Close Icon */}
            <button
              onClick={() => setShowQrModal(false)}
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

            {/* Merchant Badge & Header */}
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(255, 215, 0, 0.12)', border: '1px solid rgba(255, 215, 0, 0.3)', padding: '4px 12px', borderRadius: '100px', marginBottom: '10px' }}>
              <ShieldCheck size={14} color="#ffd700" />
              <span style={{ fontSize: '11px', fontWeight: '800', color: '#ffd700', letterSpacing: '0.5px', textTransform: 'uppercase' }}>Verified Merchant Pass</span>
            </div>

            <h3 style={{ fontSize: '20px', fontWeight: '900', color: '#ffffff', lineHeight: '1.2', margin: '4px 0' }}>
              {offer.title}
            </h3>
            <p style={{ fontSize: '13px', color: '#ffde59', fontWeight: '700', marginBottom: '16px' }}>
              🏷️ {offer.discount} Instant In-Store Redemption
            </p>

            {/* Dynamic QR Code Canvas with Scanning Beam Effect */}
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
              {/* Laser scanner animation beam */}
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
                value={qrVerificationPayload}
                size={178}
                bgColor="#ffffff"
                fgColor="#0c0c0e"
                level="H"
                includeMargin={false}
              />
            </div>

            <p style={{ fontSize: '11px', color: '#9e9ea7', marginBottom: '10px' }}>
              Scan at bill counter or tap code below to copy
            </p>

            {/* Tap to Copy Voucher Code Box */}
            <button
              onClick={handleCopyModalCode}
              type="button"
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '10px 14px',
                background: '#09090c',
                border: copiedModalCode ? '1.5px solid #22c55e' : '1px solid rgba(255, 215, 0, 0.4)',
                borderRadius: '12px',
                cursor: 'pointer',
                marginBottom: '16px',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Tag size={15} color="#ffd700" />
                <span style={{ fontSize: '14px', fontWeight: '900', letterSpacing: '1px', color: copiedModalCode ? '#22c55e' : '#ffd700', fontFamily: 'monospace' }}>
                  {couponCode}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: copiedModalCode ? '#22c55e' : '#ffde59', fontWeight: '700' }}>
                {copiedModalCode ? <CheckCircle2 size={14} color="#22c55e" /> : <Copy size={14} color="#ffd700" />}
                <span>{copiedModalCode ? 'COPIED!' : 'TAP TO COPY'}</span>
              </div>
            </button>

            {/* Valid Till & Store info pills */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: '#8e8e99', marginBottom: '16px', padding: '0 4px' }}>
              <span>📍 {offer.location || 'Hyderabad'}</span>
              <span>⏳ Valid till {offer.validTill || '31 Dec 2026'}</span>
            </div>

            {/* Done / Close Button */}
            <button
              onClick={() => setShowQrModal(false)}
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

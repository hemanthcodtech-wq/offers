import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Phone, Navigation, Heart, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function OfferCard({ offer, isCompact = false, index = 0 }) {
  const navigate = useNavigate();
  const { savedOfferIds, toggleSaveOffer, trackEngagement } = useApp();
  const isSaved = savedOfferIds.includes(offer.id);

  return (
    <div
      className="spring-card cascade-item metallic-card"
      style={{
        background: '#16161a',
        borderRadius: '18px',
        border: '1.5px solid rgba(255, 215, 0, 0.25)',
        overflow: 'hidden',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.6)',
        marginBottom: '16px',
        position: 'relative',
        animationDelay: `${Math.min(index * 60, 360)}ms`
      }}
    >
      {/* Top Banner with Badges */}
      <div
        onClick={() => navigate(`/offers/${offer.id}`)}
        style={{ position: 'relative', width: '100%', height: isCompact ? '135px' : '170px', overflow: 'hidden', cursor: 'pointer' }}
      >
        <img
          src={offer.bannerImage}
          alt={offer.title}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.35s ease'
          }}
          className="card-image-zoom"
        />
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(12,12,15,0.85) 100%)'
        }} />

        {/* Offer Tag Badge (Red Special Offer style from Screenshot) */}
        <div style={{
          position: 'absolute',
          top: '12px',
          left: '12px',
          background: 'linear-gradient(135deg, #ff2d55 0%, #e11d48 100%)',
          color: '#ffffff',
          fontWeight: '900',
          fontSize: '11px',
          letterSpacing: '0.3px',
          padding: '4px 11px',
          borderRadius: '20px',
          boxShadow: '0 4px 12px rgba(225, 29, 72, 0.55)',
          display: 'flex',
          alignItems: 'center',
          gap: '5px'
        }}>
          <span>🔥</span>
          <span>{offer.tag || 'Hot Deal'}</span>
        </div>

        {/* Verified Merchant / Franchise Role Pill */}
        {offer.postedByRole && (
          <div style={{
            position: 'absolute',
            bottom: '12px',
            left: '12px',
            backgroundColor: 'rgba(10, 10, 14, 0.85)',
            border: '1px solid rgba(34, 197, 94, 0.6)',
            backdropFilter: 'blur(8px)',
            color: '#22c55e',
            fontSize: '9.5px',
            fontWeight: '900',
            padding: '3px 8px',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}>
            <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: '#22c55e' }} />
            <span>Verified {offer.postedByRole}</span>
          </div>
        )}

        {/* Circular Discount Tag (Yellow Sticker with Neon Ring) */}
        <div style={{
          position: 'absolute',
          top: '12px',
          right: '12px',
          width: '54px',
          height: '54px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #ffd700 0%, #f59e0b 100%)',
          color: '#000000',
          fontWeight: '950',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 16px rgba(255, 215, 0, 0.65)',
          border: '2px solid #ffffff',
          lineHeight: '1.05'
        }}>
          <span style={{ fontSize: '13px', fontWeight: '950' }}>{offer.discount}</span>
          <span style={{ fontSize: '9px', fontWeight: '900', textTransform: 'uppercase' }}>OFF</span>
        </div>

        {/* Heart Save button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleSaveOffer(offer.id);
          }}
          style={{
            position: 'absolute',
            bottom: '10px',
            right: '12px',
            background: 'rgba(0,0,0,0.65)',
            backdropFilter: 'blur(6px)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            borderRadius: '50%',
            width: '34px',
            height: '34px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: isSaved ? '#ff2d55' : '#ffffff',
            transition: 'transform 0.15s ease'
          }}
        >
          <Heart size={16} fill={isSaved ? '#ff2d55' : 'none'} color={isSaved ? '#ff2d55' : '#ffffff'} />
        </button>
      </div>

      {/* Card Content Details */}
      <div style={{ padding: '14px 16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3
              onClick={() => navigate(`/offers/${offer.id}`)}
              style={{
                fontSize: '17px',
                fontWeight: '900',
                color: '#ffffff',
                letterSpacing: '0.2px',
                marginBottom: '4px',
                cursor: 'pointer',
                lineHeight: '1.25'
              }}
            >
              {offer.title}
            </h3>
            <p style={{
              fontSize: '13px',
              color: '#d1d1d6',
              fontWeight: '500',
              marginBottom: '10px',
              lineHeight: '1.35',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden'
            }}>
              {offer.description}
            </p>
          </div>
        </div>

        {/* Distance & Action Row */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px',
          marginTop: '4px',
          paddingTop: '10px',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#a0a0a0', fontSize: '12px' }}>
            <span style={{ color: '#ffd700' }}>📍</span>
            <span style={{ fontWeight: '700', color: '#f0f0f0' }}>{offer.distance || '0.5 km'}</span>
            <span>•</span>
            <span style={{ color: '#aaa', fontWeight: '600' }}>{offer.category}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              className="spring-btn"
              onClick={() => {
                if (offer.id) trackEngagement(offer.id, 'call');
                if (offer.phone) window.location.href = `tel:${offer.phone}`;
              }}
              style={{
                background: 'linear-gradient(180deg, #ffde59 0%, #f4b400 100%)',
                color: '#000000',
                border: 'none',
                borderRadius: '24px',
                padding: '7px 14px',
                fontSize: '12px',
                fontWeight: '900',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                cursor: 'pointer',
                boxShadow: '0 3px 12px rgba(244, 180, 0, 0.4)'
              }}
            >
              <Phone size={13} fill="#000000" />
              <span>Call Now</span>
            </button>

            <button
              className="spring-btn"
              onClick={() => navigate(`/offers/${offer.id}`)}
              style={{
                background: 'rgba(255, 215, 0, 0.1)',
                color: '#ffd700',
                border: '1px solid rgba(255, 215, 0, 0.4)',
                borderRadius: '24px',
                padding: '7px 13px',
                fontSize: '12px',
                fontWeight: '800',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                cursor: 'pointer'
              }}
            >
              <span>Details</span>
              <ArrowRight size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

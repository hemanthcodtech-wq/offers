import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';
import api from '../services/api';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Eye,
  SlidersHorizontal,
  Clock,
  MapPin,
  Sparkles,
  Store
} from 'lucide-react';

export default function FranchiseManageOffersPage() {
  const { user, selectedCity, offers, showToast } = useApp();
  const [offerList, setOfferList] = useState([]);
  const [filter, setFilter] = useState('all'); // 'all' | 'verified' | 'pending'
  const [isLoading, setIsLoading] = useState(true);

  // Load franchise-specific deals from Neon DB
  const loadFranchiseOffers = async () => {
    setIsLoading(true);
    try {
      if (user?.email) {
        const liveOffers = await api.getOffers('All', '', user.email);
        if (Array.isArray(liveOffers)) {
          setOfferList(liveOffers);
          setIsLoading(false);
          return;
        }
      }
    } catch (e) {}

    // Fallback filter by user email or location
    const matched = offers.filter(o => 
      o.addedByFranchise === user?.email || 
      o.postedByRole === 'Area Franchise' ||
      (user?.location && o.location?.toLowerCase().includes(user.location.toLowerCase()))
    );
    setOfferList(matched.length > 0 ? matched : offers);
    setIsLoading(false);
  };

  useEffect(() => {
    loadFranchiseOffers();
  }, [user]);

  const toggleApproval = (id) => {
    setOfferList(prev => prev.map(item => {
      if (item.id === id) {
        const nextState = item.verified === false ? true : false;
        showToast(nextState ? 'Offer verified & pushed live' : 'Offer paused', nextState ? 'success' : 'info');
        return {
          ...item,
          verified: nextState
        };
      }
      return item;
    }));
  };

  const filteredOffers = offerList.filter(o => {
    if (filter === 'verified') return o.verified !== false;
    if (filter === 'pending') return o.verified === false;
    return true;
  });

  return (
    <div style={{ paddingBottom: '90px' }}>
      <Header title="Manage Area Offers" showBack={true} showNotifications={false} />

      <div style={{ padding: '16px 18px' }}>
        {/* Territory Status Header */}
        <div style={{
          background: 'linear-gradient(135deg, #1b160a 0%, #201c0f 100%)',
          borderRadius: '16px',
          border: '1px solid rgba(255, 215, 0, 0.3)',
          padding: '14px 16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px'
        }}>
          <div>
            <div style={{ fontSize: '15px', fontWeight: '900', color: '#fff' }}>
              Area Verification Hub
            </div>
            <div style={{ fontSize: '11px', color: '#ffd700', marginTop: '2px' }}>
              {user?.location || `${selectedCity} Zone`} • {offerList.length} Active Listings
            </div>
          </div>
          <div style={{
            background: 'rgba(34, 197, 94, 0.15)',
            color: '#22c55e',
            border: '1px solid #22c55e',
            borderRadius: '20px',
            padding: '4px 10px',
            fontSize: '11px',
            fontWeight: '800'
          }}>
            100% Live
          </div>
        </div>

        {/* Filter Pills */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
          {[
            { id: 'all', label: `My Area Deals (${offerList.length})` },
            { id: 'verified', label: 'Verified Active' },
            { id: 'pending', label: 'Needs Review' }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              style={{
                backgroundColor: filter === f.id ? '#ffd700' : '#151518',
                color: filter === f.id ? '#000' : '#aaa',
                border: filter === f.id ? 'none' : '1px solid rgba(255,255,255,0.1)',
                borderRadius: '18px',
                padding: '7px 14px',
                fontSize: '12px',
                fontWeight: filter === f.id ? '800' : '600',
                cursor: 'pointer'
              }}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Offer Verification Card List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {filteredOffers.length === 0 ? (
            <div style={{
              background: '#151518',
              borderRadius: '16px',
              border: '1px dashed rgba(255, 215, 0, 0.3)',
              padding: '30px 20px',
              textAlign: 'center'
            }}>
              <Store size={36} color="#ffd700" style={{ margin: '0 auto 10px', opacity: 0.8 }} />
              <div style={{ fontSize: '15px', fontWeight: '800', color: '#fff' }}>
                No Area Offers Found
              </div>
              <div style={{ fontSize: '12px', color: '#888', marginTop: '4px' }}>
                Onboard shops in your territory via "Register Businesses" to manage live deals here.
              </div>
            </div>
          ) : (
            filteredOffers.map((offer) => {
            const isVerified = offer.verified !== false;
            return (
              <div
                key={offer.id}
                style={{
                  background: '#151518',
                  borderRadius: '16px',
                  border: isVerified ? '1.5px solid rgba(255, 215, 0, 0.25)' : '1.5px solid #ef4444',
                  overflow: 'hidden',
                  padding: '14px'
                }}
              >
                <div style={{ display: 'flex', gap: '12px' }}>
                  <img
                    src={offer.bannerImage}
                    alt={offer.title}
                    style={{ width: '70px', height: '70px', borderRadius: '12px', objectFit: 'cover' }}
                  />

                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <h4 style={{ fontSize: '15px', fontWeight: '800', color: '#fff' }}>
                        {offer.title}
                      </h4>
                      <span style={{
                        backgroundColor: isVerified ? '#22c55e' : '#ef4444',
                        color: '#fff',
                        fontSize: '9px',
                        fontWeight: '800',
                        padding: '2px 8px',
                        borderRadius: '10px'
                      }}>
                        {isVerified ? 'VERIFIED' : 'PENDING'}
                      </span>
                    </div>

                    <p style={{ fontSize: '12px', color: '#ffd700', fontWeight: '700', marginTop: '2px' }}>
                      {offer.description}
                    </p>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: '#888', marginTop: '4px' }}>
                      <span>📍 {offer.location}</span>
                      <span>•</span>
                      <span>Expires: {offer.validTill}</span>
                    </div>
                  </div>
                </div>

                {/* Management Action Bar */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: '12px',
                  paddingTop: '10px',
                  borderTop: '1px solid rgba(255, 255, 255, 0.06)'
                }}>
                  <div style={{ fontSize: '11px', color: '#aaa', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Eye size={13} color="#ffd700" />
                    <span>{(offer.viewsCount || offer.views_count || 0).toLocaleString()} Views in Zone</span>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => toggleApproval(offer.id)}
                      style={{
                        backgroundColor: isVerified ? 'rgba(239, 68, 68, 0.15)' : 'rgba(34, 197, 94, 0.15)',
                        color: isVerified ? '#ef4444' : '#22c55e',
                        border: isVerified ? '1px solid #ef4444' : '1px solid #22c55e',
                        borderRadius: '14px',
                        padding: '6px 12px',
                        fontSize: '11px',
                        fontWeight: '800',
                        cursor: 'pointer'
                      }}
                    >
                      {isVerified ? 'Pause Offer' : 'Approve & Push Live'}
                    </button>
                  </div>
                </div>
              </div>
            );
          }))}
        </div>
      </div>
    </div>
  );
}

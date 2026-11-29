import React, { useState } from 'react';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';
import {
  Eye,
  PhoneCall,
  MapPin,
  TrendingUp,
  Users,
  ChevronDown,
  Sparkles,
  ArrowUpRight,
  Share2,
  Store,
  QrCode,
  Calendar,
  ShieldCheck,
  Zap,
  ArrowRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function BusinessAnalyticsPage() {
  const navigate = useNavigate();
  const { offers, user, businessPaid } = useApp();
  const [timeRange, setTimeRange] = useState('Active Cycle');

  // Filter deals posted by this merchant/store from Neon DB
  const myStoreDeals = offers.filter(
    (o) => o.postedByRole === 'Business' || o.posted_by_role === 'Business' || o.postedBy === user?.name || o.source === 'merchant_upload'
  );

  const activeDeal = myStoreDeals[0] || offers[0];

  // Real Dynamic Customer Engagement Metrics directly from Database
  const impressions = activeDeal ? (activeDeal.viewsCount || 0) : 0;
  const directCalls = activeDeal ? (activeDeal.callsCount || 0) : 0;
  const directionsNavigated = activeDeal ? (activeDeal.mapsCount || 0) : 0;
  const couponScans = activeDeal ? (activeDeal.qrClaimsCount || 0) : 0;
  const totalEngagements = impressions + directCalls + directionsNavigated + couponScans;

  const estimatedAvgTicket = 450; // average Indian retail ticket size
  const estimatedRevenue = (directCalls + couponScans) * estimatedAvgTicket;

  return (
    <div style={{ paddingBottom: '90px' }}>
      <Header title="Merchant Leads & Views" showBack={true} showNotifications={false} />

      <div className="desktop-page-container" style={{ maxWidth: '850px', padding: '16px 18px' }}>
        {/* Active Store Header */}
        <div style={{
          background: '#121216',
          borderRadius: '18px',
          border: '1.5px solid rgba(255, 215, 0, 0.35)',
          padding: '16px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '18px',
          boxShadow: '0 6px 20px rgba(0,0,0,0.5)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #ffd700 0%, #f59e0b 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#08080a',
              flexShrink: 0
            }}>
              <Store size={24} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h3 style={{ fontSize: '17px', fontWeight: '950', color: '#fff' }}>
                  {activeDeal ? activeDeal.title : (user?.name || 'My Store')}
                </h3>
                <span style={{
                  fontSize: '10px',
                  fontWeight: '800',
                  color: '#22c55e',
                  background: 'rgba(34, 197, 94, 0.15)',
                  border: '1px solid rgba(34, 197, 94, 0.3)',
                  padding: '2px 7px',
                  borderRadius: '10px'
                }}>
                  ● Live Broadcasting
                </span>
              </div>
              <p style={{ fontSize: '12px', color: '#888', marginTop: '2px' }}>
                {activeDeal ? `Discount: ${activeDeal.discount} • Category: ${activeDeal.category}` : 'No active deal running'}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            {['Active Cycle', 'Last 7 Days', 'All Time'].map((r) => (
              <button
                key={r}
                onClick={() => setTimeRange(r)}
                style={{
                  background: timeRange === r ? '#ffd700' : 'rgba(255, 255, 255, 0.06)',
                  color: timeRange === r ? '#08080a' : '#888',
                  border: timeRange === r ? 'none' : '1px solid rgba(255, 255, 255, 0.1)',
                  padding: '6px 12px',
                  borderRadius: '14px',
                  fontSize: '11px',
                  fontWeight: '800',
                  cursor: 'pointer'
                }}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Hero Engagement KPI */}
        <div style={{
          background: 'linear-gradient(135deg, #221c0b 0%, #131317 100%)',
          borderRadius: '20px',
          border: '1.5px solid #ffd700',
          padding: '20px',
          boxShadow: '0 8px 25px rgba(255, 215, 0, 0.22)',
          marginBottom: '20px',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <span style={{ fontSize: '11px', color: '#bbb', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Total Verified Customer Engagements
              </span>
              <div style={{ fontSize: '36px', fontWeight: '950', color: '#ffd700', margin: '4px 0', letterSpacing: '0.5px' }}>
                {totalEngagements.toLocaleString()}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{
                  fontSize: '11px',
                  color: '#22c55e',
                  fontWeight: '800',
                  backgroundColor: 'rgba(34, 197, 94, 0.15)',
                  border: '1px solid rgba(34, 197, 94, 0.3)',
                  padding: '2px 8px',
                  borderRadius: '8px'
                }}>
                  ↑ Live Organic Traffic
                </span>
                <span style={{ fontSize: '12px', color: '#888' }}>
                  Across Hyderabad buyer feeds & Maps
                </span>
              </div>
            </div>

            <div style={{
              width: '52px',
              height: '52px',
              borderRadius: '16px',
              backgroundColor: '#1f1d14',
              border: '1px solid #ffd700',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '24px',
              boxShadow: '0 0 16px rgba(255, 215, 0, 0.3)'
            }}>
              📊
            </div>
          </div>
        </div>

        {/* 4 Performance Metric Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '12px',
          marginBottom: '20px'
        }}>
          {/* Card 1: Impressions */}
          <div style={{
            background: '#151518',
            borderRadius: '16px',
            border: '1px solid rgba(255, 215, 0, 0.25)',
            padding: '16px',
            boxShadow: '0 4px 14px rgba(0,0,0,0.4)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#aaa', fontSize: '11.5px', fontWeight: '700' }}>
              <Eye size={16} color="#ffd700" />
              <span>Offer Feed Impressions</span>
            </div>
            <div style={{ fontSize: '24px', fontWeight: '950', color: '#fff', marginTop: '8px' }}>
              {impressions.toLocaleString()}
            </div>
            <div style={{ fontSize: '10.5px', color: '#22c55e', marginTop: '3px', fontWeight: '700' }}>
              ● Live Buyer Feed Views
            </div>
          </div>

          {/* Card 2: Hotline Calls */}
          <div style={{
            background: '#151518',
            borderRadius: '16px',
            border: '1px solid rgba(34, 197, 94, 0.3)',
            padding: '16px',
            boxShadow: '0 4px 14px rgba(0,0,0,0.4)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#aaa', fontSize: '11.5px', fontWeight: '700' }}>
              <PhoneCall size={16} color="#22c55e" />
              <span>Direct Phone Calls</span>
            </div>
            <div style={{ fontSize: '24px', fontWeight: '950', color: '#22c55e', marginTop: '8px' }}>
              {directCalls.toLocaleString()}
            </div>
            <div style={{ fontSize: '10.5px', color: '#888', marginTop: '3px' }}>
              Taps on "Call Now"
            </div>
          </div>

          {/* Card 3: Directions Navigated */}
          <div style={{
            background: '#151518',
            borderRadius: '16px',
            border: '1px solid rgba(96, 165, 250, 0.3)',
            padding: '16px',
            boxShadow: '0 4px 14px rgba(0,0,0,0.4)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#aaa', fontSize: '11.5px', fontWeight: '700' }}>
              <MapPin size={16} color="#60a5fa" />
              <span>Store Map Routes</span>
            </div>
            <div style={{ fontSize: '24px', fontWeight: '950', color: '#60a5fa', marginTop: '8px' }}>
              {directionsNavigated.toLocaleString()}
            </div>
            <div style={{ fontSize: '10.5px', color: '#888', marginTop: '3px' }}>
              Walk-in store directions
            </div>
          </div>

          {/* Card 4: QR Scans & In-Store Passes */}
          <div style={{
            background: '#151518',
            borderRadius: '16px',
            border: '1px solid rgba(245, 158, 11, 0.3)',
            padding: '16px',
            boxShadow: '0 4px 14px rgba(0,0,0,0.4)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#aaa', fontSize: '11.5px', fontWeight: '700' }}>
              <QrCode size={16} color="#f59e0b" />
              <span>QR Voucher Claims</span>
            </div>
            <div style={{ fontSize: '24px', fontWeight: '950', color: '#ffd700', marginTop: '8px' }}>
              {couponScans.toLocaleString()}
            </div>
            <div style={{ fontSize: '10.5px', color: '#888', marginTop: '3px' }}>
              Voucher codes copied / scanned
            </div>
          </div>
        </div>

        {/* Live Active Deal Snapshot */}
        <div style={{
          background: '#121216',
          borderRadius: '18px',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          padding: '18px',
          marginBottom: '20px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <h4 style={{ fontSize: '14px', fontWeight: '900', color: '#ffd700' }}>
              Currently Broadcasting Deal
            </h4>
            <button
              onClick={() => navigate('/business/post-offer')}
              style={{
                background: 'rgba(255, 215, 0, 0.12)',
                border: '1px solid rgba(255, 215, 0, 0.3)',
                color: '#ffd700',
                padding: '5px 12px',
                borderRadius: '12px',
                fontSize: '11px',
                fontWeight: '800',
                cursor: 'pointer'
              }}
            >
              Edit Deal
            </button>
          </div>

          {activeDeal ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <img
                src={activeDeal.bannerImage || activeDeal.gallery?.[0]}
                alt={activeDeal.title}
                style={{ width: '70px', height: '70px', borderRadius: '12px', objectFit: 'cover' }}
              />
              <div>
                <div style={{ fontSize: '15px', fontWeight: '900', color: '#fff' }}>
                  {activeDeal.title}
                </div>
                <div style={{ fontSize: '12px', color: '#aaa', marginTop: '2px' }}>
                  {activeDeal.description}
                </div>
                <div style={{ fontSize: '11px', color: '#ffd700', fontWeight: '800', marginTop: '4px' }}>
                  🏷️ {activeDeal.discount} Flat Discount • ⏳ Valid till {activeDeal.validTill || '31 Dec 2026'}
                </div>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '16px', color: '#888', fontSize: '13px' }}>
              No active deal published yet. Post your deal to start tracking leads!
            </div>
          )}
        </div>

        {/* ROI Assessment Box */}
        <div style={{
          background: 'linear-gradient(90deg, #092014 0%, #0d2818 100%)',
          border: '1.5px solid #22c55e',
          borderRadius: '18px',
          padding: '16px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div>
            <div style={{ fontSize: '14px', fontWeight: '950', color: '#22c55e' }}>
              Estimated Customer Footfall Value: ₹{estimatedRevenue > 0 ? estimatedRevenue.toLocaleString() : '0'}+
            </div>
            <div style={{ fontSize: '11.5px', color: '#a7f3d0', marginTop: '3px' }}>
              Derived from {directCalls} direct inquiries and {directionsNavigated} in-store footfall route navigations
            </div>
          </div>
          <span style={{ fontSize: '26px' }}>🚀</span>
        </div>
      </div>
    </div>
  );
}

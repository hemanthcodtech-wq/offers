import React from 'react';
import Header from '../components/Header';
import AppLogo from '../components/AppLogo';
import { ShieldCheck, Heart, Award, Globe } from 'lucide-react';

export default function AboutUsPage() {
  return (
    <div style={{ paddingBottom: '90px' }}>
      <Header title="About Us" showBack={true} showNotifications={false} />

      <div className="desktop-page-container" style={{ maxWidth: '850px', padding: '24px 20px', textAlign: 'center' }}>
        {/* Hero Banner */}
        <div style={{
          background: 'radial-gradient(ellipse at 50% 30%, rgba(255, 215, 0, 0.2) 0%, #15130d 65%, #0c0c0e 100%)',
          borderRadius: '26px',
          border: '1.5px solid rgba(255, 215, 0, 0.45)',
          padding: '28px 24px',
          marginBottom: '24px',
          boxShadow: '0 12px 35px rgba(0, 0, 0, 0.7), 0 0 30px rgba(255, 215, 0, 0.15)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center'
        }}>
          <AppLogo size={92} showLiveBadge={true} />

          <h2 style={{ fontSize: '26px', fontWeight: '950', color: '#fff', marginTop: '14px' }}>
            Offers <span style={{ color: '#ffd700' }}>NOW</span>
          </h2>
          <p style={{ fontSize: '13px', color: '#ffd700', fontWeight: '800', letterSpacing: '1px', textTransform: 'uppercase', marginTop: '4px' }}>
            Connect • Buy • Save
          </p>

          <p style={{
            fontSize: '13.5px',
            color: '#c4c4cc',
            lineHeight: '1.65',
            marginTop: '16px',
            textAlign: 'center',
            maxWidth: '680px'
          }}>
            Offers NOW is India's premier hyperlocal savings ecosystem bridging consumers with neighborhood retail stores, boutiques, supermarkets, and restaurants. By integrating high-converting digital storefronts with an Area Franchise network, we empower local business commerce with live customer footfall.
          </p>
        </div>

        {/* Core Pillars */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', textAlign: 'left' }}>
          <div className="spring-card" style={{
            background: '#131317',
            padding: '18px 16px',
            borderRadius: '18px',
            border: '1.5px solid rgba(255, 215, 0, 0.3)',
            boxShadow: '0 4px 16px rgba(0,0,0,0.5)'
          }}>
            <Award size={26} color="#ffd700" style={{ marginBottom: '8px' }} />
            <div style={{ fontSize: '15px', fontWeight: '900', color: '#fff' }}>Verified Deals</div>
            <div style={{ fontSize: '12px', color: '#8e8e98', marginTop: '3px' }}>100% genuine local in-store offers with zero hidden charges</div>
          </div>

          <div className="spring-card" style={{
            background: '#131317',
            padding: '18px 16px',
            borderRadius: '18px',
            border: '1.5px solid rgba(255, 215, 0, 0.3)',
            boxShadow: '0 4px 16px rgba(0,0,0,0.5)'
          }}>
            <Globe size={26} color="#ffd700" style={{ marginBottom: '8px' }} />
            <div style={{ fontSize: '15px', fontWeight: '900', color: '#fff' }}>Area Franchises</div>
            <div style={{ fontSize: '12px', color: '#8e8e98', marginTop: '3px' }}>Empowering local city entrepreneurs with exclusive territorial hubs</div>
          </div>
        </div>

        <div style={{ marginTop: '28px', color: '#666', fontSize: '11px', letterSpacing: '0.4px' }}>
          Offers NOW Platform • Version 2.4.0 (Build 2026.11) • All Rights Reserved
        </div>
      </div>
    </div>
  );
}

import React from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';
import {
  User,
  Crown,
  Heart,
  Bell,
  MapPin,
  HelpCircle,
  Info,
  LogOut,
  ChevronRight,
  ShoppingBag,
  Briefcase,
  Store,
  Sparkles,
  ShieldCheck,
  CreditCard,
  QrCode
} from 'lucide-react';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, selectedCity, savedOfferIds, offers, showToast, logout } = useApp();

  const activeOfferCount = offers.length;
  const savedCount = savedOfferIds.length;

  const menuSections = [
    {
      title: 'Customer Savings & Deals',
      items: [
        { icon: ShoppingBag, label: 'My Claimed Offers', count: `${activeOfferCount} Passes Active`, path: '/profile/my-offers', color: '#ffd700' },
        { icon: Heart, label: 'Saved Coupons & Deals', count: `${savedCount} Saved`, path: '/profile/saved-offers', color: '#ff2d55' },
        { icon: Bell, label: 'Live Notifications & Alerts', count: '3 Unread', path: '/profile/notifications', color: '#ffd700' },
        { icon: MapPin, label: 'Explore & Change Area', count: selectedCity, path: '/profile/change-area', color: '#3b82f6' }
      ]
    },
    {
      title: 'Business & Partner Portals',
      items: [
        {
          icon: Store,
          label: user?.role === 'Business' || user?.role === 'Admin' ? 'Merchant Business Panel' : 'Switch to Business Man',
          count: user?.role === 'Business' || user?.role === 'Admin' ? 'Store Dashboard' : 'Post Offer @ ₹499',
          path: user?.role === 'Business' || user?.role === 'Admin' ? '/business' : '/switch-to-business',
          color: '#22c55e'
        },
        { icon: Briefcase, label: 'Franchise Partner Hub', count: user?.role === 'Area Franchise' ? 'Area Dashboard' : 'Manage Area Zone', path: '/franchise', color: '#ffd700' }
      ]
    },
    {
      title: 'Support & Legal',
      items: [
        { icon: HelpCircle, label: '24/7 Customer Help & FAQs', count: '', path: '/profile/help', color: '#a0a0ab' },
        { icon: Info, label: 'About Offers NOW Network', count: 'v2.4.0', path: '/profile/about', color: '#a0a0ab' },
        { icon: ShieldCheck, label: 'Privacy Policy', count: '', path: '/privacy', color: '#a0a0ab' },
        { icon: Info, label: 'Terms of Service', count: '', path: '/terms', color: '#a0a0ab' },
        { icon: LogOut, label: 'Delete My Account', count: 'Permanent', path: '/delete-account', color: '#ef4444' }
      ]
    }
  ];

  return (
    <div style={{ paddingBottom: '90px' }}>
      <Header title="My Profile" showBack={false} showNotifications={false} />

      <div className="desktop-profile-layout" style={{ boxSizing: 'border-box' }}>
        
        {/* ================= LEFT SIDE: USER IDENTITY CARD ================= */}
        <div style={{ marginBottom: '22px' }}>
          <div style={{
            background: 'radial-gradient(ellipse at 50% 20%, rgba(255, 215, 0, 0.12) 0%, #15130f 65%, #0f0f13 100%)',
            border: '1.5px solid rgba(255, 215, 0, 0.38)',
            borderRadius: '24px',
            padding: '24px 18px',
            textAlign: 'center',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.7), 0 0 20px rgba(255, 215, 0, 0.1)',
            position: 'relative'
          }}>
            {/* Avatar with Glow Ring */}
            <div style={{
              width: '88px',
              height: '88px',
              margin: '0 auto 12px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #ffd700 0%, #f5a623 100%)',
              color: '#000000',
              fontWeight: '950',
              fontSize: '34px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 25px rgba(255, 215, 0, 0.55)',
              border: '3px solid #ffffff'
            }}>
              {user?.name?.[0] || 'R'}
            </div>

            <h2 style={{ fontSize: '20px', fontWeight: '950', color: '#ffffff' }}>
              {user?.name || 'Ramesh Kumar'}
            </h2>
            <div style={{ fontSize: '12px', color: '#ffd700', fontWeight: '800', marginTop: '2px' }}>
              👑 Offers NOW VIP Member
            </div>
            <div style={{ fontSize: '11px', color: '#a0a0ab', marginTop: '4px' }}>
              📞 {user?.phone || '+91 98480 22334'} • 📍 {selectedCity}
            </div>

            {/* VIP Status Banner */}
            <div
              onClick={() => navigate('/subscribe')}
              className="spring-card"
              style={{
                marginTop: '18px',
                background: 'linear-gradient(90deg, #2a2007 0%, #3a2e0a 100%)',
                border: '1.5px solid #ffd700',
                borderRadius: '16px',
                padding: '12px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(255, 215, 0, 0.15)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Crown size={18} color="#ffd700" fill="#ffd700" />
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: '12px', fontWeight: '900', color: '#ffd700' }}>
                    VIP Pass Active (₹9/mo)
                  </div>
                  <div style={{ fontSize: '10px', color: '#ccc' }}>
                    Ad-free & 50% extra perks
                  </div>
                </div>
              </div>
              <ChevronRight size={14} color="#ffd700" />
            </div>

            <button
              onClick={() => {
                navigate('/login');
                showToast('Logged out successfully');
              }}
              style={{
                width: '100%',
                marginTop: '14px',
                background: 'rgba(255, 59, 48, 0.1)',
                border: '1px solid rgba(255, 59, 48, 0.35)',
                color: '#ff4d4f',
                fontWeight: '800',
                fontSize: '12.5px',
                padding: '11px',
                borderRadius: '16px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px'
              }}
            >
              <LogOut size={14} />
              <span>Sign Out Account</span>
            </button>
          </div>
        </div>

        {/* ================= RIGHT SIDE: MENU SECTIONS ================= */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {menuSections.map((sec) => (
            <div key={sec.title}>
              <h3 style={{ fontSize: '12px', fontWeight: '900', color: '#ffd700', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: '8px', paddingLeft: '2px' }}>
                {sec.title}
              </h3>

              <div style={{
                background: '#121216',
                borderRadius: '20px',
                border: '1.5px solid rgba(255, 255, 255, 0.08)',
                overflow: 'hidden',
                boxShadow: '0 6px 20px rgba(0, 0, 0, 0.4)'
              }}>
                {sec.items.map((item, idx) => {
                  const Icon = item.icon;
                  const isLast = idx === sec.items.length - 1;
                  return (
                    <div
                      key={item.label}
                      onClick={() => navigate(item.path)}
                      style={{
                        padding: '14px 16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        borderBottom: isLast ? 'none' : '1px solid rgba(255, 255, 255, 0.06)',
                        cursor: 'pointer',
                        transition: 'background 0.15s'
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255, 215, 0, 0.06)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '12px',
                          backgroundColor: 'rgba(255, 255, 255, 0.06)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: item.color,
                          flexShrink: 0
                        }}>
                          <Icon size={18} />
                        </div>
                        <span style={{ fontSize: '13.5px', fontWeight: '800', color: '#ffffff' }}>
                          {item.label}
                        </span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {item.count && (
                          <span style={{ fontSize: '11.5px', color: '#ffd700', fontWeight: '800' }}>
                            {item.count}
                          </span>
                        )}
                        <ChevronRight size={15} color="#666" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}

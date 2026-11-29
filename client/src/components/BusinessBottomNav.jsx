import React from 'react';
import { NavLink } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Store, PlusCircle, BarChart3, Clock, User, Lock } from 'lucide-react';

export default function BusinessBottomNav() {
  const { user, businessPaid, showToast } = useApp();

  // If user object indicates unpaid or status is pending approval, lock the routes
  const isActuallyPaid = Boolean(businessPaid && user?.plan !== 'Unpaid Merchant' && user?.status !== 'Pending Approval');

  const navItems = [
    { name: 'Dashboard', path: '/business', icon: Store, exact: true, locked: false },
    { name: 'Post Deal', path: '/business/post-offer', icon: PlusCircle, locked: !isActuallyPaid },
    { name: 'Analytics', path: '/business/analytics', icon: BarChart3, locked: !isActuallyPaid },
    { name: 'My Deals', path: '/business/my-offers', icon: Clock, locked: !isActuallyPaid },
    { name: 'Profile', path: '/business/profile', icon: User, locked: false },
  ];

  const handleLockedClick = (e, item) => {
    if (item.locked) {
      e.preventDefault();
      showToast('🔒 Please complete the ₹499 Merchant Pass payment to unlock this page!', 'warning', 4000);
    }
  };

  return (
    <nav className="bottom-nav-bar business-bottom-nav">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.name}
            to={item.path}
            end={item.exact}
            onClick={(e) => handleLockedClick(e, item)}
            style={({ isActive }) => ({
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textDecoration: 'none',
              gap: '4px',
              color: item.locked ? '#555' : isActive ? '#ffd700' : '#8e8e93',
              opacity: item.locked ? 0.6 : 1,
              transition: 'all 0.2s ease',
              position: 'relative',
              padding: '4px 8px',
              flex: 1
            })}
          >
            {({ isActive }) => (
              <>
                <div style={{
                  padding: '4px 10px',
                  borderRadius: '14px',
                  background: !item.locked && isActive ? 'linear-gradient(135deg, rgba(255, 215, 0, 0.25) 0%, rgba(212, 175, 55, 0.08) 100%)' : 'transparent',
                  border: !item.locked && isActive ? '1px solid rgba(255, 215, 0, 0.4)' : '1px solid transparent',
                  transform: !item.locked && isActive ? 'scale(1.08)' : 'scale(1)',
                  transition: 'all 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  boxShadow: !item.locked && isActive ? '0 0 12px rgba(255, 215, 0, 0.3)' : 'none'
                }}>
                  <Icon size={20} strokeWidth={isActive ? 2.5 : 2} color={item.locked ? '#777' : isActive ? '#ffd700' : '#8e8e93'} />
                  {item.locked && (
                    <div style={{
                      position: 'absolute',
                      top: '-2px',
                      right: '-2px',
                      backgroundColor: '#ef4444',
                      borderRadius: '50%',
                      padding: '2px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 0 6px rgba(239, 68, 68, 0.8)'
                    }}>
                      <Lock size={9} color="#fff" strokeWidth={3} />
                    </div>
                  )}
                </div>
                <span style={{
                  fontSize: '10px',
                  fontWeight: isActive ? '800' : '500',
                  letterSpacing: '0.2px',
                  color: item.locked ? '#666' : isActive ? '#ffd700' : '#888'
                }}>
                  {item.name}
                </span>
                {!item.locked && isActive && (
                  <div style={{
                    position: 'absolute',
                    bottom: '-6px',
                    width: '16px',
                    height: '2.5px',
                    borderRadius: '2px',
                    background: '#ffd700',
                    boxShadow: '0 0 8px #ffd700'
                  }} />
                )}
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}

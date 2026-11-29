import React from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';
import { Bell, Tag, Sparkles, CheckCircle2, ArrowLeft, Trash2, ArrowRight } from 'lucide-react';

export default function NotificationsPage() {
  const navigate = useNavigate();
  const {
    notifications,
    deleteNotificationItem,
    markAllNotificationsAsRead,
    fetchLiveNotifications,
    user
  } = useApp();

  // Ensure live notifications are fetched immediately when page loads
  React.useEffect(() => {
    if (fetchLiveNotifications) {
      fetchLiveNotifications();
    }
  }, []);

  const userRole = user?.role || 'User';

  // Filter notifications matching current role or broadcast to 'All'
  const displayNotifications = notifications.filter(
    (n) => !n.target_role || n.target_role === 'All' || n.target_role === userRole
  );

  return (
    <div style={{ paddingBottom: '90px' }}>
      <Header title="Notifications" showBack={true} showNotifications={false} />

      <div className="desktop-page-container" style={{ maxWidth: '850px' }}>
        {/* Notifications Header Banner */}
        <div style={{
          background: 'radial-gradient(ellipse at 15% 50%, rgba(255, 215, 0, 0.16) 0%, #171510 65%, #0e0d0c 100%)',
          borderRadius: '22px',
          border: '1.5px solid rgba(255, 215, 0, 0.45)',
          padding: '20px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '22px',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.6), 0 0 25px rgba(255, 215, 0, 0.12)',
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
            background: 'radial-gradient(circle, rgba(255, 215, 0, 0.28) 0%, transparent 70%)',
            filter: 'blur(30px)',
            pointerEvents: 'none'
          }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', position: 'relative', zIndex: 1 }}>
            <div style={{
              width: '52px',
              height: '52px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #ffd700 0%, #f59e0b 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#08080a',
              boxShadow: '0 6px 20px rgba(245, 158, 11, 0.45)',
              flexShrink: 0
            }}>
              <Bell size={26} strokeWidth={2.3} />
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
                <span>Activity & Deal Alerts</span>
                <span style={{
                  fontSize: '11px',
                  fontWeight: '800',
                  color: '#22c55e',
                  backgroundColor: 'rgba(34, 197, 94, 0.12)',
                  border: '1px solid rgba(34, 197, 94, 0.3)',
                  padding: '2px 8px',
                  borderRadius: '12px'
                }}>
                  ● Live Feed
                </span>
              </div>
              <div style={{ fontSize: '13px', color: '#c4c4cc', marginTop: '4px', lineHeight: '1.4' }}>
                Real-time updates on savings, newly approved stores & subscriptions
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            {displayNotifications.some((n) => n.unread) && (
              <button
                onClick={markAllNotificationsAsRead}
                style={{
                  background: 'rgba(255, 215, 0, 0.12)',
                  border: '1px solid rgba(255, 215, 0, 0.35)',
                  color: '#ffd700',
                  padding: '9px 16px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: '800',
                  cursor: 'pointer'
                }}
              >
                Mark All Read
              </button>
            )}

            {user?.role === 'Admin' && (
              <button
                onClick={() => navigate('/admin/notifications')}
                className="gold-glow-button"
                style={{
                  padding: '9px 18px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: '900',
                  cursor: 'pointer'
                }}
              >
                Admin Broadcast
              </button>
            )}
          </div>
        </div>

        {/* Notifications List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {displayNotifications.length > 0 ? (
            displayNotifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => {
                  if (notif.offer_id) {
                    navigate(`/offers/${notif.offer_id}`);
                  }
                }}
                className="spring-card"
                style={{
                  background: notif.unread ? 'linear-gradient(90deg, #181611 0%, #131316 100%)' : '#131316',
                  borderRadius: '18px',
                  border: notif.unread ? '1.5px solid rgba(255, 215, 0, 0.45)' : '1px solid rgba(255, 255, 255, 0.08)',
                  padding: '16px 18px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: '14px',
                  cursor: notif.offer_id ? 'pointer' : 'default',
                  boxShadow: notif.unread ? '0 4px 18px rgba(255, 215, 0, 0.12)' : 'none',
                  transition: 'transform 0.15s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', flex: 1 }}>
                  {/* Icon Avatar */}
                  <div style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '14px',
                    backgroundColor: 'rgba(255, 215, 0, 0.12)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px',
                    flexShrink: 0,
                    boxShadow: '0 2px 10px rgba(0,0,0,0.4)'
                  }}>
                    {notif.icon || '📢'}
                  </div>

                  {/* Body */}
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
                      <span style={{
                        fontSize: '10.5px',
                        fontWeight: '800',
                        color: '#ffd700',
                        backgroundColor: 'rgba(255, 215, 0, 0.12)',
                        border: '1px solid rgba(255, 215, 0, 0.25)',
                        padding: '2px 8px',
                        borderRadius: '10px'
                      }}>
                        {notif.tag || 'Alert'}
                      </span>
                      <span style={{ fontSize: '11px', color: '#777' }}>
                        {notif.created_at ? new Date(notif.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : (notif.time || 'Recent')}
                      </span>
                      {notif.unread && (
                        <span style={{
                          width: '7px',
                          height: '7px',
                          borderRadius: '50%',
                          backgroundColor: '#22c55e',
                          display: 'inline-block'
                        }} />
                      )}
                    </div>

                    <h4 style={{ fontSize: '15px', fontWeight: '900', color: '#ffffff', marginBottom: '4px' }}>
                      {notif.title}
                    </h4>
                    <p style={{ fontSize: '12.5px', color: '#a0a0ab', lineHeight: '1.5' }}>
                      {notif.description || notif.desc}
                    </p>

                    {notif.offer_id && (
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', marginTop: '8px', fontSize: '11.5px', color: '#ffd700', fontWeight: '800' }}>
                        <span>View Deal Pass</span>
                        <ArrowRight size={13} />
                      </div>
                    )}
                  </div>
                </div>

                {/* Dismiss button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteNotificationItem(notif.id);
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#666',
                    cursor: 'pointer',
                    padding: '4px'
                  }}
                  title="Dismiss notification"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          ) : (
            <div style={{
              textAlign: 'center',
              padding: '60px 20px',
              color: '#888',
              background: '#141418',
              borderRadius: '20px',
              border: '1px solid rgba(255, 255, 255, 0.08)'
            }}>
              <Bell size={42} color="#ffd700" style={{ margin: '0 auto 12px' }} />
              <h3 style={{ fontSize: '16px', fontWeight: '900', color: '#fff' }}>
                All Caught Up!
              </h3>
              <p style={{ fontSize: '12px', color: '#888', marginTop: '4px' }}>
                You have no unread notifications right now.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

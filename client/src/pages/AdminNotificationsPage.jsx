import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';
import {
  Bell,
  Send,
  Trash2,
  CheckCircle2,
  Sparkles,
  Users,
  Store,
  Briefcase,
  Layers,
  ArrowLeft,
  Megaphone,
  Radio,
  Tag
} from 'lucide-react';

export default function AdminNotificationsPage() {
  const navigate = useNavigate();
  const {
    notifications,
    broadcastNotification,
    deleteNotificationItem,
    offers,
    showToast
  } = useApp();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tag, setTag] = useState('Announcement');
  const [icon, setIcon] = useState('📢');
  const [targetRole, setTargetRole] = useState('All');
  const [selectedOfferId, setSelectedOfferId] = useState('');
  const [sending, setSending] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      showToast('Please provide a notification headline and message', 'error');
      return;
    }

    setSending(true);
    await broadcastNotification({
      title: title.trim(),
      description: description.trim(),
      tag,
      icon,
      target_role: targetRole,
      offer_id: selectedOfferId || null
    });

    setTitle('');
    setDescription('');
    setSelectedOfferId('');
    setSending(false);
  };

  const handleQuickPreset = (preset) => {
    setTitle(preset.title);
    setDescription(preset.description);
    setTag(preset.tag);
    setIcon(preset.icon);
    setTargetRole(preset.targetRole);
  };

  return (
    <div style={{ paddingBottom: '90px' }}>
      <Header
        title="Broadcast Notifications"
        showBack={true}
        showNotifications={false}
      />

      <div className="desktop-page-container" style={{ maxWidth: '900px' }}>
        {/* Banner */}
        <div style={{
          background: 'radial-gradient(ellipse at 15% 50%, rgba(255, 215, 0, 0.22) 0%, #1a1710 65%, #0e0d0c 100%)',
          borderRadius: '22px',
          border: '1.5px solid rgba(255, 215, 0, 0.5)',
          padding: '22px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '24px',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.6), 0 0 25px rgba(255, 215, 0, 0.18)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', position: 'relative', zIndex: 1 }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #ffd700 0%, #f59e0b 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#08080a',
              boxShadow: '0 6px 20px rgba(245, 158, 11, 0.45)',
              flexShrink: 0
            }}>
              <Megaphone size={28} strokeWidth={2.4} />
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
                <span>Admin Broadcast Control</span>
                <span style={{
                  fontSize: '11px',
                  fontWeight: '800',
                  color: '#22c55e',
                  backgroundColor: 'rgba(34, 197, 94, 0.14)',
                  border: '1px solid rgba(34, 197, 94, 0.35)',
                  padding: '2px 8px',
                  borderRadius: '12px'
                }}>
                  ● Live Push Active
                </span>
              </div>
              <div style={{ fontSize: '13px', color: '#c4c4cc', marginTop: '4px', lineHeight: '1.4' }}>
                Push instant announcements to all customers, merchants, and franchise partners
              </div>
            </div>
          </div>

          <button
            onClick={() => navigate('/admin')}
            style={{
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 215, 0, 0.35)',
              color: '#ffd700',
              padding: '10px 18px',
              borderRadius: '16px',
              fontSize: '12.5px',
              fontWeight: '800',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <ArrowLeft size={14} />
            <span>Command Hub</span>
          </button>
        </div>

        {/* Form Container */}
        <div style={{
          background: '#121216',
          borderRadius: '22px',
          border: '1.5px solid rgba(255, 215, 0, 0.3)',
          padding: '24px 20px',
          marginBottom: '28px',
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.5)'
        }}>
          <h3 style={{ fontSize: '17px', fontWeight: '900', color: '#ffd700', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Radio size={18} color="#ffd700" />
            <span>Create New Push Broadcast</span>
          </h3>
          <p style={{ fontSize: '12px', color: '#888', marginBottom: '18px' }}>
            Delivered instantly into customer, merchant & franchise inboxes
          </p>

          {/* Quick Presets */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '18px' }}>
            <span style={{ fontSize: '11px', color: '#aaa', fontWeight: '700', alignSelf: 'center' }}>Quick Templates:</span>
            {[
              {
                label: '⚡ Flash Weekend Sale',
                title: '⚡ Weekend Flash Sale Live!',
                description: 'Over 50+ stores across Hyderabad are offering up to 60% flat in-store discounts this Saturday & Sunday.',
                tag: 'Flash Deal',
                icon: '🔥',
                targetRole: 'User'
              },
              {
                label: '🎉 New Merchant Onboarded',
                title: '🎉 Welcome Royal Mobiles to Offers NOW',
                description: 'Royal Mobiles has launched with an exclusive 50% discount pass. Valid until stocks last.',
                tag: 'New Store',
                icon: '🏪',
                targetRole: 'All'
              },
              {
                label: '📢 Platform Maintenance',
                title: '🛠️ Scheduled System Boost',
                description: 'Offers NOW servers will undergo high-speed performance optimization tonight between 2:00 AM - 2:30 AM.',
                tag: 'System',
                icon: '⚙️',
                targetRole: 'All'
              }
            ].map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleQuickPreset(p)}
                style={{
                  background: '#1b1b22',
                  border: '1px solid rgba(255, 215, 0, 0.25)',
                  color: '#ffd700',
                  fontSize: '11px',
                  fontWeight: '700',
                  padding: '5px 12px',
                  borderRadius: '12px',
                  cursor: 'pointer'
                }}
              >
                {p.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSend} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Target Audience & Tag Row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: '800', color: '#ddd', marginBottom: '6px' }}>
                  Target Audience
                </label>
                <select
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  style={{
                    width: '100%',
                    backgroundColor: '#181820',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    borderRadius: '12px',
                    padding: '10px 12px',
                    color: '#fff',
                    fontSize: '13px',
                    outline: 'none'
                  }}
                >
                  <option value="All">All Users & Partners</option>
                  <option value="User">Customers Only</option>
                  <option value="Business">Merchants Only</option>
                  <option value="Area Franchise">Area Franchises Only</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: '800', color: '#ddd', marginBottom: '6px' }}>
                  Badge Tag
                </label>
                <select
                  value={tag}
                  onChange={(e) => setTag(e.target.value)}
                  style={{
                    width: '100%',
                    backgroundColor: '#181820',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    borderRadius: '12px',
                    padding: '10px 12px',
                    color: '#fff',
                    fontSize: '13px',
                    outline: 'none'
                  }}
                >
                  <option value="Flash Deal">🔥 Flash Deal</option>
                  <option value="New Store">📍 New Store</option>
                  <option value="Announcement">📢 Announcement</option>
                  <option value="Subscription">👑 Subscription</option>
                  <option value="System">⚙️ System Alert</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: '800', color: '#ddd', marginBottom: '6px' }}>
                  Emoji Icon
                </label>
                <input
                  type="text"
                  value={icon}
                  onChange={(e) => setIcon(e.target.value)}
                  maxLength={4}
                  style={{
                    width: '100%',
                    backgroundColor: '#181820',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    borderRadius: '12px',
                    padding: '10px 12px',
                    color: '#fff',
                    fontSize: '14px',
                    textAlign: 'center',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            {/* Notification Title */}
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: '800', color: '#ddd', marginBottom: '6px' }}>
                Notification Headline / Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Mega Weekend Mobiles Flash Sale — Up to 50% Off"
                required
                style={{
                  width: '100%',
                  backgroundColor: '#181820',
                  border: '1px solid rgba(255, 215, 0, 0.35)',
                  borderRadius: '12px',
                  padding: '12px 14px',
                  color: '#fff',
                  fontSize: '14px',
                  fontWeight: '700',
                  outline: 'none'
                }}
              />
            </div>

            {/* Notification Description */}
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: '800', color: '#ddd', marginBottom: '6px' }}>
                Notification Message Details *
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="Write the full broadcast message that will appear in user notification centers..."
                required
                style={{
                  width: '100%',
                  backgroundColor: '#181820',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '12px',
                  padding: '12px 14px',
                  color: '#fff',
                  fontSize: '13px',
                  lineHeight: '1.5',
                  outline: 'none',
                  resize: 'vertical'
                }}
              />
            </div>

            {/* Optional Deal Link */}
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontWeight: '800', color: '#ddd', marginBottom: '6px' }}>
                Attach Specific Deal Pass (Optional)
              </label>
              <select
                value={selectedOfferId}
                onChange={(e) => setSelectedOfferId(e.target.value)}
                style={{
                  width: '100%',
                  backgroundColor: '#181820',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '12px',
                  padding: '10px 12px',
                  color: '#fff',
                  fontSize: '13px',
                  outline: 'none'
                }}
              >
                <option value="">None (General Broadcast)</option>
                {offers.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.title} — {o.discount}
                  </option>
                ))}
              </select>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={sending}
              className="gold-glow-button"
              style={{
                marginTop: '10px',
                borderRadius: '14px',
                padding: '14px',
                fontSize: '14px',
                fontWeight: '900',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: sending ? 'not-allowed' : 'pointer'
              }}
            >
              <Send size={16} />
              <span>{sending ? 'Broadcasting Push...' : 'Send Broadcast Notification Now'}</span>
            </button>
          </form>
        </div>

        {/* Existing Notifications Feed & Management */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '900', color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Bell size={18} color="#ffd700" />
              <span>Live Broadcast History ({notifications.length})</span>
            </h3>
            <span style={{ fontSize: '11px', color: '#22c55e', fontWeight: '800' }}>
              ● Synced with Neon DB
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {notifications.map((item) => (
              <div
                key={item.id}
                style={{
                  background: '#141418',
                  borderRadius: '18px',
                  border: item.unread ? '1.5px solid rgba(255, 215, 0, 0.45)' : '1px solid rgba(255, 255, 255, 0.08)',
                  padding: '16px 18px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: '14px',
                  boxShadow: item.unread ? '0 4px 18px rgba(255, 215, 0, 0.12)' : 'none'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', flex: 1 }}>
                  <div style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '12px',
                    backgroundColor: 'rgba(255, 215, 0, 0.12)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px',
                    flexShrink: 0
                  }}>
                    {item.icon || '📢'}
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                      <span style={{
                        fontSize: '10px',
                        fontWeight: '800',
                        color: '#ffd700',
                        backgroundColor: 'rgba(255, 215, 0, 0.12)',
                        border: '1px solid rgba(255, 215, 0, 0.25)',
                        padding: '2px 8px',
                        borderRadius: '8px'
                      }}>
                        {item.tag || 'Broadcast'}
                      </span>
                      {item.target_role && item.target_role !== 'All' && (
                        <span style={{
                          fontSize: '10px',
                          fontWeight: '800',
                          color: '#3b82f6',
                          backgroundColor: 'rgba(59, 130, 246, 0.12)',
                          padding: '2px 8px',
                          borderRadius: '8px'
                        }}>
                          To: {item.target_role}
                        </span>
                      )}
                      <span style={{ fontSize: '11px', color: '#777' }}>
                        {item.created_at ? new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recent'}
                      </span>
                    </div>

                    <h4 style={{ fontSize: '14.5px', fontWeight: '900', color: '#fff', marginBottom: '4px' }}>
                      {item.title}
                    </h4>
                    <p style={{ fontSize: '12.5px', color: '#aaa', lineHeight: '1.45' }}>
                      {item.description || item.desc}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => deleteNotificationItem(item.id)}
                  style={{
                    background: 'rgba(255, 59, 48, 0.1)',
                    border: '1px solid rgba(255, 59, 48, 0.25)',
                    color: '#ff4d4f',
                    borderRadius: '10px',
                    padding: '8px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                  title="Delete notification"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

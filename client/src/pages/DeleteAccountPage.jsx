import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trash2, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import api from '../services/api';

export default function DeleteAccountPage() {
  const navigate = useNavigate();
  const { isAuthenticated, user, logout, showToast } = useApp();
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [confirmText, setConfirmText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleted, setDeleted] = useState(false);

  const handleDelete = async (e) => {
    e.preventDefault();
    if (confirmText.trim().toUpperCase() !== 'DELETE') {
      showToast('Please type DELETE to confirm.');
      return;
    }

    setIsDeleting(true);
    try {
      const data = await api.deleteAccount({
        email: email.trim(),
        ...(password ? { password } : {})
      });

      if (!data.ok && !data.success) {
        throw new Error(data.message || 'Failed to delete account');
      }

      setDeleted(true);
      showToast('Your account has been deleted.');
      if (isAuthenticated && typeof logout === 'function') {
        logout();
      }
    } catch (err) {
      showToast(err.message || 'Unable to delete account right now.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0c0c0e', color: '#f5f5f7', padding: '24px 20px 80px' }}>
      <div style={{ maxWidth: '540px', margin: '0 auto' }}>
        <button
          onClick={() => navigate(-1)}
          className="spring-btn"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(255, 255, 255, 0.06)',
            border: '1px solid rgba(255, 215, 0, 0.25)',
            color: '#ffd700',
            padding: '8px 14px',
            borderRadius: '12px',
            cursor: 'pointer',
            marginBottom: '24px'
          }}
        >
          <ArrowLeft size={16} /> Back
        </button>

        <div style={{
          background: '#141418',
          border: '1px solid rgba(239, 68, 68, 0.35)',
          borderRadius: '20px',
          padding: '28px 24px'
        }}>
          {deleted ? (
            <div style={{ textAlign: 'center', padding: '16px 0' }}>
              <CheckCircle2 size={48} color="#22c55e" style={{ margin: '0 auto 16px' }} />
              <h1 style={{ fontSize: '22px', fontWeight: '700', marginBottom: '10px' }}>Account Deleted</h1>
              <p style={{ color: '#9ca3af', fontSize: '14px', marginBottom: '20px' }}>
                Your Offers NOW account and associated personal data have been permanently removed.
              </p>
              <button
                onClick={() => navigate('/home')}
                className="spring-btn"
                style={{
                  background: '#ffd700',
                  color: '#000',
                  border: 'none',
                  padding: '12px 24px',
                  borderRadius: '12px',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                Return Home
              </button>
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                <Trash2 size={26} color="#ef4444" />
                <h1 style={{ fontSize: '24px', fontWeight: '700', margin: 0 }}>Delete Account</h1>
              </div>

              <div style={{
                display: 'flex',
                gap: '10px',
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.25)',
                borderRadius: '12px',
                padding: '12px 14px',
                marginBottom: '20px',
                fontSize: '13px',
                color: '#fca5a5'
              }}>
                <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>
                  This action is permanent. Your profile, saved offers, and account data will be permanently deleted
                  and cannot be recovered.
                </span>
              </div>

              <form onSubmit={handleDelete} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', color: '#9ca3af', marginBottom: '6px' }}>
                    Account Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      borderRadius: '12px',
                      background: '#0c0c0e',
                      border: '1px solid rgba(255,255,255,0.12)',
                      color: '#fff',
                      fontSize: '14px',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                {!isAuthenticated && (
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', color: '#9ca3af', marginBottom: '6px' }}>
                      Account Password
                    </label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      style={{
                        width: '100%',
                        padding: '12px 14px',
                        borderRadius: '12px',
                        background: '#0c0c0e',
                        border: '1px solid rgba(255,255,255,0.12)',
                        color: '#fff',
                        fontSize: '14px',
                        boxSizing: 'border-box'
                      }}
                    />
                  </div>
                )}

                <div>
                  <label style={{ display: 'block', fontSize: '13px', color: '#9ca3af', marginBottom: '6px' }}>
                    Type <strong style={{ color: '#fff' }}>DELETE</strong> to confirm
                  </label>
                  <input
                    type="text"
                    required
                    value={confirmText}
                    onChange={(e) => setConfirmText(e.target.value)}
                    placeholder="DELETE"
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      borderRadius: '12px',
                      background: '#0c0c0e',
                      border: '1px solid rgba(255,255,255,0.12)',
                      color: '#fff',
                      fontSize: '14px',
                      boxSizing: 'border-box'
                    }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isDeleting}
                  className="spring-btn"
                  style={{
                    background: '#ef4444',
                    color: '#fff',
                    border: 'none',
                    padding: '14px',
                    borderRadius: '12px',
                    fontWeight: '700',
                    fontSize: '15px',
                    cursor: isDeleting ? 'not-allowed' : 'pointer',
                    opacity: isDeleting ? 0.7 : 1
                  }}
                >
                  {isDeleting ? 'Deleting Account...' : 'Permanently Delete My Account'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

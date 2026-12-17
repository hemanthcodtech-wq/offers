import React, { useEffect, useState } from 'react';
import { X, QrCode, Copy, CheckCircle2, Clock, ShieldCheck } from 'lucide-react';
import api from '../services/api';
import { useApp } from '../context/AppContext';

export default function QrPaymentModal({
  isOpen,
  onClose,
  amount = 499,
  planType = 'Merchant Growth Pass',
  customerName = '',
  customerEmail = '',
  customerPhone = '',
  role = 'User',
  onSubmitted
}) {
  const { user, showToast } = useApp();
  const [qrSettings, setQrSettings] = useState(null);
  const [loadingQr, setLoadingQr] = useState(false);
  const [utrNumber, setUtrNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    setSubmittedRecord(null);
    setUtrNumber('');
    let active = true;
    const loadQr = async () => {
      setLoadingQr(true);
      const res = await api.getPaymentQrSettings();
      if (active) {
        if (res?.success && res.data) {
          setQrSettings(res.data);
        }
        setLoadingQr(false);
      }
    };
    loadQr();
    return () => {
      active = false;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const finalName = customerName || user?.name || 'Customer';
  const finalEmail = customerEmail || user?.email || '';
  const finalPhone = customerPhone || user?.phone || '';

  const handleCopyUpi = () => {
    if (!qrSettings?.upiId) return;
    navigator.clipboard?.writeText(qrSettings.upiId);
    showToast('UPI ID copied!', 'success');
  };

  const handleSubmitUtr = async (e) => {
    e.preventDefault();
    if (!utrNumber.trim() || utrNumber.trim().length < 6) {
      showToast('Please enter a valid UTR / Transaction Reference ID (min 6 characters).', 'error');
      return;
    }
    if (!finalEmail) {
      showToast('Account email is required to verify your payment.', 'error');
      return;
    }

    setSubmitting(true);
    const res = await api.submitPaymentUtr({
      userId: user?.id || null,
      customerName: finalName,
      customerEmail: finalEmail,
      customerPhone: finalPhone,
      role: role || user?.role || 'User',
      planType,
      amount: Number(amount),
      utrNumber: utrNumber.trim()
    });
    setSubmitting(false);

    if (res?.success) {
      setSubmittedRecord(res.data);
      showToast('UTR submitted! Waiting for Admin verification.', 'success');
      if (typeof onSubmitted === 'function') {
        onSubmitted(res.data);
      }
    } else {
      showToast(res?.message || 'Could not submit UTR. Please check and try again.', 'error');
    }
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        overflowY: 'auto'
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '430px',
          background: 'linear-gradient(145deg, #17150e 0%, #111115 100%)',
          border: '1.8px solid #ffd700',
          borderRadius: '24px',
          padding: '22px 20px',
          color: '#ffffff',
          position: 'relative',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.9), 0 0 28px rgba(255, 215, 0, 0.25)',
          maxHeight: '92vh',
          overflowY: 'auto'
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '14px',
            right: '14px',
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,215,0,0.3)',
            color: '#ffd700',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer'
          }}
        >
          <X size={16} />
        </button>

        {submittedRecord ? (
          <div style={{ textAlign: 'center', padding: '16px 6px' }}>
            <div
              style={{
                width: '68px',
                height: '68px',
                borderRadius: '50%',
                margin: '0 auto 14px',
                background: 'rgba(255, 215, 0, 0.15)',
                border: '2px solid #ffd700',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Clock size={34} color="#ffd700" />
            </div>
            <h3 style={{ fontSize: '20px', fontWeight: '900', color: '#ffd700', marginBottom: '8px' }}>
              Payment Submitted for Verification
            </h3>
            <p style={{ fontSize: '13px', color: '#d1d5db', lineHeight: 1.55, marginBottom: '16px' }}>
              Your UTR <strong>{submittedRecord.utrNumber}</strong> for <strong>₹{submittedRecord.amount}</strong> ({submittedRecord.planType}) has been sent to Admin. Once approved, your pass activates automatically!
            </p>
            <button
              onClick={onClose}
              className="spring-btn"
              style={{
                width: '100%',
                padding: '13px',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, #ffd700 0%, #f5a623 100%)',
                color: '#000',
                fontWeight: '900',
                fontSize: '14px',
                border: 'none',
                cursor: 'pointer'
              }}
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <div style={{ textAlign: 'center', marginBottom: '14px' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#ffd700', fontSize: '11px', fontWeight: '800', textTransform: 'uppercase' }}>
                <QrCode size={14} /> Scan &amp; Pay via UPI
              </div>
              <h3 style={{ fontSize: '20px', fontWeight: '900', marginTop: '4px' }}>
                Pay ₹{amount}
              </h3>
              <div style={{ fontSize: '12px', color: '#b5b5be', marginTop: '2px' }}>
                {planType}
              </div>
            </div>

            {/* Admin Uploaded QR Code */}
            <div
              style={{
                background: '#0c0c0e',
                border: '1px solid rgba(255, 215, 0, 0.3)',
                borderRadius: '18px',
                padding: '14px',
                textAlign: 'center',
                marginBottom: '14px'
              }}
            >
              {loadingQr ? (
                <div style={{ padding: '36px 10px', color: '#9ca3af', fontSize: '13px' }}>
                  Loading payment QR...
                </div>
              ) : qrSettings?.qrImageUrl ? (
                <img
                  src={qrSettings.qrImageUrl}
                  alt="Admin Payment QR Code"
                  style={{
                    width: '210px',
                    height: '210px',
                    objectFit: 'contain',
                    borderRadius: '12px',
                    background: '#ffffff',
                    padding: '8px',
                    margin: '0 auto',
                    display: 'block'
                  }}
                />
              ) : (
                <div style={{ padding: '24px 12px', color: '#fca5a5', fontSize: '12.5px' }}>
                  Admin has not uploaded a QR code yet. Please pay via UPI ID below or contact support.
                </div>
              )}

              {qrSettings?.upiId && (
                <div
                  style={{
                    marginTop: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    background: '#16161b',
                    borderRadius: '10px',
                    padding: '8px 12px',
                    border: '1px solid rgba(255,255,255,0.08)'
                  }}
                >
                  <div style={{ textAlign: 'left', overflow: 'hidden' }}>
                    <div style={{ fontSize: '10px', color: '#9ca3af' }}>UPI ID ({qrSettings.merchantName || 'Offers NOW'})</div>
                    <div style={{ fontSize: '13px', fontWeight: '800', color: '#ffd700', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                      {qrSettings.upiId}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyUpi}
                    style={{
                      background: 'rgba(255, 215, 0, 0.15)',
                      border: '1px solid rgba(255, 215, 0, 0.4)',
                      color: '#ffd700',
                      borderRadius: '8px',
                      padding: '6px 10px',
                      fontSize: '11px',
                      fontWeight: '800',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      flexShrink: 0
                    }}
                  >
                    <Copy size={12} /> Copy
                  </button>
                </div>
              )}

              <p style={{ fontSize: '11px', color: '#9ca3af', marginTop: '10px', lineHeight: 1.45 }}>
                {qrSettings?.instructions || 'Scan the QR code with GPay, PhonePe, or Paytm and enter your 12-digit UTR number below.'}
              </p>
            </div>

            {/* UTR Submission Form */}
            <form onSubmit={handleSubmitUtr} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#ffd700', fontWeight: '800', marginBottom: '5px' }}>
                  Enter 12-Digit UTR / Transaction Ref No. *
                </label>
                <input
                  type="text"
                  required
                  value={utrNumber}
                  onChange={(e) => setUtrNumber(e.target.value)}
                  placeholder="e.g. 435128904512"
                  className="form-input"
                  style={{ width: '100%', boxSizing: 'border-box' }}
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="spring-btn"
                style={{
                  width: '100%',
                  padding: '13px',
                  borderRadius: '14px',
                  background: 'linear-gradient(135deg, #ffd700 0%, #f5a623 100%)',
                  color: '#000',
                  fontWeight: '900',
                  fontSize: '14px',
                  border: 'none',
                  cursor: submitting ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  opacity: submitting ? 0.7 : 1
                }}
              >
                <CheckCircle2 size={17} />
                <span>{submitting ? 'Submitting UTR...' : 'I Have Paid — Submit UTR'}</span>
              </button>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '10.5px', color: '#8e8e98', marginTop: '2px' }}>
                <ShieldCheck size={13} color="#22c55e" />
                <span>Admin verifies UTR &amp; activates your pass</span>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

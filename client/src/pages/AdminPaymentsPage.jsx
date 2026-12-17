import React, { useEffect, useState } from 'react';
import Header from '../components/Header';
import api from '../services/api';
import { useApp } from '../context/AppContext';
import {
  QrCode,
  Upload,
  CheckCircle2,
  XCircle,
  Clock,
  IndianRupee,
  Users,
  Store,
  Search,
  Copy,
  Phone,
  Mail,
  RefreshCw
} from 'lucide-react';

export default function AdminPaymentsPage() {
  const { showToast } = useApp();
  const [qrImageUrl, setQrImageUrl] = useState('');
  const [upiId, setUpiId] = useState('');
  const [merchantName, setMerchantName] = useState('Offers NOW');
  const [instructions, setInstructions] = useState(
    'Scan the QR code with any UPI app (GPay, PhonePe, Paytm) and submit your 12-digit UTR number.'
  );
  const [uploadingQr, setUploadingQr] = useState(false);
  const [savingQr, setSavingQr] = useState(false);

  const [submissions, setSubmissions] = useState([]);
  const [summary, setSummary] = useState({
    totalCollected: 0,
    approvedCount: 0,
    pendingCount: 0,
    rejectedCount: 0,
    customerRevenue: 0,
    customerCount: 0,
    merchantRevenue: 0,
    merchantCount: 0
  });
  const [loadingList, setLoadingList] = useState(true);
  const [activeFilter, setActiveFilter] = useState('Pending'); // 'All' | 'Pending' | 'Approved' | 'Rejected' | 'Customers' | 'Merchants'
  const [searchQuery, setSearchQuery] = useState('');
  const [processingId, setProcessingId] = useState(null);

  const loadData = async () => {
    setLoadingList(true);
    const [qrRes, subRes] = await Promise.all([api.getPaymentQrSettings(), api.getPaymentSubmissions()]);
    if (qrRes?.success && qrRes.data) {
      setQrImageUrl(qrRes.data.qrImageUrl || '');
      setUpiId(qrRes.data.upiId || '');
      setMerchantName(qrRes.data.merchantName || 'Offers NOW');
      if (qrRes.data.instructions) setInstructions(qrRes.data.instructions);
    }
    if (subRes?.success) {
      setSubmissions(subRes.data || []);
      if (subRes.summary) setSummary(subRes.summary);
    }
    setLoadingList(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleQrFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid QR image (PNG/JPG/WebP).', 'error');
      return;
    }

    setUploadingQr(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const res = await api.uploadImage(reader.result, 'offers-now/qr');
      setUploadingQr(false);
      if (res?.success && res.url) {
        setQrImageUrl(res.url);
        showToast('QR image uploaded! Click "Save Payment QR" to publish.', 'success');
      } else {
        // Fallback to data URI if S3 is not configured locally
        setQrImageUrl(reader.result);
        showToast(res?.message || 'Using local QR preview — click Save Payment QR.', 'info');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveQrSettings = async (e) => {
    e.preventDefault();
    if (!qrImageUrl.trim() && !upiId.trim()) {
      showToast('Please upload a QR image or enter a UPI ID.', 'error');
      return;
    }
    setSavingQr(true);
    const res = await api.savePaymentQrSettings({
      qrImageUrl,
      upiId,
      merchantName,
      instructions
    });
    setSavingQr(false);
    if (res?.success) {
      showToast('Payment QR settings saved & live across the app!', 'success');
    } else {
      showToast(res?.message || 'Failed to save QR settings.', 'error');
    }
  };

  const handleSubmissionAction = async (id, action) => {
    setProcessingId(id);
    const res = await api.actionPaymentSubmission(id, action);
    setProcessingId(null);
    if (res?.success) {
      showToast(res.message || `Payment ${action}d!`, action === 'approve' ? 'success' : 'info');
      await loadData();
    } else {
      showToast(res?.message || 'Failed to update payment status.', 'error');
    }
  };

  const isMerchantItem = (s) =>
    s.role === 'Business' ||
    s.role === 'Area Franchise' ||
    String(s.planType || '').toLowerCase().includes('merchant') ||
    Number(s.amount) >= 499;

  const filteredSubmissions = submissions.filter((s) => {
    if (activeFilter === 'Pending' && s.status !== 'Pending') return false;
    if (activeFilter === 'Approved' && s.status !== 'Approved') return false;
    if (activeFilter === 'Rejected' && s.status !== 'Rejected') return false;
    if (activeFilter === 'Customers' && (s.status !== 'Approved' || isMerchantItem(s))) return false;
    if (activeFilter === 'Merchants' && (s.status !== 'Approved' || !isMerchantItem(s))) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        s.customerName?.toLowerCase().includes(q) ||
        s.customerEmail?.toLowerCase().includes(q) ||
        s.customerPhone?.toLowerCase().includes(q) ||
        s.utrNumber?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const kpiCards = [
    {
      key: 'All',
      label: 'Total Collected',
      value: `₹${Number(summary.totalCollected || 0).toLocaleString()}`,
      sub: `${summary.approvedCount || 0} Verified Payments`,
      icon: IndianRupee,
      color: '#ffd700'
    },
    {
      key: 'Customers',
      label: 'From Customers',
      value: `₹${Number(summary.customerRevenue || 0).toLocaleString()}`,
      sub: `${summary.customerCount || 0} Paid Users`,
      icon: Users,
      color: '#3b82f6'
    },
    {
      key: 'Merchants',
      label: 'From Businesses',
      value: `₹${Number(summary.merchantRevenue || 0).toLocaleString()}`,
      sub: `${summary.merchantCount || 0} Paid Stores`,
      icon: Store,
      color: '#22c55e'
    },
    {
      key: 'Pending',
      label: 'Pending Approval',
      value: `${summary.pendingCount || 0}`,
      sub: 'Awaiting UTR Check',
      icon: Clock,
      color: '#f59e0b'
    }
  ];

  return (
    <div style={{ paddingBottom: '100px' }}>
      <Header
        title="QR Payments & Approvals"
        showBack={true}
        showNotifications={false}
        rightAction={
          <button
            onClick={loadData}
            style={{
              background: 'rgba(255, 215, 0, 0.12)',
              border: '1px solid rgba(255, 215, 0, 0.3)',
              borderRadius: '10px',
              color: '#ffd700',
              padding: '7px 10px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              fontSize: '12px',
              fontWeight: '800'
            }}
          >
            <RefreshCw size={14} /> Refresh
          </button>
        }
      />

      <div className="desktop-page-container" style={{ maxWidth: '1040px', padding: '18px 16px' }}>
        {/* 4 Summary KPI Buttons */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: '12px',
            marginBottom: '22px'
          }}
        >
          {kpiCards.map((card) => {
            const Icon = card.icon;
            const isSelected = activeFilter === card.key;
            return (
              <button
                key={card.key}
                type="button"
                onClick={() => setActiveFilter(card.key)}
                className="spring-card"
                style={{
                  textAlign: 'left',
                  background: isSelected ? 'rgba(255, 215, 0, 0.12)' : '#131317',
                  border: isSelected ? `1.8px solid ${card.color}` : '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '18px',
                  padding: '14px 16px',
                  cursor: 'pointer',
                  color: '#ffffff'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '11.5px', color: '#9ca3af', fontWeight: '700' }}>{card.label}</span>
                  <Icon size={16} color={card.color} />
                </div>
                <div style={{ fontSize: '22px', fontWeight: '950', color: card.color }}>{card.value}</div>
                <div style={{ fontSize: '11px', color: '#b5b5be', marginTop: '3px' }}>{card.sub}</div>
              </button>
            );
          })}
        </div>

        {/* Admin QR Code Upload & Settings */}
        <div
          style={{
            background: '#131317',
            border: '1.5px solid rgba(255, 215, 0, 0.35)',
            borderRadius: '20px',
            padding: '18px',
            marginBottom: '24px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <QrCode size={20} color="#ffd700" />
            <h2 style={{ fontSize: '16px', fontWeight: '900', color: '#ffd700', margin: 0 }}>
              Payment QR Code Settings (Shown on Every Pay Button)
            </h2>
          </div>

          <form
            onSubmit={handleSaveQrSettings}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '18px',
              alignItems: 'start'
            }}
          >
            {/* QR Preview & Upload */}
            <div style={{ textAlign: 'center', background: '#0c0c0e', padding: '16px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.08)' }}>
              {qrImageUrl ? (
                <img
                  src={qrImageUrl}
                  alt="Uploaded Payment QR"
                  style={{
                    width: '180px',
                    height: '180px',
                    objectFit: 'contain',
                    background: '#fff',
                    padding: '8px',
                    borderRadius: '12px',
                    margin: '0 auto 12px',
                    display: 'block'
                  }}
                />
              ) : (
                <div style={{ padding: '40px 10px', color: '#8e8e98', fontSize: '12.5px' }}>
                  No QR Code uploaded yet
                </div>
              )}

              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: 'rgba(255, 215, 0, 0.14)',
                  border: '1px solid #ffd700',
                  color: '#ffd700',
                  padding: '9px 14px',
                  borderRadius: '12px',
                  fontSize: '12.5px',
                  fontWeight: '800',
                  cursor: 'pointer'
                }}
              >
                <Upload size={15} />
                <span>{uploadingQr ? 'Uploading QR...' : 'Upload QR Image'}</span>
                <input type="file" accept="image/*" onChange={handleQrFileUpload} style={{ display: 'none' }} />
              </label>
            </div>

            {/* UPI Details Form */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#b5b5be', marginBottom: '5px' }}>
                  UPI ID (Optional, shown with Copy button)
                </label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="e.g. offersnow@okaxis"
                  className="form-input"
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#b5b5be', marginBottom: '5px' }}>
                  Merchant / Receiver Name
                </label>
                <input
                  type="text"
                  value={merchantName}
                  onChange={(e) => setMerchantName(e.target.value)}
                  placeholder="Offers NOW"
                  className="form-input"
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', color: '#b5b5be', marginBottom: '5px' }}>
                  Payment Instructions
                </label>
                <input
                  type="text"
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  className="form-input"
                />
              </div>

              <button
                type="submit"
                disabled={savingQr}
                className="spring-btn"
                style={{
                  background: 'linear-gradient(135deg, #ffd700 0%, #f5a623 100%)',
                  color: '#000',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '12px',
                  fontWeight: '900',
                  fontSize: '14px',
                  cursor: 'pointer'
                }}
              >
                {savingQr ? 'Saving QR Settings...' : 'Save Payment QR'}
              </button>
            </div>
          </form>
        </div>

        {/* UTR Verification Queue */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {['Pending', 'Approved', 'Rejected', 'All'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveFilter(tab)}
                style={{
                  padding: '7px 14px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: '800',
                  cursor: 'pointer',
                  border: activeFilter === tab ? '1.5px solid #ffd700' : '1px solid rgba(255,255,255,0.12)',
                  background: activeFilter === tab ? 'rgba(255, 215, 0, 0.16)' : '#131317',
                  color: activeFilter === tab ? '#ffd700' : '#b5b5be'
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          <div style={{ position: 'relative', minWidth: '240px', flex: '1 1 240px', maxWidth: '340px' }}>
            <Search size={15} color="#8e8e98" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, UTR, email, phone..."
              className="form-input form-input-with-icon"
              style={{ paddingTop: '9px', paddingBottom: '9px', fontSize: '13px' }}
            />
          </div>
        </div>

        {loadingList ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#9ca3af' }}>Loading payment submissions...</div>
        ) : filteredSubmissions.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '36px 20px',
              background: '#131317',
              borderRadius: '18px',
              border: '1px solid rgba(255,255,255,0.08)',
              color: '#9ca3af'
            }}
          >
            No payment submissions in "{activeFilter}".
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {filteredSubmissions.map((item) => {
              const statusColor =
                item.status === 'Approved' ? '#22c55e' : item.status === 'Rejected' ? '#ef4444' : '#f59e0b';
              return (
                <div
                  key={item.id}
                  style={{
                    background: '#131317',
                    border: `1px solid ${item.status === 'Pending' ? 'rgba(245, 158, 11, 0.45)' : 'rgba(255,255,255,0.1)'}`,
                    borderRadius: '18px',
                    padding: '16px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', flexWrap: 'wrap' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '16px', fontWeight: '900', color: '#fff' }}>{item.customerName}</span>
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: '800',
                            padding: '2px 8px',
                            borderRadius: '8px',
                            background: 'rgba(255, 215, 0, 0.14)',
                            color: '#ffd700'
                          }}
                        >
                          {item.planType}
                        </span>
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: '800',
                            padding: '2px 8px',
                            borderRadius: '8px',
                            background: `${statusColor}22`,
                            color: statusColor
                          }}
                        >
                          {item.status}
                        </span>
                      </div>

                      <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '6px', display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Mail size={12} /> {item.customerEmail}
                        </span>
                        {item.customerPhone && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <Phone size={12} /> {item.customerPhone}
                          </span>
                        )}
                        <span>🕒 {item.createdAt ? new Date(item.createdAt).toLocaleString() : 'Just now'}</span>
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '20px', fontWeight: '950', color: '#ffd700' }}>₹{item.amount}</div>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(item.utrNumber);
                          showToast('UTR copied!');
                        }}
                        style={{
                          marginTop: '4px',
                          background: 'rgba(255,255,255,0.06)',
                          border: '1px solid rgba(255,255,255,0.12)',
                          color: '#e5e7eb',
                          borderRadius: '8px',
                          padding: '3px 8px',
                          fontSize: '11.5px',
                          fontWeight: '800',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        UTR: {item.utrNumber} <Copy size={11} />
                      </button>
                    </div>
                  </div>

                  {item.status === 'Pending' && (
                    <div style={{ display: 'flex', gap: '10px', marginTop: '14px' }}>
                      <button
                        type="button"
                        disabled={processingId === item.id}
                        onClick={() => handleSubmissionAction(item.id, 'approve')}
                        className="spring-btn"
                        style={{
                          flex: 1,
                          background: '#22c55e',
                          color: '#000',
                          border: 'none',
                          borderRadius: '12px',
                          padding: '10px',
                          fontWeight: '900',
                          fontSize: '13px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px'
                        }}
                      >
                        <CheckCircle2 size={15} /> Approve &amp; Activate
                      </button>
                      <button
                        type="button"
                        disabled={processingId === item.id}
                        onClick={() => handleSubmissionAction(item.id, 'reject')}
                        className="spring-btn"
                        style={{
                          background: 'rgba(239, 68, 68, 0.14)',
                          color: '#ef4444',
                          border: '1px solid rgba(239, 68, 68, 0.4)',
                          borderRadius: '12px',
                          padding: '10px 16px',
                          fontWeight: '800',
                          fontSize: '13px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px'
                        }}
                      >
                        <XCircle size={15} /> Reject
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

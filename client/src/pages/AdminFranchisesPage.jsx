import React, { useState } from 'react';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';
import api from '../services/api';
import {
  Briefcase,
  Search,
  ShieldCheck,
  Ban,
  CheckCircle2,
  TrendingUp,
  MapPin,
  Building,
  DollarSign,
  PlusCircle,
  X,
  Sparkles,
  CreditCard,
  FileText,
  Landmark,
  Edit2
} from 'lucide-react';

export default function AdminFranchisesPage() {
  const { franchises, toggleFranchiseStatus, addFranchise, fetchLiveAdminData, showToast } = useApp();
  const [query, setQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedFranchiseForKyc, setSelectedFranchiseForKyc] = useState(null);
  const [selectedFranchiseDetails, setSelectedFranchiseDetails] = useState(null);
  const [isEditingKyc, setIsEditingKyc] = useState(false);
  const [isSavingKyc, setIsSavingKyc] = useState(false);
  const [editForm, setEditForm] = useState({
    operatorName: '',
    zone: '',
    city: '',
    phone: '',
    aadhaar: '',
    pan: '',
    bankAccount: '',
    ifsc: '',
    bankName: ''
  });

  const openKycModal = (f) => {
    setSelectedFranchiseForKyc(f);
    setIsEditingKyc(false);
    setEditForm({
      operatorName: f.operatorName || '',
      zone: f.zone || '',
      city: f.city || 'Hyderabad',
      phone: f.phone || '',
      aadhaar: f.aadhaar || f.aadharNumber || '',
      pan: f.pan || f.panNumber || '',
      bankAccount: f.bankAccount || '',
      ifsc: f.ifsc || f.ifscCode || '',
      bankName: f.bankName || ''
    });
  };

  const handleSaveKycEdit = async (e) => {
    e.preventDefault();
    if (!selectedFranchiseForKyc) return;
    setIsSavingKyc(true);
    try {
      const res = await api.updateFranchise(selectedFranchiseForKyc.id, {
        ...editForm,
        email: selectedFranchiseForKyc.email
      });
      if (res && res.success) {
        showToast('Franchise KYC & details updated!', 'success');
        setSelectedFranchiseForKyc({
          ...selectedFranchiseForKyc,
          ...editForm,
          aadharNumber: editForm.aadhaar,
          panNumber: editForm.pan,
          ifscCode: editForm.ifsc
        });
        setIsEditingKyc(false);
        if (fetchLiveAdminData) fetchLiveAdminData();
      } else {
        showToast(res?.message || 'Failed to update franchise', 'error');
      }
    } catch (err) {
      showToast('Update error: ' + err.message, 'error');
    } finally {
      setIsSavingKyc(false);
    }
  };

  // Add Franchise Form State
  const [zone, setZone] = useState('');
  const [city, setCity] = useState('Hyderabad');
  const [operatorName, setOperatorName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [commissionCut, setCommissionCut] = useState('30%');

  // Mandatory KYC & Banking Fields
  const [aadharNumber, setAadharNumber] = useState('');
  const [panNumber, setPanNumber] = useState('');
  const [bankAccount, setBankAccount] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [bankName, setBankName] = useState('');

  const filtered = franchises.filter(f =>
    f.zone.toLowerCase().includes(query.toLowerCase()) ||
    f.operatorName.toLowerCase().includes(query.toLowerCase()) ||
    f.city.toLowerCase().includes(query.toLowerCase())
  );

  const handleCreateFranchise = async (e) => {
    e.preventDefault();
    if (!zone.trim() || !operatorName.trim() || !phone.trim()) {
      showToast('Please fill zone name, franchise operator name, and phone', 'error');
      return;
    }

    if (!aadharNumber.trim() || !panNumber.trim() || !bankAccount.trim() || !ifscCode.trim()) {
      showToast('Please provide Aadhaar, PAN, and Bank Account details for compliance', 'error');
      return;
    }

    const frcPayload = {
      zone,
      city,
      operatorName,
      phone,
      email: email || `${operatorName.toLowerCase().replace(/\s+/g, '')}@offersnow.in`,
      commissionCut: commissionCut.includes('%') ? commissionCut : `${commissionCut}%`,
      // KYC Compliance
      aadhaar: aadharNumber,
      pan: panNumber.toUpperCase(),
      bankAccount,
      ifsc: ifscCode.toUpperCase(),
      bankName: bankName || 'HDFC Bank',
      kycStatus: 'Verified'
    };

    try {
      const res = await api.postFranchise(frcPayload);
      if (!res?.success) {
        showToast(res?.message || 'Failed to save franchise to database', 'error');
        return;
      }

      addFranchise({
        ...frcPayload,
        aadharNumber,
        panNumber: panNumber.toUpperCase(),
        ifscCode: ifscCode.toUpperCase()
      });

      showToast(`Franchise Zone "${zone}" allocated to ${operatorName} with KYC verified!`);
      setShowAddModal(false);

      // Reset Form
      setZone('');
      setOperatorName('');
      setPhone('');
      setEmail('');
      setAadharNumber('');
      setPanNumber('');
      setBankAccount('');
      setIfscCode('');
      setBankName('');
    } catch (err) {
      showToast(err.message || 'Network error allocating franchise', 'error');
    }
  };

  return (
    <div style={{ paddingBottom: '90px' }}>
      <Header
        title="Manage Franchises"
        showBack={false}
        showNotifications={false}
        rightAction={
          <button
            onClick={() => setShowAddModal(true)}
            className="spring-btn"
            style={{
              background: 'linear-gradient(180deg, #ffde59 0%, #f4b400 100%)',
              color: '#000000',
              border: 'none',
              borderRadius: '20px',
              padding: '6px 12px',
              fontSize: '11px',
              fontWeight: '900',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(244, 180, 0, 0.4)'
            }}
          >
            <PlusCircle size={14} />
            + Add Franchise
          </button>
        }
      />

      <div style={{ padding: '16px 18px' }}>
        {/* Banner with Add Franchise Button */}
        <div
          style={{
            background: 'linear-gradient(135deg, #241c08 0%, #151518 100%)',
            border: '1.5px solid rgba(255, 215, 0, 0.3)',
            borderRadius: '16px',
            padding: '14px 16px',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div>
            <div style={{ fontSize: '14px', fontWeight: '900', color: '#fff' }}>Territory Franchise Network</div>
            <div style={{ fontSize: '11px', color: '#ffd700' }}>{franchises.length} Exclusive city zones with KYC compliance</div>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="spring-btn"
            style={{
              background: '#ffd700',
              color: '#000',
              border: 'none',
              borderRadius: '16px',
              padding: '6px 14px',
              fontSize: '12px',
              fontWeight: '900',
              cursor: 'pointer'
            }}
          >
            + Allocate Zone
          </button>
        </div>

        {/* Search */}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
          <Search size={16} color="#ffd700" style={{ position: 'absolute', left: '14px' }} />
          <input
            type="text"
            className="form-input"
            placeholder="Search franchises by zone, operator, city..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ paddingLeft: '40px' }}
          />
        </div>

        {/* Franchise Zone Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {filtered.map((item, idx) => {
            const isActive = item.status === 'Active';
            return (
              <div
                key={item.id}
                className="spring-card cascade-item"
                style={{
                  background: '#151518',
                  borderRadius: '18px',
                  border: isActive ? '1.5px solid rgba(255, 215, 0, 0.3)' : '1.5px solid #ef4444',
                  padding: '16px',
                  animationDelay: `${Math.min(idx * 50, 300)}ms`
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <div style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '12px',
                      backgroundColor: 'rgba(255, 215, 0, 0.12)',
                      border: '1px solid rgba(255, 215, 0, 0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#ffd700'
                    }}>
                      <Briefcase size={22} />
                    </div>
                    <div>
                      <h4 style={{ fontSize: '15px', fontWeight: '900', color: '#fff' }}>
                        {item.zone}
                      </h4>
                      <p style={{ fontSize: '12px', color: '#aaa', marginTop: '2px' }}>
                        Head: <strong style={{ color: '#fff' }}>{item.operatorName}</strong> • 📍 {item.city}
                      </p>
                      <p style={{ fontSize: '11px', color: '#ffd700', marginTop: '2px', fontWeight: '700' }}>
                        📞 {item.phone} • Cut: {item.commissionCut}
                      </p>
                    </div>
                  </div>

                  <span style={{
                    fontSize: '10px',
                    fontWeight: '800',
                    backgroundColor: isActive ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                    color: isActive ? '#22c55e' : '#ef4444',
                    padding: '3px 8px',
                    borderRadius: '10px',
                    border: `1px solid ${isActive ? '#22c55e' : '#ef4444'}`
                  }}>
                    {item.status}
                  </span>
                </div>

                {/* KYC & Compliance Verification Pill */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  margin: '12px 0 6px',
                  padding: '8px 12px',
                  borderRadius: '10px',
                  background: 'rgba(255, 215, 0, 0.06)',
                  border: '1px solid rgba(255, 215, 0, 0.2)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#ffd700' }}>
                    <ShieldCheck size={14} color="#22c55e" />
                    <span>Aadhaar, PAN & Bank Details:</span>
                    <strong style={{ color: '#22c55e' }}>{item.kycStatus || 'Verified'}</strong>
                  </div>
                  <button
                    onClick={() => openKycModal(item)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#ffd700',
                      fontSize: '11px',
                      fontWeight: '800',
                      cursor: 'pointer',
                      textDecoration: 'underline'
                    }}
                  >
                    View KYC
                  </button>
                </div>

                {/* Metrics */}
                <div
                  onClick={() => setSelectedFranchiseDetails(item)}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '10px',
                    margin: '10px 0',
                    background: '#0d0d10',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    border: '1px solid rgba(255, 215, 0, 0.18)',
                    cursor: 'pointer'
                  }}
                >
                  <div>
                    <div style={{ fontSize: '10px', color: '#888' }}>Stores Onboarded</div>
                    <div style={{ fontSize: '15px', fontWeight: '900', color: '#fff', marginTop: '2px' }}>
                      {item.registeredStores} Stores
                    </div>
                    <div style={{ fontSize: '9.5px', color: '#ffd700', marginTop: '2px' }}>
                      View details &gt;
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '10px', color: '#888' }}>Monthly Earnings</div>
                    <div style={{ fontSize: '15px', fontWeight: '900', color: '#ffd700', marginTop: '2px' }}>
                      {item.monthlyEarnings}
                    </div>
                    <div style={{ fontSize: '9.5px', color: '#22c55e', marginTop: '2px' }}>
                      {item.settledAmount > 0 ? `Settled: ₹${item.settledAmount.toLocaleString()}` : '30% Direct Cut'}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: '8px',
                  borderTop: '1px solid rgba(255, 255, 255, 0.06)'
                }}>
                  <span style={{ fontSize: '11px', color: '#aaa' }}>
                    Payout: <strong style={{ color: '#22c55e' }}>{item.payoutStatus}</strong>
                  </span>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {item.pendingPayout > 0 && (
                      <button
                        onClick={async () => {
                          const res = await api.settleFranchisePayout(item.id, {
                            amount: item.pendingPayout,
                            email: item.email,
                            operatorName: item.operatorName
                          });
                          if (res && res.success) {
                            showToast(res.message, 'success');
                            if (fetchLiveAdminData) fetchLiveAdminData();
                          } else {
                            showToast(res?.message || 'Failed to settle payout', 'error');
                          }
                        }}
                        className="spring-btn"
                        style={{
                          background: 'linear-gradient(180deg, #ffde59 0%, #f4b400 100%)',
                          color: '#000',
                          border: 'none',
                          borderRadius: '12px',
                          padding: '5px 12px',
                          fontSize: '11px',
                          fontWeight: '900',
                          cursor: 'pointer'
                        }}
                      >
                        Settle ₹{item.pendingPayout.toLocaleString()}
                      </button>
                    )}
                    <button
                      onClick={() => toggleFranchiseStatus(item.id)}
                      className="spring-btn"
                      style={{
                        background: isActive ? 'rgba(239, 68, 68, 0.12)' : 'rgba(34, 197, 94, 0.12)',
                        color: isActive ? '#ef4444' : '#22c55e',
                        border: isActive ? '1px solid #ef4444' : '1px solid #22c55e',
                        borderRadius: '12px',
                        padding: '5px 12px',
                        fontSize: '11px',
                        fontWeight: '800',
                        cursor: 'pointer'
                      }}
                    >
                      {isActive ? 'Suspend Franchise' : 'Reactivate Franchise'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* View KYC Details Modal */}
      {/* Franchise Details & Onboarded Stores Modal */}
      {selectedFranchiseDetails && (
        <div
          onClick={() => setSelectedFranchiseDetails(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99999,
            backgroundColor: 'rgba(0,0,0,0.85)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#151518',
              border: '1.5px solid #ffd700',
              borderRadius: '24px',
              padding: '20px',
              width: '100%',
              maxWidth: '420px',
              maxHeight: '85vh',
              overflowY: 'auto',
              boxShadow: '0 0 35px rgba(255, 215, 0, 0.3)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div>
                <h3 style={{ fontSize: '17px', fontWeight: '950', color: '#fff' }}>
                  {selectedFranchiseDetails.zone}
                </h3>
                <div style={{ fontSize: '11.5px', color: '#ffd700', fontWeight: '700' }}>
                  {selectedFranchiseDetails.operatorName} • {selectedFranchiseDetails.email}
                </div>
              </div>
              <button
                onClick={() => setSelectedFranchiseDetails(null)}
                style={{ background: 'transparent', border: 'none', color: '#aaa', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '8px',
              marginBottom: '16px'
            }}>
              <div style={{ background: '#0d0d10', padding: '10px', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '10px', color: '#888' }}>STORES</div>
                <div style={{ fontSize: '16px', fontWeight: '900', color: '#fff' }}>
                  {selectedFranchiseDetails.registeredStores}
                </div>
              </div>
              <div style={{ background: '#0d0d10', padding: '10px', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '10px', color: '#888' }}>EARNINGS</div>
                <div style={{ fontSize: '15px', fontWeight: '900', color: '#ffd700' }}>
                  {selectedFranchiseDetails.monthlyEarnings}
                </div>
              </div>
              <div style={{ background: '#0d0d10', padding: '10px', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '10px', color: '#888' }}>PENDING</div>
                <div style={{ fontSize: '15px', fontWeight: '900', color: '#22c55e' }}>
                  ₹{(selectedFranchiseDetails.pendingPayout || 0).toLocaleString()}
                </div>
              </div>
            </div>

            <div style={{ fontSize: '12px', fontWeight: '900', color: '#ffd700', marginBottom: '8px' }}>
              Onboarded Shops ({selectedFranchiseDetails.onboardedStoresList?.length || 0})
            </div>

            {selectedFranchiseDetails.onboardedStoresList && selectedFranchiseDetails.onboardedStoresList.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {selectedFranchiseDetails.onboardedStoresList.map((st, i) => (
                  <div
                    key={st.id || i}
                    style={{
                      background: '#0d0d10',
                      border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: '12px',
                      padding: '10px 12px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: '800', color: '#fff' }}>{st.businessName}</div>
                      <div style={{ fontSize: '10.5px', color: '#888' }}>
                        {st.owner} • {st.category} • {st.phone}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{
                        fontSize: '10px',
                        fontWeight: '800',
                        color: '#22c55e',
                        background: 'rgba(34, 197, 94, 0.12)',
                        padding: '2px 7px',
                        borderRadius: '8px'
                      }}>
                        +₹150 Cut
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ padding: '18px', textAlign: 'center', background: '#0d0d10', borderRadius: '12px', fontSize: '12px', color: '#888' }}>
                No shops onboarded by this franchise yet.
              </div>
            )}

            <button
              onClick={() => setSelectedFranchiseDetails(null)}
              style={{
                marginTop: '14px',
                width: '100%',
                background: '#ffd700',
                color: '#000',
                fontWeight: '900',
                padding: '10px',
                borderRadius: '14px',
                border: 'none',
                fontSize: '13px',
                cursor: 'pointer'
              }}
            >
              Close Details
            </button>
          </div>
        </div>
      )}

      {selectedFranchiseForKyc && (
        <div
          onClick={() => setSelectedFranchiseForKyc(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99999,
            backgroundColor: 'rgba(0,0,0,0.85)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#16161a',
              border: '1.5px solid #ffd700',
              borderRadius: '24px',
              padding: '24px 20px',
              width: '100%',
              maxWidth: '380px',
              boxShadow: '0 0 35px rgba(255, 215, 0, 0.35)',
              animation: 'cascadeIn 0.3s ease-out'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShieldCheck size={22} color="#22c55e" />
                <h3 style={{ fontSize: '17px', fontWeight: '900', color: '#fff' }}>
                  {isEditingKyc ? 'Edit Franchise KYC' : 'Verified KYC Profile'}
                </h3>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {!isEditingKyc && (
                  <button
                    type="button"
                    onClick={() => setIsEditingKyc(true)}
                    style={{
                      background: 'rgba(255, 215, 0, 0.14)',
                      border: '1px solid #ffd700',
                      color: '#ffd700',
                      borderRadius: '10px',
                      padding: '4px 10px',
                      fontSize: '11px',
                      fontWeight: '800',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <Edit2 size={12} />
                    <span>Edit</span>
                  </button>
                )}
                <button
                  onClick={() => {
                    setSelectedFranchiseForKyc(null);
                    setIsEditingKyc(false);
                  }}
                  style={{ background: 'transparent', border: 'none', color: '#aaa', cursor: 'pointer' }}
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {isEditingKyc ? (
              <form onSubmit={handleSaveKycEdit} style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '68vh', overflowY: 'auto' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Operator Name"
                  value={editForm.operatorName}
                  onChange={(e) => setEditForm({ ...editForm, operatorName: e.target.value })}
                  required
                />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Zone"
                    value={editForm.zone}
                    onChange={(e) => setEditForm({ ...editForm, zone: e.target.value })}
                  />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="City"
                    value={editForm.city}
                    onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                  />
                </div>
                <input
                  type="tel"
                  className="form-input"
                  placeholder="Phone Number"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Aadhaar Number"
                    value={editForm.aadhaar}
                    onChange={(e) => setEditForm({ ...editForm, aadhaar: e.target.value })}
                  />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="PAN Number"
                    value={editForm.pan}
                    onChange={(e) => setEditForm({ ...editForm, pan: e.target.value.toUpperCase() })}
                  />
                </div>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Bank Account Number"
                  value={editForm.bankAccount}
                  onChange={(e) => setEditForm({ ...editForm, bankAccount: e.target.value })}
                />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="IFSC Code"
                    value={editForm.ifsc}
                    onChange={(e) => setEditForm({ ...editForm, ifsc: e.target.value.toUpperCase() })}
                  />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Bank Name"
                    value={editForm.bankName}
                    onChange={(e) => setEditForm({ ...editForm, bankName: e.target.value })}
                  />
                </div>

                <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                  <button
                    type="button"
                    onClick={() => setIsEditingKyc(false)}
                    style={{
                      flex: 1,
                      background: '#1a1a20',
                      color: '#fff',
                      fontWeight: '800',
                      padding: '10px',
                      borderRadius: '14px',
                      border: '1px solid rgba(255,255,255,0.12)',
                      fontSize: '12.5px',
                      cursor: 'pointer'
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingKyc}
                    style={{
                      flex: 2,
                      background: '#ffd700',
                      color: '#000',
                      fontWeight: '900',
                      padding: '10px',
                      borderRadius: '14px',
                      border: 'none',
                      fontSize: '13px',
                      cursor: 'pointer'
                    }}
                  >
                    {isSavingKyc ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ background: '#0d0d10', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                <div style={{ fontSize: '11px', color: '#888' }}>Franchise Operator</div>
                <div style={{ fontSize: '14px', fontWeight: '800', color: '#fff', marginTop: '2px' }}>
                  {selectedFranchiseForKyc.operatorName}
                </div>
                <div style={{ fontSize: '12px', color: '#ffd700', marginTop: '1px' }}>
                  {selectedFranchiseForKyc.zone}
                </div>
              </div>

              <div style={{ background: '#0d0d10', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#ffd700', fontWeight: '700' }}>
                  <CreditCard size={14} /> Aadhaar Card
                </div>
                <div style={{ fontSize: '13px', fontWeight: '800', color: '#fff', marginTop: '4px', letterSpacing: '1px' }}>
                  {selectedFranchiseForKyc.aadhaar || selectedFranchiseForKyc.aadharNumber || 'Not Provided'}
                </div>
              </div>

              <div style={{ background: '#0d0d10', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#ffd700', fontWeight: '700' }}>
                  <FileText size={14} /> PAN Card
                </div>
                <div style={{ fontSize: '13px', fontWeight: '800', color: '#fff', marginTop: '4px', letterSpacing: '1px' }}>
                  {selectedFranchiseForKyc.pan || selectedFranchiseForKyc.panNumber || 'Not Provided'}
                </div>
              </div>

              <div style={{ background: '#0d0d10', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#ffd700', fontWeight: '700' }}>
                  <Landmark size={14} /> Bank Payout Account
                </div>
                <div style={{ fontSize: '13px', fontWeight: '800', color: '#fff', marginTop: '4px' }}>
                  A/C: {selectedFranchiseForKyc.bankAccount || 'Not Provided'}
                </div>
                <div style={{ fontSize: '11px', color: '#aaa', marginTop: '2px' }}>
                  IFSC: <strong style={{ color: '#fff' }}>{selectedFranchiseForKyc.ifsc || selectedFranchiseForKyc.ifscCode || 'N/A'}</strong> • {selectedFranchiseForKyc.bankName || 'Bank'}
                </div>
              </div>

              <button
                onClick={() => setSelectedFranchiseForKyc(null)}
                style={{
                  marginTop: '8px',
                  width: '100%',
                  background: '#ffd700',
                  color: '#000',
                  fontWeight: '900',
                  padding: '10px',
                  borderRadius: '16px',
                  border: 'none',
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                Close KYC Viewer
              </button>
            </div>
            )}
          </div>
        </div>
      )}

      {/* Add New Franchise Modal */}
      {showAddModal && (
        <div
          onClick={() => setShowAddModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99999,
            backgroundColor: 'rgba(0,0,0,0.85)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#16161a',
              border: '1.5px solid #ffd700',
              borderRadius: '24px',
              padding: '24px 20px',
              width: '100%',
              maxWidth: '430px',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 0 35px rgba(255, 215, 0, 0.35)',
              animation: 'cascadeIn 0.3s ease-out'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Briefcase size={22} color="#ffd700" />
                <h3 style={{ fontSize: '18px', fontWeight: '900', color: '#fff' }}>Allocate Franchise Zone</h3>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                style={{ background: 'transparent', border: 'none', color: '#aaa', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateFranchise} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {/* Basic Operator Details */}
              <div>
                <label style={{ fontSize: '12px', color: '#ccc', fontWeight: '700' }}>Zone / Territory Title *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Zone #05: Madhapur & Hitec City"
                  value={zone}
                  onChange={(e) => setZone(e.target.value)}
                  style={{ marginTop: '5px' }}
                  required
                />
              </div>

              <div>
                <label style={{ fontSize: '12px', color: '#ccc', fontWeight: '700' }}>Operator / Head Full Name *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. K. V. Raman"
                  value={operatorName}
                  onChange={(e) => setOperatorName(e.target.value)}
                  style={{ marginTop: '5px' }}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '12px', color: '#ccc', fontWeight: '700' }}>Phone / Mobile *</label>
                  <input
                    type="tel"
                    className="form-input"
                    placeholder="+91 98480 00000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    style={{ marginTop: '5px' }}
                    required
                  />
                </div>
                <div>
                  <label style={{ fontSize: '12px', color: '#ccc', fontWeight: '700' }}>City Allocation</label>
                  <select
                    className="form-input"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    style={{ marginTop: '5px' }}
                  >
                    <option value="Hyderabad">Hyderabad</option>
                    <option value="Bengaluru">Bengaluru</option>
                    <option value="Mumbai">Mumbai</option>
                    <option value="Delhi NCR">Delhi NCR</option>
                    <option value="Chennai">Chennai</option>
                  </select>
                </div>
              </div>

              {/* KYC & Identity Section */}
              <div style={{
                marginTop: '4px',
                paddingTop: '10px',
                borderTop: '1px solid rgba(255, 215, 0, 0.2)'
              }}>
                <div style={{ fontSize: '13px', fontWeight: '800', color: '#ffd700', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <ShieldCheck size={16} color="#22c55e" />
                  Operator KYC & Identity Verification
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div>
                    <label style={{ fontSize: '11px', color: '#ccc', fontWeight: '700' }}>Aadhaar No. (12 Digits) *</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="1234 5678 9012"
                      value={aadharNumber}
                      onChange={(e) => setAadharNumber(e.target.value)}
                      style={{ marginTop: '5px', fontSize: '12px' }}
                      maxLength={14}
                      required
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '11px', color: '#ccc', fontWeight: '700' }}>PAN Card (10 Digits) *</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="ABCDE1234F"
                      value={panNumber}
                      onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
                      style={{ marginTop: '5px', fontSize: '12px', textTransform: 'uppercase' }}
                      maxLength={10}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Bank Account Details */}
              <div style={{
                marginTop: '4px',
                paddingTop: '10px',
                borderTop: '1px solid rgba(255, 215, 0, 0.2)'
              }}>
                <div style={{ fontSize: '13px', fontWeight: '800', color: '#ffd700', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Landmark size={16} color="#ffd700" />
                  Bank Account (For Automated Direct Payouts)
                </div>

                <div>
                  <label style={{ fontSize: '11px', color: '#ccc', fontWeight: '700' }}>Bank Account Number *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Account Number (e.g. 50100234567890)"
                    value={bankAccount}
                    onChange={(e) => setBankAccount(e.target.value)}
                    style={{ marginTop: '5px', fontSize: '12px' }}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '8px' }}>
                  <div>
                    <label style={{ fontSize: '11px', color: '#ccc', fontWeight: '700' }}>IFSC Code *</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="HDFC0001234"
                      value={ifscCode}
                      onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                      style={{ marginTop: '5px', fontSize: '12px', textTransform: 'uppercase' }}
                      maxLength={11}
                      required
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '11px', color: '#ccc', fontWeight: '700' }}>Bank Name</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. HDFC / SBI / ICICI"
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      style={{ marginTop: '5px', fontSize: '12px' }}
                    />
                  </div>
                </div>
              </div>

              <div style={{
                background: 'rgba(255, 215, 0, 0.08)',
                border: '1px solid rgba(255, 215, 0, 0.25)',
                borderRadius: '12px',
                padding: '10px 14px',
                fontSize: '11px',
                color: '#ffd700',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginTop: '6px'
              }}>
                <Sparkles size={16} />
                <span>All payout transfers (30% recurring merchant commissions) are directly deposited to this verified bank account.</span>
              </div>

              <button
                type="submit"
                className="spring-btn"
                style={{
                  marginTop: '10px',
                  width: '100%',
                  background: 'linear-gradient(180deg, #ffde59 0%, #f4b400 100%)',
                  color: '#000',
                  fontWeight: '900',
                  padding: '12px',
                  borderRadius: '20px',
                  border: 'none',
                  fontSize: '14px',
                  cursor: 'pointer'
                }}
              >
                Confirm KYC & Allocate Franchise Zone
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

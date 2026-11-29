import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';
import api from '../services/api';
import {
  FileText,
  Download,
  Calendar,
  DollarSign,
  TrendingUp,
  FileCheck2,
  Building,
  CheckCircle2,
  Store
} from 'lucide-react';

export default function FranchiseReportsPage() {
  const { user, showToast } = useApp();
  const [merchants, setMerchants] = useState([]);

  useEffect(() => {
    const fetchMerchants = async () => {
      if (user?.email) {
        try {
          const list = await api.getMerchants(user.email);
          if (Array.isArray(list)) setMerchants(list);
        } catch (e) {}
      }
    };
    fetchMerchants();
  }, [user]);

  const shopCount = merchants.length;
  const currentEarnings = shopCount * 150;
  const tdsDeduction = Math.round(currentEarnings * 0.05);
  const netPayout = currentEarnings - tdsDeduction;

  const reportsList = [
    {
      id: 'REP-CURR-2026',
      title: 'Current Cycle Payout Statement - November 2026',
      period: '01 Nov 2026 - Present',
      amount: `₹${currentEarnings.toLocaleString()}`,
      status: currentEarnings > 0 ? 'Ready for Transfer' : 'Cycle Active',
      tax: `TDS (5%): ₹${tdsDeduction.toLocaleString()} | Net: ₹${netPayout.toLocaleString()}`,
      date: 'Today',
      shopsCount: shopCount
    }
  ];

  const handleDownload = (rep) => {
    showToast(`Downloading official GST statement for ${rep.title}...`, 'info');
  };

  return (
    <div style={{ paddingBottom: '90px' }}>
      <Header title="Franchise Reports" showBack={true} showNotifications={false} />

      <div style={{ padding: '16px 18px' }}>
        {/* Territory Header Banner */}
        <div style={{
          background: 'linear-gradient(135deg, #201c0c 0%, #131317 100%)',
          borderRadius: '16px',
          border: '1.5px solid #ffd700',
          padding: '16px',
          marginBottom: '20px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: '12px', color: '#ffd700', fontWeight: '800', textTransform: 'uppercase' }}>
                Official Financial Statement
              </div>
              <div style={{ fontSize: '20px', fontWeight: '950', color: '#fff', marginTop: '2px' }}>
                Tax & Payout Ledger
              </div>
              <div style={{ fontSize: '11px', color: '#aaa', marginTop: '4px' }}>
                Franchise Partner: {user?.name || user?.email} • Verified Payout Account
              </div>
            </div>
            <div style={{
              background: 'rgba(34, 197, 94, 0.2)',
              color: '#22c55e',
              border: '1px solid #22c55e',
              borderRadius: '20px',
              padding: '4px 10px',
              fontSize: '11px',
              fontWeight: '800'
            }}>
              ● Direct Deposit Active
            </div>
          </div>
        </div>

        <h3 style={{ fontSize: '14px', fontWeight: '800', color: '#ffd700', marginBottom: '12px' }}>
          Monthly Statements & GST Invoices
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {reportsList.map((rep) => (
            <div
              key={rep.id}
              style={{
                background: '#151518',
                borderRadius: '16px',
                border: '1px solid rgba(255, 215, 0, 0.25)',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontSize: '10px', color: '#ffd700', fontWeight: '800' }}>
                    {rep.id}
                  </div>
                  <h4 style={{ fontSize: '15px', fontWeight: '800', color: '#fff', marginTop: '2px' }}>
                    {rep.title}
                  </h4>
                  <div style={{ fontSize: '11px', color: '#888', marginTop: '2px' }}>
                    {rep.period}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '18px', fontWeight: '950', color: '#ffd700' }}>
                    {rep.amount}
                  </div>
                  <span style={{
                    fontSize: '10px',
                    color: '#22c55e',
                    backgroundColor: 'rgba(34, 197, 94, 0.15)',
                    padding: '2px 8px',
                    borderRadius: '10px',
                    fontWeight: '700'
                  }}>
                    {rep.status}
                  </span>
                </div>
              </div>

              <div style={{
                background: '#0e0e12',
                borderRadius: '10px',
                padding: '8px 12px',
                fontSize: '11px',
                color: '#aaa',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span>{rep.tax}</span>
                <span style={{ color: '#666' }}>{rep.date}</span>
              </div>

              <button
                onClick={() => handleDownload(rep)}
                style={{
                  width: '100%',
                  background: 'rgba(255, 215, 0, 0.12)',
                  color: '#ffd700',
                  border: '1px solid rgba(255, 215, 0, 0.4)',
                  borderRadius: '20px',
                  padding: '9px',
                  fontSize: '12px',
                  fontWeight: '800',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  cursor: 'pointer'
                }}
              >
                <Download size={14} />
                Download PDF Statement & GST Invoice
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

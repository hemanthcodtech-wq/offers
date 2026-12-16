import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText } from 'lucide-react';

export default function TermsOfServicePage() {
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0c0c0e', color: '#f5f5f7', padding: '24px 20px 80px' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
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

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
          <FileText size={28} color="#ffd700" />
          <h1 style={{ fontSize: '28px', fontWeight: '700', margin: 0, color: '#ffd700' }}>Terms of Service</h1>
        </div>
        <p style={{ color: '#9ca3af', fontSize: '14px', marginBottom: '28px' }}>
          Last updated: December 2026
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', lineHeight: 1.7, color: '#d1d5db' }}>
          <section>
            <h2 style={{ color: '#ffffff', fontSize: '18px', marginBottom: '8px' }}>1. Acceptance of Terms</h2>
            <p>
              By accessing or using Offers NOW, you agree to be bound by these Terms of Service and our Privacy Policy.
              If you do not agree, please do not use the service.
            </p>
          </section>

          <section>
            <h2 style={{ color: '#ffffff', fontSize: '18px', marginBottom: '8px' }}>2. User Accounts</h2>
            <p>
              You are responsible for maintaining the confidentiality of your account credentials and for all activities
              that occur under your account. You must provide accurate information during registration.
            </p>
          </section>

          <section>
            <h2 style={{ color: '#ffffff', fontSize: '18px', marginBottom: '8px' }}>3. Offers &amp; Merchants</h2>
            <p>
              Offers listed on Offers NOW are provided by independent merchants. Merchants are solely responsible for
              honoring their listed discounts, terms, and availability.
            </p>
          </section>

          <section>
            <h2 style={{ color: '#ffffff', fontSize: '18px', marginBottom: '8px' }}>4. Account Termination</h2>
            <p>
              We reserve the right to suspend or terminate accounts that violate these terms. You may delete your
              account at any time via the{' '}
              <a href="/delete-account" style={{ color: '#ffd700', textDecoration: 'underline' }}>
                Account Deletion page
              </a>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

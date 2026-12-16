import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Shield } from 'lucide-react';

export default function PrivacyPolicyPage() {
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
          <Shield size={28} color="#ffd700" />
          <h1 style={{ fontSize: '28px', fontWeight: '700', margin: 0, color: '#ffd700' }}>Privacy Policy</h1>
        </div>
        <p style={{ color: '#9ca3af', fontSize: '14px', marginBottom: '28px' }}>
          Last updated: December 2026
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', lineHeight: 1.7, color: '#d1d5db' }}>
          <section>
            <h2 style={{ color: '#ffffff', fontSize: '18px', marginBottom: '8px' }}>1. Information We Collect</h2>
            <p>
              Offers NOW collects information you provide directly when creating an account, such as your name,
              email address, phone number, selected area/city, and business details (if you register as a merchant or franchise).
              We also collect location data (with your permission) to show nearby offers on the map.
            </p>
          </section>

          <section>
            <h2 style={{ color: '#ffffff', fontSize: '18px', marginBottom: '8px' }}>2. How We Use Your Information</h2>
            <p>
              We use your information to provide and personalize local offers, manage your account, process merchant
              subscriptions, send relevant notifications, and improve app performance and security.
            </p>
          </section>

          <section>
            <h2 style={{ color: '#ffffff', fontSize: '18px', marginBottom: '8px' }}>3. Data Sharing &amp; Security</h2>
            <p>
              We do not sell your personal information. We only share data with trusted service providers (such as
              hosting, maps, and payment processors) required to operate Offers NOW, or when required by law.
            </p>
          </section>

          <section>
            <h2 style={{ color: '#ffffff', fontSize: '18px', marginBottom: '8px' }}>4. Account Deletion &amp; Your Rights</h2>
            <p>
              You may request deletion of your account and associated personal data at any time from your Profile
              settings or by visiting our{' '}
              <a href="/delete-account" style={{ color: '#ffd700', textDecoration: 'underline' }}>
                Account Deletion page
              </a>.
            </p>
          </section>

          <section>
            <h2 style={{ color: '#ffffff', fontSize: '18px', marginBottom: '8px' }}>5. Contact Us</h2>
            <p>
              If you have questions about this Privacy Policy, please contact us at{' '}
              <a href="mailto:support@offersnow.app" style={{ color: '#ffd700' }}>support@offersnow.app</a>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

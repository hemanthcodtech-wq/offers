import React, { useState } from 'react';
import Header from '../components/Header';
import { HelpCircle, MessageSquare, Phone, Mail, ChevronDown, ChevronUp } from 'lucide-react';

export default function HelpSupportPage() {
  const [openFaq, setOpenFaq] = useState(0);

  const faqs = [
    {
      q: 'How do I redeem an offer in-store?',
      a: 'Simply show the Offers NOW digital coupon or store deal on your phone to the merchant counter before bill settlement.'
    },
    {
      q: 'What is the ₹9 / Month Ad-Free Plan?',
      a: 'The ₹9 plan removes all banner and popup advertisements across the app and provides fast-track priority redemptions.'
    },
    {
      q: 'How can a local store post deals?',
      a: 'Stores can navigate to the Business Panel and activate the Merchant Pass for ₹499/Month to publish live offers.'
    },
    {
      q: 'How do I become an Area Franchise?',
      a: 'Area Franchise partners acquire exclusive territorial rights to register local shops and earn commission on every active listing and direct ad.'
    }
  ];

  return (
    <div style={{ paddingBottom: '90px' }}>
      <Header title="Help & Support" showBack={true} showNotifications={false} />

      <div className="desktop-page-container" style={{ maxWidth: '850px' }}>
        {/* Hero Header Banner */}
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
              <HelpCircle size={26} strokeWidth={2.3} />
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
                <span>Customer Care & FAQs</span>
                <span style={{
                  fontSize: '11px',
                  fontWeight: '800',
                  color: '#22c55e',
                  backgroundColor: 'rgba(34, 197, 94, 0.12)',
                  border: '1px solid rgba(34, 197, 94, 0.3)',
                  padding: '2px 8px',
                  borderRadius: '12px'
                }}>
                  ● 24/7 Active
                </span>
              </div>
              <div style={{ fontSize: '13px', color: '#c4c4cc', marginTop: '4px', lineHeight: '1.4' }}>
                Instant assistance with redeeming coupons, shop listings, and franchise verification
              </div>
            </div>
          </div>
        </div>

        {/* Contact Us Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '12px',
          marginBottom: '24px'
        }}>
          <div
            onClick={() => window.location.href = 'tel:+919876543210'}
            className="spring-card"
            style={{
              background: 'radial-gradient(circle at 50% 0%, rgba(255, 215, 0, 0.12) 0%, #131317 70%)',
              border: '1.5px solid rgba(255, 215, 0, 0.35)',
              borderRadius: '18px',
              padding: '18px 16px',
              textAlign: 'center',
              cursor: 'pointer',
              boxShadow: '0 6px 20px rgba(0, 0, 0, 0.5)'
            }}
          >
            <Phone size={26} color="#ffd700" style={{ margin: '0 auto 8px' }} />
            <div style={{ fontSize: '14px', fontWeight: '900', color: '#fff' }}>Toll Free Call</div>
            <div style={{ fontSize: '12px', color: '#ffd700', fontWeight: '700', marginTop: '2px' }}>1800-OFFERS-NOW</div>
          </div>

          <div
            onClick={() => window.location.href = 'mailto:support@offersnow.in'}
            className="spring-card"
            style={{
              background: 'radial-gradient(circle at 50% 0%, rgba(255, 215, 0, 0.12) 0%, #131317 70%)',
              border: '1.5px solid rgba(255, 215, 0, 0.35)',
              borderRadius: '18px',
              padding: '18px 16px',
              textAlign: 'center',
              cursor: 'pointer',
              boxShadow: '0 6px 20px rgba(0, 0, 0, 0.5)'
            }}
          >
            <Mail size={26} color="#ffd700" style={{ margin: '0 auto 8px' }} />
            <div style={{ fontSize: '14px', fontWeight: '900', color: '#fff' }}>Email Support</div>
            <div style={{ fontSize: '12px', color: '#ffd700', fontWeight: '700', marginTop: '2px' }}>support@offersnow.in</div>
          </div>
        </div>

        <h3 style={{ fontSize: '15px', fontWeight: '800', color: '#ffd700', marginBottom: '12px' }}>
          Frequently Asked Questions
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {faqs.map((faq, i) => {
            const isOpen = openFaq === i;
            return (
              <div
                key={i}
                onClick={() => setOpenFaq(isOpen ? -1 : i)}
                style={{
                  background: '#151518',
                  border: isOpen ? '1px solid #ffd700' : '1px solid rgba(255,255,255,0.06)',
                  borderRadius: '14px',
                  padding: '14px 16px',
                  cursor: 'pointer'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '13px', fontWeight: '700', color: isOpen ? '#ffd700' : '#fff' }}>
                    {faq.q}
                  </span>
                  {isOpen ? <ChevronUp size={16} color="#ffd700" /> : <ChevronDown size={16} color="#888" />}
                </div>
                {isOpen && (
                  <p style={{ fontSize: '12px', color: '#a0a0a0', marginTop: '8px', lineHeight: '1.5' }}>
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';
import { MapPin, Check, Search, Sparkles, Store, Building2, ChevronRight, X } from 'lucide-react';

export default function ChangeAreaPage() {
  const navigate = useNavigate();
  const { selectedCity, setSelectedCity, offers, showToast } = useApp();
  const [citySearch, setCitySearch] = useState('');

  // Dynamically calculate live offer counts per city based on active offers in database
  const getCityDealCount = (cityName) => {
    const matching = offers.filter(o => 
      (o.location && o.location.toLowerCase().includes(cityName.toLowerCase())) ||
      (cityName === 'Hyderabad' && (!o.location || o.location.toLowerCase().includes('hyderabad')))
    );
    return matching.length > 0 ? `${matching.length} Live Deals` : '20+ Verified Deals';
  };

  const cities = [
    { 
      name: 'Hyderabad', 
      state: 'Telangana',
      activeOffers: getCityDealCount('Hyderabad'), 
      zones: 'Ameerpet, Kukatpally, Banjara Hills, Gachibowli, Dilsukhnagar, Madhapur',
      popular: true
    },
    { 
      name: 'Bengaluru', 
      state: 'Karnataka',
      activeOffers: getCityDealCount('Bengaluru'), 
      zones: 'Indiranagar, Koramangala, Whitefield, HSR Layout, Jayanagar',
      popular: true
    },
    { 
      name: 'Mumbai', 
      state: 'Maharashtra',
      activeOffers: getCityDealCount('Mumbai'), 
      zones: 'Bandra West, Andheri East, Powai, Juhu, Thane, Colaba',
      popular: true
    },
    { 
      name: 'Delhi NCR', 
      state: 'Delhi / NCR',
      activeOffers: getCityDealCount('Delhi'), 
      zones: 'Connaught Place, Gurgaon CyberHub, Noida Sec 18, Saket, Karol Bagh',
      popular: true
    },
    { 
      name: 'Chennai', 
      state: 'Tamil Nadu',
      activeOffers: getCityDealCount('Chennai'), 
      zones: 'T. Nagar, Anna Nagar, Velachery, Adyar, Nungambakkam',
      popular: false
    },
    { 
      name: 'Pune', 
      state: 'Maharashtra',
      activeOffers: getCityDealCount('Pune'), 
      zones: 'Kothrud, Viman Nagar, Hinjewadi, FC Road, Baner',
      popular: false
    },
    { 
      name: 'Vijayawada', 
      state: 'Andhra Pradesh',
      activeOffers: getCityDealCount('Vijayawada'), 
      zones: 'MG Road, Benz Circle, Governorpet, Patamata',
      popular: false
    },
    { 
      name: 'Visakhapatnam', 
      state: 'Andhra Pradesh',
      activeOffers: getCityDealCount('Visakhapatnam'), 
      zones: 'Siripuram, Gajuwaka, MVP Colony, Jagadamba Junction',
      popular: false
    }
  ];

  const filteredCities = cities.filter(c => 
    !citySearch.trim() || 
    c.name.toLowerCase().includes(citySearch.toLowerCase()) ||
    c.zones.toLowerCase().includes(citySearch.toLowerCase()) ||
    c.state.toLowerCase().includes(citySearch.toLowerCase())
  );

  const handleSelectCity = (cityName) => {
    setSelectedCity(cityName);
    showToast(`Active city changed to ${cityName} 📍`, 'success');
    navigate('/home');
  };

  return (
    <div style={{ paddingBottom: '90px' }}>
      <Header title="Change Area" showBack={true} showNotifications={false} />

      <div className="desktop-page-container" style={{ maxWidth: '850px' }}>
        {/* Hero Banner */}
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
              <MapPin size={26} strokeWidth={2.3} />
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
                <span>Choose Your Active City</span>
                <span style={{
                  fontSize: '11px',
                  fontWeight: '800',
                  color: '#ffd700',
                  backgroundColor: 'rgba(255, 215, 0, 0.12)',
                  border: '1px solid rgba(255, 215, 0, 0.3)',
                  padding: '2px 8px',
                  borderRadius: '12px'
                }}>
                  Current: {selectedCity}
                </span>
              </div>
              <div style={{ fontSize: '13px', color: '#c4c4cc', marginTop: '4px', lineHeight: '1.4' }}>
                Explore live verified discounts, flash sales, and local franchise hubs near you
              </div>
            </div>
          </div>
        </div>

        {/* Search City Box */}
        <div style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          marginBottom: '20px'
        }}>
          <Search size={18} color="#ffd700" style={{ position: 'absolute', left: '16px', pointerEvents: 'none' }} />
          <input
            type="text"
            value={citySearch}
            onChange={(e) => setCitySearch(e.target.value)}
            placeholder="Search city, area zone, or state (e.g. Hyderabad, Ameerpet)..."
            style={{
              width: '100%',
              backgroundColor: '#111116',
              border: '1.5px solid rgba(255, 215, 0, 0.35)',
              borderRadius: '16px',
              padding: '12px 16px 12px 46px',
              fontSize: '13.5px',
              color: '#ffffff',
              outline: 'none',
              boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.5)'
            }}
          />
          {citySearch && (
            <button
              onClick={() => setCitySearch('')}
              style={{
                position: 'absolute',
                right: '14px',
                background: 'none',
                border: 'none',
                color: '#888',
                cursor: 'pointer'
              }}
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* City Cards List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filteredCities.map((city) => {
            const isSelected = selectedCity.toLowerCase() === city.name.toLowerCase();
            return (
              <div
                key={city.name}
                onClick={() => handleSelectCity(city.name)}
                className="spring-card"
                style={{
                  background: isSelected
                    ? 'radial-gradient(ellipse at 10% 50%, rgba(255, 215, 0, 0.14) 0%, #1a1710 60%, #121216 100%)'
                    : '#121216',
                  border: isSelected ? '1.8px solid #ffd700' : '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '18px',
                  padding: '16px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  boxShadow: isSelected ? '0 8px 24px rgba(255, 215, 0, 0.18)' : 'none',
                  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '14px',
                    backgroundColor: isSelected ? '#ffd700' : '#1c1c22',
                    color: isSelected ? '#08080a' : '#ffd700',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: isSelected ? '0 4px 14px rgba(255, 215, 0, 0.4)' : 'none',
                    flexShrink: 0
                  }}>
                    <MapPin size={22} strokeWidth={2.4} />
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ fontSize: '17px', fontWeight: '900', color: isSelected ? '#ffd700' : '#ffffff' }}>
                        {city.name}
                      </div>
                      <span style={{ fontSize: '10.5px', color: '#888', background: 'rgba(255,255,255,0.06)', padding: '1px 6px', borderRadius: '6px' }}>
                        {city.state}
                      </span>
                    </div>
                    <div style={{ fontSize: '12px', color: '#8e8e98', marginTop: '3px' }}>
                      {city.zones}
                    </div>
                    <div style={{ fontSize: '11px', color: '#22c55e', fontWeight: '700', marginTop: '3px' }}>
                      ● {city.activeOffers}
                    </div>
                  </div>
                </div>

                {isSelected ? (
                  <div style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    backgroundColor: '#ffd700',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#000',
                    boxShadow: '0 0 12px rgba(255, 215, 0, 0.5)'
                  }}>
                    <Check size={16} strokeWidth={3} />
                  </div>
                ) : (
                  <ChevronRight size={18} color="#666" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

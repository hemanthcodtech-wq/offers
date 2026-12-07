import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import Header from '../components/Header';
import { useApp } from '../context/AppContext';
import {
  MAPBOX_TOKEN,
  calculateDistanceKm,
  formatDistance,
  createGeoJSONCircle
} from '../utils/mapbox';
import {
  ArrowRight,
  Layers,
  LocateFixed,
  Route
} from 'lucide-react';

mapboxgl.accessToken = MAPBOX_TOKEN;

// City centroid map dictionary [lat, lng]
const CITY_CENTERS = {
  Hyderabad: [17.4375, 78.4482],
  Bengaluru: [12.9716, 77.5946],
  Mumbai: [19.0760, 72.8777],
  'Delhi NCR': [28.6139, 77.2090],
  Chennai: [13.0827, 80.2707]
};

export default function MapPage() {
  const navigate = useNavigate();
  const { offers, selectedCity, showToast } = useApp();

  const defaultCenter = CITY_CENTERS[selectedCity] || [17.4375, 78.4482];
  const [userCoords, setUserCoords] = useState(defaultCenter);
  const [isLocating, setIsLocating] = useState(false);
  const [selectedRadius, setSelectedRadius] = useState(3000); // 3km default
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedOffer, setSelectedOffer] = useState(offers[0] || null);
  const [mapStyle, setMapStyle] = useState('dark'); // 'dark' | 'streets'

  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const userMarkerRef = useRef(null);
  const storeMarkersRef = useRef([]);

  // Sync center when user changes city from header
  useEffect(() => {
    if (CITY_CENTERS[selectedCity]) {
      setUserCoords(CITY_CENTERS[selectedCity]);
    }
  }, [selectedCity]);

  // Handle GPS location click
  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported by your browser', 'error');
      return;
    }
    setIsLocating(true);
    showToast('Locating your current GPS coordinates...', 'info');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserCoords([latitude, longitude]);
        setIsLocating(false);
        showToast('Mapbox centered to your live GPS location! 📍');
      },
      () => {
        setIsLocating(false);
        showToast('Using city center (Enable GPS in browser settings for live radar)', 'info');
      },
      { timeout: 8000, enableHighAccuracy: true }
    );
  };

  // Filter offers and compute live Haversine distance from userCoords
  const filteredOffers = useMemo(() => {
    return offers
      .filter((o) => {
        const matchesCategory =
          activeCategory === 'All' || o.category?.toLowerCase() === activeCategory.toLowerCase();
        return matchesCategory;
      })
      .map((o) => {
        const oLat = Number(o.lat);
        const oLng = Number(o.lng);
        const km =
          !Number.isNaN(oLat) && !Number.isNaN(oLng)
            ? calculateDistanceKm(userCoords[0], userCoords[1], oLat, oLng)
            : null;
        return {
          ...o,
          computedDistanceKm: km,
          displayDistance: formatDistance(km, o.distance || '1.0 km')
        };
      });
  }, [offers, activeCategory, userCoords]);

  // Keep selectedOffer updated with computed distance
  const activeSelectedOffer = useMemo(() => {
    if (!selectedOffer) return filteredOffers[0] || null;
    return filteredOffers.find((o) => o.id === selectedOffer.id) || filteredOffers[0] || null;
  }, [selectedOffer, filteredOffers]);

  // Helper to add/update the gold GeoJSON radar circle on Mapbox
  const upsertRadarCircle = (map, coords, radiusMeters) => {
    if (!map || !map.isStyleLoaded()) return;
    const circleData = createGeoJSONCircle([coords[1], coords[0]], radiusMeters);

    const existingSource = map.getSource('radar-circle-source');
    if (existingSource) {
      existingSource.setData(circleData);
    } else {
      map.addSource('radar-circle-source', {
        type: 'geojson',
        data: circleData
      });
      map.addLayer({
        id: 'radar-circle-fill',
        type: 'fill',
        source: 'radar-circle-source',
        paint: {
          'fill-color': '#ffd700',
          'fill-opacity': 0.12
        }
      });
      map.addLayer({
        id: 'radar-circle-outline',
        type: 'line',
        source: 'radar-circle-source',
        paint: {
          'line-color': '#ffd700',
          'line-width': 2,
          'line-dasharray': [2, 2]
        }
      });
    }
  };

  // Initialize Mapbox GL Map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    if (!MAPBOX_TOKEN) return;

    const styleUrl =
      mapStyle === 'dark'
        ? 'mapbox://styles/mapbox/dark-v11'
        : 'mapbox://styles/mapbox/streets-v12';

    let map;
    try {
      map = new mapboxgl.Map({
        container: mapContainerRef.current,
        style: styleUrl,
        center: [userCoords[1], userCoords[0]],
        zoom: 13.5,
        attributionControl: true
      });
    } catch (err) {
      console.warn('Mapbox init skipped:', err?.message);
      return;
    }

    map.addControl(new mapboxgl.NavigationControl(), 'top-right');

    // Pulsing blue user marker
    const userEl = document.createElement('div');
    userEl.innerHTML = `
      <div style="position: relative; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center;">
        <div style="position: absolute; inset: -10px; border-radius: 50%; background: rgba(59, 130, 246, 0.45); animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
        <div style="width: 22px; height: 22px; border-radius: 50%; background: #2563eb; border: 3px solid #ffffff; box-shadow: 0 0 16px rgba(37,99,235,0.95); display: flex; align-items: center; justify-content: center;">
          <div style="width: 6px; height: 6px; border-radius: 50%; background: #ffffff;"></div>
        </div>
      </div>
    `;

    const userMarker = new mapboxgl.Marker({ element: userEl })
      .setLngLat([userCoords[1], userCoords[0]])
      .setPopup(
        new mapboxgl.Popup({ offset: 18 }).setHTML(
          '<div style="color:#000;font-weight:800;font-size:12px;">📍 Your Live GPS Location Radar</div>'
        )
      )
      .addTo(map);

    map.on('load', () => {
      upsertRadarCircle(map, userCoords, selectedRadius);
    });

    mapRef.current = map;
    userMarkerRef.current = userMarker;

    return () => {
      storeMarkersRef.current.forEach((m) => m.remove());
      storeMarkersRef.current = [];
      map.remove();
      mapRef.current = null;
      userMarkerRef.current = null;
    };
  }, []);

  // Handle Mapbox style switch (Dark <-> Streets)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const styleUrl =
      mapStyle === 'dark'
        ? 'mapbox://styles/mapbox/dark-v11'
        : 'mapbox://styles/mapbox/streets-v12';
    map.setStyle(styleUrl);
    map.once('style.load', () => {
      upsertRadarCircle(map, userCoords, selectedRadius);
    });
  }, [mapStyle]);

  // Recenter camera, user marker & radar circle when userCoords or selectedRadius change
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.setLngLat([userCoords[1], userCoords[0]]);
    }

    map.flyTo({
      center: [userCoords[1], userCoords[0]],
      zoom: selectedRadius <= 1000 ? 14.5 : selectedRadius <= 3000 ? 13.2 : 12.2,
      duration: 900
    });

    if (map.isStyleLoaded()) {
      upsertRadarCircle(map, userCoords, selectedRadius);
    }
  }, [userCoords, selectedRadius]);

  // Render Offer Store Pins dynamically
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear old store markers
    storeMarkersRef.current.forEach((m) => m.remove());
    storeMarkersRef.current = [];

    filteredOffers.forEach((offer, idx) => {
      const isSelected = activeSelectedOffer?.id === offer.id;
      const oLat = Number(offer.lat) || userCoords[0] + 0.004 * (idx + 1);
      const oLng = Number(offer.lng) || userCoords[1] + 0.004 * (idx + 1);

      const el = document.createElement('div');
      el.innerHTML = `
        <div style="display: flex; flex-direction: column; align-items: center; cursor: pointer;">
          <div style="
            width: ${isSelected ? '44px' : '34px'};
            height: ${isSelected ? '44px' : '34px'};
            border-radius: 50%;
            background: ${isSelected ? 'linear-gradient(135deg, #ffd700 0%, #f5a623 100%)' : '#ff2d55'};
            color: ${isSelected ? '#000000' : '#ffffff'};
            border: ${isSelected ? '3px solid #ffffff' : '2px solid #ffffff'};
            box-shadow: ${isSelected ? '0 0 22px rgba(255, 215, 0, 0.95)' : '0 4px 12px rgba(255, 45, 85, 0.75)'};
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 900;
            font-size: ${isSelected ? '16px' : '13px'};
          ">
            %
          </div>
          <div style="
            background: rgba(10, 10, 14, 0.92);
            color: ${isSelected ? '#ffd700' : '#ffffff'};
            border: ${isSelected ? '1.5px solid #ffd700' : '1px solid rgba(255,255,255,0.25)'};
            padding: 2px 7px;
            border-radius: 8px;
            font-size: 10px;
            font-weight: 800;
            margin-top: 3px;
            white-space: nowrap;
            box-shadow: 0 4px 10px rgba(0,0,0,0.7);
          ">
            ${offer.discount}
          </div>
        </div>
      `;

      el.addEventListener('click', () => {
        setSelectedOffer(offer);
        map.flyTo({ center: [oLng, oLat], zoom: 14.5, duration: 700 });
      });

      const popup = new mapboxgl.Popup({ offset: 24 }).setHTML(`
        <div style="color:#000;min-width:140px;">
          <div style="font-weight:900;font-size:13px;">${offer.title}</div>
          <div style="color:#d97706;font-weight:800;font-size:11px;">${offer.discount} IN-STORE PASS</div>
          <div style="font-size:10px;color:#555;margin-top:2px;">📍 ${offer.location || ''} • ${offer.displayDistance}</div>
        </div>
      `);

      const marker = new mapboxgl.Marker({ element: el, anchor: 'bottom' })
        .setLngLat([oLng, oLat])
        .setPopup(popup)
        .addTo(map);

      storeMarkersRef.current.push(marker);
    });
  }, [filteredOffers, activeSelectedOffer, userCoords]);

  const handleSelectOfferFromList = (item) => {
    setSelectedOffer(item);
    const oLat = Number(item.lat);
    const oLng = Number(item.lng);
    if (mapRef.current && !Number.isNaN(oLat) && !Number.isNaN(oLng)) {
      mapRef.current.flyTo({ center: [oLng, oLat], zoom: 14.5, duration: 750 });
    }
  };

  return (
    <div style={{ position: 'relative', height: '100%', minHeight: 'calc(100vh - 70px)', paddingBottom: '90px' }}>
      <Header title={`Live Radar (${selectedCity})`} showBack={false} showNotifications={true} />

      {/* Top Interactive Radar Control Bar */}
      <div style={{
        background: '#121217',
        borderBottom: '1.5px solid rgba(255, 215, 0, 0.28)',
        padding: '12px 20px',
        position: 'sticky',
        top: '60px',
        zIndex: 400
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          {/* Radius selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span className="live-beacon" />
              <span style={{ fontSize: '11.5px', color: '#ffd700', fontWeight: '900', letterSpacing: '0.4px', textTransform: 'uppercase' }}>
                RADAR RADIUS:
              </span>
            </div>
            <div style={{ display: 'flex', gap: '6px' }}>
              {[
                { label: '500m', value: 500 },
                { label: '1 km', value: 1000 },
                { label: '3 km', value: 3000 },
                { label: '5 km', value: 5000 }
              ].map((rad) => (
                <button
                  key={rad.value}
                  onClick={() => setSelectedRadius(rad.value)}
                  style={{
                    background: selectedRadius === rad.value ? 'linear-gradient(135deg, #ffd700 0%, #f5a623 100%)' : '#1c1c22',
                    color: selectedRadius === rad.value ? '#000000' : '#ffffff',
                    border: selectedRadius === rad.value ? '1px solid #ffd700' : '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '14px',
                    padding: '4px 10px',
                    fontSize: '11px',
                    fontWeight: '800',
                    cursor: 'pointer',
                    transition: 'all 0.15s'
                  }}
                >
                  {rad.label}
                </button>
              ))}
            </div>
          </div>

          {/* Category Chips Bar */}
          <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '2px' }}>
            {['All', 'Mobiles', 'Fashion', 'Grocery', 'Dining'].map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                style={{
                  background: activeCategory === cat ? '#ffd700' : '#18181e',
                  color: activeCategory === cat ? '#000000' : '#a0a0ab',
                  border: activeCategory === cat ? '1px solid #ffd700' : '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '16px',
                  padding: '4px 12px',
                  fontSize: '11px',
                  fontWeight: '800',
                  whiteSpace: 'nowrap',
                  cursor: 'pointer'
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Dual-View Radar Showcase */}
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <div className="mobile-map-layout desktop-map-grid">
          {/* ================= MAPBOX GL RADAR CANVAS ================= */}
          <div
            className="mobile-map-canvas-container desktop-map-canvas-container"
            style={{
              position: 'relative',
              width: '100%',
              overflow: 'hidden',
              boxShadow: '0 12px 35px rgba(0,0,0,0.85)'
            }}
          >
            <div ref={mapContainerRef} style={{ width: '100%', height: '100%' }} />

            {/* Map Style Toggle (Dark / Streets) */}
            <button
              onClick={() => setMapStyle((s) => (s === 'dark' ? 'streets' : 'dark'))}
              title="Switch Mapbox Style"
              style={{
                position: 'absolute',
                top: '14px',
                left: '14px',
                backgroundColor: 'rgba(20, 20, 26, 0.92)',
                border: '1px solid rgba(255, 215, 0, 0.45)',
                color: '#ffd700',
                borderRadius: '12px',
                padding: '6px 11px',
                fontSize: '11px',
                fontWeight: '800',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                cursor: 'pointer',
                zIndex: 500,
                boxShadow: '0 4px 12px rgba(0,0,0,0.6)'
              }}
            >
              <Layers size={13} />
              <span>{mapStyle === 'dark' ? 'Dark Mode' : 'Street Map'}</span>
            </button>

            {/* GPS Relocate Floating Action Button */}
            <button
              onClick={handleGetLocation}
              title="Locate Me (GPS)"
              className="spring-btn"
              style={{
                position: 'absolute',
                bottom: '22px',
                right: '18px',
                width: '46px',
                height: '46px',
                borderRadius: '50%',
                backgroundColor: '#1b1b22',
                border: '2px solid #ffd700',
                color: '#ffd700',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 4px 18px rgba(0,0,0,0.9), 0 0 12px rgba(255, 215, 0, 0.45)',
                zIndex: 500
              }}
            >
              <LocateFixed size={22} className={isLocating ? 'bell-sway' : ''} />
            </button>
          </div>

          {/* ================= STORE SELECTION & RADAR LISTING ================= */}
          <div className="mobile-radar-drawer" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {activeSelectedOffer && (
              <div
                className="spring-card metallic-card"
                style={{
                  background: 'linear-gradient(135deg, #1b160a 0%, #16161b 100%)',
                  borderRadius: '22px',
                  border: '2px solid #ffd700',
                  padding: '18px',
                  boxShadow: '0 10px 30px rgba(255, 215, 0, 0.25)',
                  position: 'relative'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span className="live-beacon" />
                    <span style={{ fontSize: '11px', color: '#ffd700', fontWeight: '900', letterSpacing: '0.4px', textTransform: 'uppercase' }}>
                      SELECTED STORE ON RADAR
                    </span>
                  </div>
                  <span style={{ fontSize: '12px', color: '#ffd700', fontWeight: '800' }}>
                    ⚡ {activeSelectedOffer.displayDistance} away
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '14px' }}>
                  <img
                    src={activeSelectedOffer.bannerImage}
                    alt={activeSelectedOffer.title}
                    style={{
                      width: '100px',
                      height: '100px',
                      borderRadius: '16px',
                      objectFit: 'cover',
                      flexShrink: 0
                    }}
                  />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <h3 style={{ fontSize: '17px', fontWeight: '950', color: '#fff' }}>
                          {activeSelectedOffer.title}
                        </h3>
                        <span style={{
                          backgroundColor: '#ffd700',
                          color: '#000',
                          fontWeight: '950',
                          fontSize: '11.5px',
                          padding: '3px 9px',
                          borderRadius: '12px'
                        }}>
                          {activeSelectedOffer.discount}
                        </span>
                      </div>
                      <p style={{ fontSize: '12.5px', color: '#b0b0b8', marginTop: '4px', lineHeight: '1.35' }}>
                        {activeSelectedOffer.description}
                      </p>
                      <div style={{ fontSize: '11px', color: '#888', marginTop: '4px' }}>
                        📍 {activeSelectedOffer.location}
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '12px' }}>
                      <a
                        href={
                          activeSelectedOffer.lat && activeSelectedOffer.lng
                            ? `https://www.google.com/maps/dir/?api=1&destination=${activeSelectedOffer.lat},${activeSelectedOffer.lng}`
                            : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(activeSelectedOffer.location)}`
                        }
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          textDecoration: 'none',
                          background: 'linear-gradient(180deg, #ffde59 0%, #f4b400 100%)',
                          color: '#000',
                          borderRadius: '20px',
                          padding: '8px 0',
                          fontSize: '12px',
                          fontWeight: '900',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '5px',
                          cursor: 'pointer'
                        }}
                      >
                        <Route size={14} fill="#000" />
                        Navigate
                      </a>

                      <button
                        onClick={() => navigate(`/offers/${activeSelectedOffer.id}`)}
                        style={{
                          background: 'rgba(255, 215, 0, 0.12)',
                          color: '#ffd700',
                          border: '1px solid rgba(255, 215, 0, 0.4)',
                          borderRadius: '20px',
                          padding: '8px 0',
                          fontSize: '12px',
                          fontWeight: '800',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '5px',
                          cursor: 'pointer'
                        }}
                      >
                        View Pass
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* List of Stores within Radius Range */}
            <div style={{
              background: '#141418',
              borderRadius: '20px',
              border: '1.5px solid rgba(255, 215, 0, 0.22)',
              padding: '16px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <h4 style={{ fontSize: '14px', fontWeight: '900', color: '#ffffff' }}>
                  Nearby Stores ({filteredOffers.length})
                </h4>
                <span style={{ fontSize: '11px', color: '#ffd700', fontWeight: '700' }}>
                  Tap to pinpoint on map
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '270px', overflowY: 'auto' }}>
                {filteredOffers.map((item) => {
                  const isSelected = activeSelectedOffer?.id === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => handleSelectOfferFromList(item)}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '14px',
                        background: isSelected ? 'rgba(255, 215, 0, 0.12)' : '#19191f',
                        border: isSelected ? '1.5px solid #ffd700' : '1px solid rgba(255, 255, 255, 0.06)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        cursor: 'pointer',
                        transition: 'all 0.18s'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '50%',
                          backgroundColor: isSelected ? '#ffd700' : '#222',
                          color: isSelected ? '#000' : '#ffd700',
                          fontWeight: '900',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '13px'
                        }}>
                          %
                        </div>
                        <div>
                          <div style={{ fontSize: '13px', fontWeight: '800', color: '#fff' }}>
                            {item.title}
                          </div>
                          <div style={{ fontSize: '11px', color: '#888' }}>
                            📍 {(item.location || '').split(',')[0]} • {item.displayDistance}
                          </div>
                        </div>
                      </div>

                      <span style={{
                        color: '#ffd700',
                        fontWeight: '900',
                        fontSize: '11px',
                        backgroundColor: 'rgba(255,215,0,0.1)',
                        padding: '3px 8px',
                        borderRadius: '8px'
                      }}>
                        {item.discount}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

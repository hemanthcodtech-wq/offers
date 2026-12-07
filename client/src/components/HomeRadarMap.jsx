import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { MAPBOX_TOKEN, calculateDistanceKm, formatDistance } from '../utils/mapbox';
import { LocateFixed, ArrowRight } from 'lucide-react';

mapboxgl.accessToken = MAPBOX_TOKEN;

const CITY_CENTERS = {
  Hyderabad: [17.4375, 78.4482],
  Bengaluru: [12.9716, 77.5946],
  Mumbai: [19.0760, 72.8777],
  'Delhi NCR': [28.6139, 77.2090],
  Chennai: [13.0827, 80.2707]
};

export default function HomeRadarMap({ offers = [], selectedCity = 'Hyderabad', onShowToast }) {
  const navigate = useNavigate();
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const userMarkerRef = useRef(null);
  const storeMarkersRef = useRef([]);

  const defaultCenter = CITY_CENTERS[selectedCity] || [17.4375, 78.4482];
  const [userCoords, setUserCoords] = useState(defaultCenter);
  const [isLocating, setIsLocating] = useState(false);
  const [gpsActive, setGpsActive] = useState(false);

  const requestLocation = (showFeedback = false) => {
    if (!navigator.geolocation) {
      if (showFeedback && onShowToast) onShowToast('Geolocation is not supported by your browser', 'error');
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserCoords([latitude, longitude]);
        setGpsActive(true);
        setIsLocating(false);
        if (showFeedback && onShowToast) {
          onShowToast('📍 Located! Showing nearby offers around you.', 'success');
        }
      },
      () => {
        setIsLocating(false);
        if (showFeedback && onShowToast) {
          onShowToast('Location permission denied. Showing city center.', 'info');
        }
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // Ask for customer GPS permission automatically on mount
  useEffect(() => {
    requestLocation(false);
  }, []);

  // Update fallback center if city changes and GPS isn't active
  useEffect(() => {
    if (!gpsActive && CITY_CENTERS[selectedCity]) {
      setUserCoords(CITY_CENTERS[selectedCity]);
    }
  }, [selectedCity, gpsActive]);

  // Initialize Mapbox GL mini-map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    if (!MAPBOX_TOKEN) return;

    let map;
    try {
      map = new mapboxgl.Map({
        container: mapContainerRef.current,
        style: 'mapbox://styles/mapbox/dark-v11',
        center: [userCoords[1], userCoords[0]],
        zoom: 12.8,
        attributionControl: false
      });
    } catch (err) {
      console.warn('Mapbox init skipped:', err?.message);
      return;
    }

    const userEl = document.createElement('div');
    userEl.innerHTML = `
      <div style="position: relative; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center;">
        <div style="position: absolute; inset: -8px; border-radius: 50%; background: rgba(59, 130, 246, 0.45); animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
        <div style="width: 18px; height: 18px; border-radius: 50%; background: #2563eb; border: 3px solid #ffffff; box-shadow: 0 0 14px rgba(37,99,235,0.95);"></div>
      </div>
    `;

    const userMarker = new mapboxgl.Marker({ element: userEl })
      .setLngLat([userCoords[1], userCoords[0]])
      .addTo(map);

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

  // Recenter camera & user marker when userCoords updates
  useEffect(() => {
    if (!mapRef.current) return;
    if (userMarkerRef.current) {
      userMarkerRef.current.setLngLat([userCoords[1], userCoords[0]]);
    }
    mapRef.current.flyTo({
      center: [userCoords[1], userCoords[0]],
      zoom: 13.2,
      duration: 800
    });
  }, [userCoords]);

  // Render nearby offer pins
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    storeMarkersRef.current.forEach((m) => m.remove());
    storeMarkersRef.current = [];

    offers.slice(0, 12).forEach((offer, idx) => {
      const oLat = Number(offer.lat) || userCoords[0] + 0.004 * (idx + 1);
      const oLng = Number(offer.lng) || userCoords[1] + 0.004 * (idx + 1);
      const km = calculateDistanceKm(userCoords[0], userCoords[1], oLat, oLng);
      const distText = formatDistance(km, offer.distance || '0.8 km');

      const el = document.createElement('div');
      el.innerHTML = `
        <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;">
          <div style="width:28px;height:28px;border-radius:50%;background:#ff2d55;color:#fff;border:2px solid #fff;box-shadow:0 0 12px rgba(255,45,85,0.85);display:flex;align-items:center;justify-content:center;font-weight:900;font-size:12px;">%</div>
          <div style="background:rgba(10,10,14,0.9);color:#ffd700;border:1px solid rgba(255,215,0,0.6);padding:1px 5px;border-radius:6px;font-size:9px;font-weight:800;margin-top:2px;white-space:nowrap;">${offer.discount || 'DEAL'}</div>
        </div>
      `;

      const popup = new mapboxgl.Popup({ offset: 18 }).setHTML(`
        <div style="color:#000;min-width:120px;">
          <div style="font-weight:900;font-size:12px;">${offer.title}</div>
          <div style="color:#d97706;font-weight:800;font-size:10px;">${offer.discount} • ${distText} away</div>
        </div>
      `);

      const marker = new mapboxgl.Marker({ element: el, anchor: 'bottom' })
        .setLngLat([oLng, oLat])
        .setPopup(popup)
        .addTo(map);

      storeMarkersRef.current.push(marker);
    });
  }, [offers, userCoords]);

  return (
    <div
      style={{
        position: 'relative',
        height: '210px',
        borderRadius: '22px',
        overflow: 'hidden',
        isolation: 'isolate',
        marginBottom: '10px',
        border: '2px solid rgba(255, 215, 0, 0.45)',
        boxShadow: '0 10px 30px rgba(0,0,0,0.7)',
        background: '#121620'
      }}
    >
      <div ref={mapContainerRef} style={{ width: '100%', height: '100%' }} />

      {/* Locate Me (Ask Permission / Re-center) */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          requestLocation(true);
        }}
        title="Locate Me"
        style={{
          position: 'absolute',
          top: '10px',
          right: '10px',
          backgroundColor: 'rgba(18, 18, 22, 0.92)',
          border: '1.5px solid #ffd700',
          color: '#ffd700',
          borderRadius: '14px',
          padding: '5px 10px',
          fontSize: '11px',
          fontWeight: '800',
          display: 'flex',
          alignItems: 'center',
          gap: '5px',
          cursor: 'pointer',
          zIndex: 10,
          boxShadow: '0 4px 12px rgba(0,0,0,0.7)'
        }}
      >
        <LocateFixed size={13} className={isLocating ? 'bell-sway' : ''} />
        <span>{isLocating ? 'Locating...' : gpsActive ? 'GPS Active' : 'Locate Me'}</span>
      </button>

      {/* Open Full Radar CTA */}
      <button
        type="button"
        onClick={() => navigate('/map')}
        style={{
          position: 'absolute',
          bottom: '12px',
          right: '12px',
          backgroundColor: 'rgba(12, 12, 15, 0.92)',
          border: '1.5px solid #ffd700',
          borderRadius: '18px',
          padding: '6px 13px',
          display: 'flex',
          alignItems: 'center',
          gap: '5px',
          color: '#ffd700',
          fontSize: '11.5px',
          fontWeight: '800',
          cursor: 'pointer',
          zIndex: 10,
          boxShadow: '0 4px 14px rgba(0,0,0,0.85)'
        }}
      >
        <span>Open Full Radar</span>
        <ArrowRight size={13} />
      </button>
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { MAPBOX_TOKEN, searchPlacesMapbox, reverseGeocodeMapbox } from '../utils/mapbox';
import { LocateFixed, Search, MapPin } from 'lucide-react';

mapboxgl.accessToken = MAPBOX_TOKEN;

export default function MapboxLocationPicker({
  lat = 17.44,
  lng = 78.45,
  onChange,
  onAddressFound,
  height = '210px'
}) {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);

  const [searchText, setSearchText] = useState('');
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  // Initialize Mapbox map once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    if (!MAPBOX_TOKEN) return;

    let map;
    try {
      map = new mapboxgl.Map({
        container: mapContainerRef.current,
        style: 'mapbox://styles/mapbox/dark-v11',
        center: [Number(lng) || 78.45, Number(lat) || 17.44],
        zoom: 14,
        attributionControl: false
      });
    } catch (err) {
      console.warn('Mapbox picker init skipped:', err?.message);
      return;
    }

    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), 'top-right');

    const el = document.createElement('div');
    el.innerHTML = `
      <div style="width: 30px; height: 30px; border-radius: 50%; background: linear-gradient(135deg, #ffd700 0%, #f5a623 100%); border: 3px solid #fff; box-shadow: 0 0 18px rgba(255,215,0,0.9); display: flex; align-items: center; justify-content: center; cursor: grab;">
        <div style="width: 8px; height: 8px; border-radius: 50%; background: #000;"></div>
      </div>
    `;

    const marker = new mapboxgl.Marker({ element: el, draggable: true })
      .setLngLat([Number(lng) || 78.45, Number(lat) || 17.44])
      .addTo(map);

    const emitCoords = async (newLat, newLng) => {
      const cleanLat = Number(newLat.toFixed(6));
      const cleanLng = Number(newLng.toFixed(6));
      if (onChange) onChange(cleanLat, cleanLng);
      if (onAddressFound) {
        const place = await reverseGeocodeMapbox(cleanLat, cleanLng);
        if (place) onAddressFound(place);
      }
    };

    marker.on('dragend', () => {
      const pos = marker.getLngLat();
      emitCoords(pos.lat, pos.lng);
    });

    map.on('click', (e) => {
      marker.setLngLat([e.lngLat.lng, e.lngLat.lat]);
      emitCoords(e.lngLat.lat, e.lngLat.lng);
    });

    mapRef.current = map;
    markerRef.current = marker;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  // Keep marker & camera synced if parent updates lat/lng externally
  useEffect(() => {
    if (!mapRef.current || !markerRef.current) return;
    const nLat = Number(lat);
    const nLng = Number(lng);
    if (Number.isNaN(nLat) || Number.isNaN(nLng)) return;
    markerRef.current.setLngLat([nLng, nLat]);
    mapRef.current.flyTo({ center: [nLng, nLat], zoom: 14, duration: 700 });
  }, [lat, lng]);

  const handleSearch = async (val) => {
    setSearchText(val);
    if (val.trim().length < 3) {
      setResults([]);
      return;
    }
    setIsSearching(true);
    const features = await searchPlacesMapbox(val);
    setResults(features);
    setIsSearching(false);
  };

  const handleSelectFeature = (feature) => {
    const [fLng, fLat] = feature.center;
    setSearchText(feature.place_name);
    setResults([]);
    if (onChange) onChange(Number(fLat.toFixed(6)), Number(fLng.toFixed(6)));
    if (onAddressFound) onAddressFound(feature.place_name);
  };

  const handleDetectGPS = () => {
    if (!navigator.geolocation) return;
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const cleanLat = Number(pos.coords.latitude.toFixed(6));
        const cleanLng = Number(pos.coords.longitude.toFixed(6));
        setIsLocating(false);
        if (onChange) onChange(cleanLat, cleanLng);
        if (onAddressFound) {
          const place = await reverseGeocodeMapbox(cleanLat, cleanLng);
          if (place) onAddressFound(place);
        }
      },
      () => setIsLocating(false),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {/* Search Box + GPS button */}
      <div style={{ display: 'flex', gap: '8px', position: 'relative' }}>
        <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center' }}>
          <Search size={13} color="#ffd700" style={{ position: 'absolute', left: '11px' }} />
          <input
            type="text"
            placeholder="Search area or street on Mapbox..."
            value={searchText}
            onChange={(e) => handleSearch(e.target.value)}
            style={{
              width: '100%',
              backgroundColor: '#101014',
              border: '1px solid rgba(255, 215, 0, 0.25)',
              borderRadius: '10px',
              padding: '9px 10px 9px 30px',
              color: '#fff',
              fontSize: '12px',
              outline: 'none'
            }}
          />
          {isSearching && (
            <span style={{ position: 'absolute', right: '10px', fontSize: '10px', color: '#ffd700' }}>
              ...
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleDetectGPS}
          disabled={isLocating}
          style={{
            backgroundColor: 'rgba(255, 215, 0, 0.15)',
            border: '1px solid #ffd700',
            color: '#ffd700',
            borderRadius: '10px',
            padding: '0 11px',
            fontSize: '11px',
            fontWeight: '800',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            whiteSpace: 'nowrap'
          }}
        >
          <LocateFixed size={13} />
          <span>{isLocating ? 'Locating...' : 'My GPS'}</span>
        </button>

        {results.length > 0 && (
          <div style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            right: 0,
            background: '#16161c',
            border: '1px solid #ffd700',
            borderRadius: '12px',
            zIndex: 50,
            maxHeight: '170px',
            overflowY: 'auto',
            boxShadow: '0 10px 25px rgba(0,0,0,0.85)'
          }}>
            {results.map((feat) => (
              <div
                key={feat.id}
                onClick={() => handleSelectFeature(feat)}
                style={{
                  padding: '9px 12px',
                  fontSize: '11.5px',
                  color: '#fff',
                  borderBottom: '1px solid rgba(255,255,255,0.06)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <MapPin size={12} color="#ffd700" style={{ flexShrink: 0 }} />
                <span>{feat.place_name}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Interactive Mapbox Canvas */}
      <div
        ref={mapContainerRef}
        style={{
          width: '100%',
          height,
          borderRadius: '12px',
          overflow: 'hidden',
          border: '1px solid rgba(255, 215, 0, 0.3)'
        }}
      />
      <div style={{ fontSize: '10px', color: '#888', display: 'flex', justifyContent: 'space-between' }}>
        <span>Tap map or drag pin to set exact store location</span>
        <span style={{ color: '#ffd700', fontWeight: '700' }}>{Number(lat).toFixed(4)}, {Number(lng).toFixed(4)}</span>
      </div>
    </div>
  );
}

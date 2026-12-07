export const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN || '';

/**
 * Haversine distance in kilometers between two [lat, lng] points
 */
export function calculateDistanceKm(lat1, lng1, lat2, lng2) {
  if (
    typeof lat1 !== 'number' ||
    typeof lng1 !== 'number' ||
    typeof lat2 !== 'number' ||
    typeof lng2 !== 'number' ||
    Number.isNaN(lat1) ||
    Number.isNaN(lng1) ||
    Number.isNaN(lat2) ||
    Number.isNaN(lng2)
  ) {
    return null;
  }

  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function formatDistance(km, fallback = '1.0 km') {
  if (km === null || km === undefined || Number.isNaN(km)) return fallback;
  if (km < 1) return `${Math.max(50, Math.round(km * 1000))} m`;
  return `${km.toFixed(1)} km`;
}

/**
 * Build a GeoJSON polygon circle around [lng, lat] with radius in meters
 */
export function createGeoJSONCircle(centerLngLat, radiusInMeters, points = 64) {
  const [lng, lat] = centerLngLat;
  const km = radiusInMeters / 1000;
  const ret = [];
  const distanceX = km / (111.32 * Math.cos((lat * Math.PI) / 180));
  const distanceY = km / 110.574;

  for (let i = 0; i < points; i++) {
    const theta = (i / points) * (2 * Math.PI);
    const x = distanceX * Math.cos(theta);
    const y = distanceY * Math.sin(theta);
    ret.push([lng + x, lat + y]);
  }
  ret.push(ret[0]);

  return {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        geometry: {
          type: 'Polygon',
          coordinates: [ret]
        }
      }
    ]
  };
}

/**
 * Search places using Mapbox Geocoding API
 */
export async function searchPlacesMapbox(query) {
  if (!MAPBOX_TOKEN || !query || !query.trim()) return [];
  try {
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(
      query.trim()
    )}.json?access_token=${MAPBOX_TOKEN}&country=in&limit=5`;
    const res = await fetch(url);
    const data = await res.json();
    return Array.isArray(data.features) ? data.features : [];
  } catch (err) {
    console.warn('Mapbox search error:', err.message);
    return [];
  }
}

/**
 * Reverse geocode [lat, lng] to a readable place name via Mapbox
 */
export async function reverseGeocodeMapbox(lat, lng) {
  if (!MAPBOX_TOKEN) return '';
  try {
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${MAPBOX_TOKEN}&limit=1`;
    const res = await fetch(url);
    const data = await res.json();
    return data.features?.[0]?.place_name || '';
  } catch {
    return '';
  }
}

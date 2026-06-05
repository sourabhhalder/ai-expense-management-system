import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

// Fix default marker icons (Vite / ESM build)
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

async function reverseGeocode(lat, lng) {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
      { headers: { 'Accept-Language': 'en' } }
    );
    const d = await res.json();
    // Build a short address
    const parts = [d.address?.city || d.address?.town || d.address?.village, d.address?.state, d.address?.country].filter(Boolean);
    return parts.join(', ') || d.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  } catch {
    return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  }
}

function ClickLayer({ onPick }) {
  useMapEvents({
    click(e) { onPick(e.latlng); },
  });
  return null;
}

export default function LocationMap({ onLocationChange }) {
  const [marker, setMarker] = useState(null);
  const [geocoding, setGeocoding] = useState(false);

  async function handlePick(latlng) {
    setMarker(latlng);
    setGeocoding(true);
    const address = await reverseGeocode(latlng.lat, latlng.lng);
    setGeocoding(false);
    onLocationChange({ lat: latlng.lat, lng: latlng.lng, address });
  }

  return (
    <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 relative">
      {geocoding && (
        <div className="absolute top-2 left-1/2 -translate-x-1/2 z-10 bg-white dark:bg-slate-800 text-xs px-3 py-1.5 rounded-full shadow border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
          Getting address…
        </div>
      )}
      <p className="absolute bottom-2 left-2 z-10 text-xs bg-white/90 dark:bg-slate-800/90 px-2 py-1 rounded-lg shadow text-slate-500">
        Click anywhere on the map to set location
      </p>
      <MapContainer
        center={[20.5937, 78.9629]}
        zoom={5}
        style={{ height: 300, width: '100%' }}
        scrollWheelZoom={false}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />
        <ClickLayer onPick={handlePick} />
        {marker && (
          <Marker position={[marker.lat, marker.lng]}>
            <Popup>Expense location</Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
}

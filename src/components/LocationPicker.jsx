import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import { SYLHET_CENTER } from '../constants.js';

// Fixes the missing marker icon problem with Vite
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

function ClickHandler({ onPick }) {
  useMapEvents({
    click(e) {
      onPick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

function Recenter({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) map.setView([position.lat, position.lng], 16);
  }, [position, map]);
  return null;
}

export default function LocationPicker({ value, onChange }) {
  function useMyLocation() {
    if (!navigator.geolocation) {
      alert('Your browser does not support location.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => onChange({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => alert('Could not get your location. Please tap the map to drop a pin.')
    );
  }

  return (
    <div>
      <div className="map-box">
        <MapContainer center={SYLHET_CENTER} zoom={14} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onPick={onChange} />
          <Recenter position={value} />
          {value && <Marker position={[value.lat, value.lng]} />}
        </MapContainer>
      </div>
      <div className="map-actions">
        <button type="button" className="btn btn-outline" onClick={useMyLocation}>
          📍 Use my location
        </button>
        <span className="hint">
          {value ? `Pinned: ${value.lat.toFixed(4)}, ${value.lng.toFixed(4)}` : 'Tap the map to drop a pin'}
        </span>
      </div>
    </div>
  );
}
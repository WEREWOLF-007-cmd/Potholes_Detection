import { useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import type { Pothole } from '../api';

const SEVERITY_COLORS = {
  low: '#F59E0B',     // Amber
  medium: '#EA580C',  // Orange
  high: '#DC2626',    // Red
};

interface MapProps {
  potholes: Pothole[];
  center: [number, number];
}

// Update map center dynamically
function MapUpdater({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
    // Leaflet measures its container during initialization. Recalculate after
    // the dashboard flex layout has assigned the map its final dimensions.
    const frame = requestAnimationFrame(() => map.invalidateSize());
    return () => cancelAnimationFrame(frame);
  }, [center, map]);
  return null;
}

export default function PotholeMap({ potholes, center }: MapProps) {
  return (
    <div className="map-container">
      <MapContainer
        center={center}
        zoom={13}
        style={{ height: '100%', width: '100%', borderRadius: '16px', zIndex: 0 }}
      >
        <MapUpdater center={center} />
        {/* Dark theme styled map tiles */}
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        
        {potholes.map((pothole) => {
          const color = SEVERITY_COLORS[pothole.severity];
          return (
            <CircleMarker
              key={pothole._id}
              center={[pothole.location.latitude, pothole.location.longitude]}
              pathOptions={{
                color: color,
                fillColor: color,
                fillOpacity: 0.6, 
                weight: 2,
              }}
              radius={pothole.severity === 'high' ? 14 : pothole.severity === 'medium' ? 10 : 7}
            >
              <Popup className="custom-popup">
                <div className="popup-content">
                  <span className="badge" style={{ backgroundColor: `${color}20`, color: color }}>
                    {pothole.severity.toUpperCase()} SEVERITY
                  </span>
                  <h4>{pothole.isVerified ? 'Verified Pothole' : 'Reported Pothole'}</h4>
                  <p><strong>Reports:</strong> {pothole.reportCount}</p>
                  <p><strong>Date:</strong> {new Date(pothole.createdAt).toLocaleDateString()}</p>
                  <p className="coords">
                    {pothole.location.latitude.toFixed(5)}, {pothole.location.longitude.toFixed(5)}
                  </p>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}

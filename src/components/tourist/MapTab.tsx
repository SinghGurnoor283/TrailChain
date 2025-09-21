import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polygon } from 'react-leaflet';
import L from 'leaflet';
import { Card } from '@/components/ui/card';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom icons for different zones
const userIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#00F5D4" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="10"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  `),
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

export const MapTab: React.FC = () => {
  // Manali coordinates (Himachal Pradesh, India)
  const manaliCoords: [number, number] = [32.2396, 77.1887];
  
  // Hardcoded zone data
  const safeZone: [number, number][] = [
    [32.2450, 77.1800],
    [32.2500, 77.1900],
    [32.2480, 77.1950],
    [32.2420, 77.1920],
    [32.2400, 77.1850]
  ];

  const cautionZone: [number, number][] = [
    [32.2350, 77.1750],
    [32.2400, 77.1850],
    [32.2380, 77.1900],
    [32.2320, 77.1880],
    [32.2300, 77.1800]
  ];

  const restrictedZone: [number, number][] = [
    [32.2250, 77.1950],
    [32.2300, 77.2050],
    [32.2280, 77.2100],
    [32.2220, 77.2080],
    [32.2200, 77.2000]
  ];

  return (
    <div className="space-y-4">
      <div className="text-center">
        <h2 className="text-xl font-bold text-foreground">Safety Map</h2>
        <p className="text-sm text-muted-foreground">
          Real-time safety zones and your location
        </p>
      </div>

      <Card className="border-border/50 overflow-hidden">
        <div className="h-96 w-full">
          <MapContainer
            center={manaliCoords}
            zoom={13}
            className="w-full h-full"
            style={{ background: '#1E1E1E' }}
          >
            {/* Dark satellite-style tiles */}
            <TileLayer
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            />
            
            {/* User location marker */}
            <Marker position={manaliCoords} icon={userIcon}>
              <Popup>
                <div className="text-center">
                  <strong>Your Location</strong><br />
                  Manali, Himachal Pradesh<br />
                  <span className="text-xs text-gray-500">
                    32.2396°N, 77.1887°E
                  </span>
                </div>
              </Popup>
            </Marker>

            {/* Safe Zone (Green) */}
            <Polygon
              positions={safeZone}
              pathOptions={{
                color: '#00F5D4',
                fillColor: '#00F5D4',
                fillOpacity: 0.3,
                weight: 2
              }}
            >
              <Popup>
                <div>
                  <strong className="text-green-600">Safe Zone</strong><br />
                  <span className="text-xs">Tourist-friendly area with good connectivity</span>
                </div>
              </Popup>
            </Polygon>

            {/* Caution Zone (Orange) */}
            <Polygon
              positions={cautionZone}
              pathOptions={{
                color: '#FFA500',
                fillColor: '#FFA500',
                fillOpacity: 0.3,
                weight: 2
              }}
            >
              <Popup>
                <div>
                  <strong className="text-orange-600">Caution Zone</strong><br />
                  <span className="text-xs">Proceed with caution, inform others of travel</span>
                </div>
              </Popup>
            </Polygon>

            {/* Restricted Zone (Red) */}
            <Polygon
              positions={restrictedZone}
              pathOptions={{
                color: '#FF4500',
                fillColor: '#FF4500',
                fillOpacity: 0.3,
                weight: 2
              }}
            >
              <Popup>
                <div>
                  <strong className="text-red-600">Restricted Area</strong><br />
                  <span className="text-xs">High risk area - avoid travel</span>
                </div>
              </Popup>
            </Polygon>
          </MapContainer>
        </div>
      </Card>

      {/* Legend */}
      <Card className="border-border/50">
        <div className="p-4">
          <h3 className="font-medium text-foreground mb-3">Zone Legend</h3>
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 bg-primary rounded" />
              <span className="text-sm text-foreground">Safe Zone - Tourist friendly areas</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 bg-warning rounded" />
              <span className="text-sm text-foreground">Caution Zone - Proceed carefully</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 bg-destructive rounded" />
              <span className="text-sm text-foreground">Restricted Area - High risk</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 border-2 border-primary rounded-full" />
              <span className="text-sm text-foreground">Your current location</span>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};
import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polygon } from 'react-leaflet';
import L from 'leaflet';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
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

// Severity colors mapping
const severityColors = {
  safe: { color: 'hsl(var(--primary))', fillColor: 'hsl(var(--primary))', fillOpacity: 0.2 },
  caution: { color: '#FFA500', fillColor: '#FFA500', fillOpacity: 0.3 },
  restricted: { color: '#FF4500', fillColor: '#FF4500', fillOpacity: 0.3 },
  danger: { color: '#DC2626', fillColor: '#DC2626', fillOpacity: 0.4 }
};

interface Geofence {
  id: string;
  name: string;
  geometry: {
    type: 'Polygon';
    coordinates: number[][][];
  };
  severity: 'safe' | 'caution' | 'restricted' | 'danger';
  creator_id: string;
  expires_at?: string;
  active: boolean;
  created_at: string;
}

export const MapTab: React.FC = () => {
  const [geofences, setGeofences] = useState<Geofence[]>([]);
  const [loading, setLoading] = useState(false);
  const [userLocation, setUserLocation] = useState<[number, number]>([32.2396, 77.1887]);
  const { toast } = useToast();

  // Get user's current location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation([position.coords.latitude, position.coords.longitude]);
        },
        (error) => {
          console.log('Location access denied, using default location');
        }
      );
    }
  }, []);

  // Fetch geofences directly in component
  useEffect(() => {
    const fetchGeofences = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('geofences')
          .select('*')
          .eq('active', true);

        if (error) {
          throw error;
        }

        // Convert the data to proper format
        const typedGeofences: Geofence[] = (data || []).map(item => ({
          ...item,
          geometry: item.geometry as Geofence['geometry'],
          severity: item.severity as Geofence['severity']
        }));

        setGeofences(typedGeofences);
      } catch (error) {
        console.error('Error fetching geofences:', error);
        toast({
          variant: "destructive",
          title: "Failed to load safety zones",
          description: "Using default zones for demo"
        });
        
        // Set fallback demo zones
        setGeofences([
          {
            id: 'demo-safe',
            name: 'Safe Tourist Zone',
            geometry: {
              type: 'Polygon',
              coordinates: [[[77.1800, 32.2450], [77.1900, 32.2500], [77.1950, 32.2480], [77.1920, 32.2420], [77.1850, 32.2400], [77.1800, 32.2450]]]
            },
            severity: 'safe',
            creator_id: 'demo',
            active: true,
            created_at: new Date().toISOString()
          },
          {
            id: 'demo-caution',
            name: 'Caution Area',
            geometry: {
              type: 'Polygon',
              coordinates: [[[77.1750, 32.2350], [77.1850, 32.2400], [77.1900, 32.2380], [77.1880, 32.2320], [77.1800, 32.2300], [77.1750, 32.2350]]]
            },
            severity: 'caution',
            creator_id: 'demo',
            active: true,
            created_at: new Date().toISOString()
          },
          {
            id: 'demo-restricted',
            name: 'Restricted Zone',
            geometry: {
              type: 'Polygon',
              coordinates: [[[77.1950, 32.2250], [77.2050, 32.2300], [77.2100, 32.2280], [77.2080, 32.2220], [77.2000, 32.2200], [77.1950, 32.2250]]]
            },
            severity: 'restricted',
            creator_id: 'demo',
            active: true,
            created_at: new Date().toISOString()
          }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchGeofences();
  }, [toast]);

  // Convert geofence geometry to leaflet polygon coordinates
  const convertGeofenceToPolygon = (geometry: any): [number, number][] => {
    if (geometry.type === 'Polygon' && geometry.coordinates && geometry.coordinates[0]) {
      return geometry.coordinates[0].map((coord: number[]) => [coord[1], coord[0]]); // Convert [lng, lat] to [lat, lng]
    }
    return [];
  };

  return (
    <div className="space-y-4">
      <div className="text-center">
        <h2 className="text-xl font-bold text-foreground">Safety Map</h2>
        <p className="text-sm text-muted-foreground">
          Real-time safety zones and your location
        </p>
        {loading && (
          <Badge variant="secondary" className="mt-2">
            Loading zones...
          </Badge>
        )}
      </div>

      <Card className="border-border/50 overflow-hidden">
        <div className="h-96 w-full">
          <MapContainer
            center={userLocation}
            zoom={13}
            className="w-full h-full"
            style={{ background: 'hsl(var(--background))' }}
          >
            {/* OpenStreetMap tiles */}
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            
            {/* User location marker */}
            <Marker position={userLocation} icon={userIcon}>
              <Popup>
                <div className="text-center">
                  <strong>Your Location</strong><br />
                  Current Position<br />
                  <span className="text-xs text-muted-foreground">
                    {userLocation[0].toFixed(4)}°N, {userLocation[1].toFixed(4)}°E
                  </span>
                </div>
              </Popup>
            </Marker>

            {/* Render real geofences from database */}
            {geofences.map((geofence) => {
              const positions = convertGeofenceToPolygon(geofence.geometry);
              if (positions.length === 0) return null;
              
              const colorConfig = severityColors[geofence.severity] || severityColors.caution;
              
              return (
                <Polygon
                  key={geofence.id}
                  positions={positions}
                  pathOptions={{
                    color: colorConfig.color,
                    fillColor: colorConfig.fillColor,
                    fillOpacity: colorConfig.fillOpacity,
                    weight: 2
                  }}
                >
                  <Popup>
                    <div>
                      <strong className={`text-${geofence.severity === 'safe' ? 'green' : geofence.severity === 'danger' ? 'red' : 'orange'}-600`}>
                        {geofence.name}
                      </strong><br />
                      <Badge variant={geofence.severity === 'safe' ? 'default' : 'destructive'} className="text-xs mb-1">
                        {geofence.severity.toUpperCase()} ZONE
                      </Badge><br />
                      <span className="text-xs text-muted-foreground">
                        {geofence.severity === 'safe' ? 'Tourist-friendly area with good connectivity' :
                         geofence.severity === 'caution' ? 'Proceed with caution, inform others of travel' :
                         geofence.severity === 'restricted' ? 'High risk area - avoid travel' :
                         'Extreme danger - prohibited area'}
                      </span>
                      {geofence.expires_at && (
                        <div className="text-xs text-muted-foreground mt-1">
                          Expires: {new Date(geofence.expires_at).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </Popup>
                </Polygon>
              );
            })}
          </MapContainer>
        </div>
      </Card>

      {/* Legend */}
      <Card className="border-border/50">
        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium text-foreground">Zone Legend</h3>
            <Badge variant="outline" className="text-xs">
              {geofences.length} zones loaded
            </Badge>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 rounded" style={{ backgroundColor: 'hsl(var(--primary))' }} />
              <span className="text-sm text-foreground">Safe Zone - Tourist friendly areas</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 bg-orange-500 rounded" />
              <span className="text-sm text-foreground">Caution Zone - Proceed carefully</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 bg-red-600 rounded" />
              <span className="text-sm text-foreground">Restricted/Danger Area - High risk</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 border-2 rounded-full" style={{ borderColor: 'hsl(var(--primary))' }} />
              <span className="text-sm text-foreground">Your current location</span>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};
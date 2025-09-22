import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface Geofence {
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

interface GeofenceAlert {
  id: string;
  geofence: Geofence;
  entered_at: Date;
  acknowledged: boolean;
}

export const useGeofences = () => {
  const [geofences, setGeofences] = useState<Geofence[]>([]);
  const [activeAlerts, setActiveAlerts] = useState<GeofenceAlert[]>([]);
  const [loading, setLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const { toast } = useToast();

  // Point-in-polygon algorithm
  const isPointInPolygon = useCallback((point: [number, number], polygon: number[][]) => {
    const [x, y] = point;
    let inside = false;

    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const [xi, yi] = polygon[i];
      const [xj, yj] = polygon[j];

      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) {
        inside = !inside;
      }
    }

    return inside;
  }, []);

  // Check if a point is inside any geofence
  const checkGeofenceViolations = useCallback((latitude: number, longitude: number) => {
    const point: [number, number] = [longitude, latitude];
    const violations: Geofence[] = [];

    geofences.forEach(geofence => {
      if (!geofence.active) return;

      // Check if geofence has expired
      if (geofence.expires_at && new Date(geofence.expires_at) < new Date()) {
        return;
      }

      // Check each polygon in the geometry
      geofence.geometry.coordinates.forEach(ring => {
        if (isPointInPolygon(point, ring)) {
          violations.push(geofence);
        }
      });
    });

    return violations;
  }, [geofences, isPointInPolygon]);

  // Fetch geofences from server
  const fetchGeofences = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('geofences')
        .select('*')
        .eq('active', true);

      if (error) {
        throw error;
      }

      // Type the data properly and ensure geometry format
      const typedGeofences: Geofence[] = (data || []).map(item => ({
        ...item,
        geometry: item.geometry as Geofence['geometry'],
        severity: item.severity as Geofence['severity']
      }));

      setGeofences(typedGeofences);
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Error fetching geofences:', error);
      toast({
        variant: "destructive",
        title: "Failed to load safety zones",
        description: "Using cached data if available"
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  // Create a new geofence alert
  const createGeofenceAlert = useCallback((geofence: Geofence) => {
    const alertId = `alert_${geofence.id}_${Date.now()}`;
    const alert: GeofenceAlert = {
      id: alertId,
      geofence,
      entered_at: new Date(),
      acknowledged: false
    };

    setActiveAlerts(prev => {
      // Don't duplicate alerts for the same geofence
      if (prev.some(a => a.geofence.id === geofence.id && !a.acknowledged)) {
        return prev;
      }
      return [...prev, alert];
    });

    // Show toast notification
    const severityColors = {
      safe: 'default',
      caution: 'default',
      restricted: 'destructive',
      danger: 'destructive'
    } as const;

    toast({
      variant: severityColors[geofence.severity],
      title: `Entered ${geofence.severity} zone`,
      description: geofence.name,
    });

    return alert;
  }, [toast]);

  // Acknowledge an alert
  const acknowledgeAlert = useCallback((alertId: string) => {
    setActiveAlerts(prev => 
      prev.map(alert => 
        alert.id === alertId 
          ? { ...alert, acknowledged: true }
          : alert
      )
    );
  }, []);

  // Clear acknowledged alerts after 5 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveAlerts(prev => 
        prev.filter(alert => 
          !alert.acknowledged || 
          Date.now() - alert.entered_at.getTime() < 5 * 60 * 1000
        )
      );
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  // Monitor location and check for geofence violations
  const monitorLocation = useCallback((latitude: number, longitude: number) => {
    const violations = checkGeofenceViolations(latitude, longitude);
    
    violations.forEach(geofence => {
      // Only create alert if it's a warning/danger zone
      if (geofence.severity === 'restricted' || geofence.severity === 'danger') {
        createGeofenceAlert(geofence);
      }
    });

    return violations;
  }, [checkGeofenceViolations, createGeofenceAlert]);

  // Load cached geofences from localStorage for offline use
  const loadCachedGeofences = useCallback(() => {
    try {
      const cached = localStorage.getItem('treksafe_geofences');
      if (cached) {
        const { data, timestamp } = JSON.parse(cached);
        // Use cached data if it's less than 24 hours old
        if (Date.now() - timestamp < 24 * 60 * 60 * 1000) {
          setGeofences(data);
          setLastUpdate(new Date(timestamp));
          return true;
        }
      }
    } catch (error) {
      console.error('Error loading cached geofences:', error);
    }
    return false;
  }, []);

  // Cache geofences to localStorage
  const cacheGeofences = useCallback((data: Geofence[]) => {
    try {
      localStorage.setItem('treksafe_geofences', JSON.stringify({
        data,
        timestamp: Date.now()
      }));
    } catch (error) {
      console.error('Error caching geofences:', error);
    }
  }, []);

  // Initialize geofences
  useEffect(() => {
    // Try to load cached data first
    const hasCachedData = loadCachedGeofences();
    
    // Always try to fetch fresh data
    fetchGeofences().then(() => {
      // Cache the fresh data
      cacheGeofences(geofences);
    });
  }, []);

  // Cache geofences whenever they update
  useEffect(() => {
    if (geofences.length > 0) {
      cacheGeofences(geofences);
    }
  }, [geofences, cacheGeofences]);

  // Subscribe to real-time geofence updates
  useEffect(() => {
    const channel = supabase
      .channel('geofences_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'geofences'
        },
        (payload) => {
          console.log('Geofence update received:', payload);
          fetchGeofences();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchGeofences]);

  return {
    geofences,
    activeAlerts,
    loading,
    lastUpdate,
    fetchGeofences,
    checkGeofenceViolations,
    monitorLocation,
    acknowledgeAlert,
    loadCachedGeofences
  };
};
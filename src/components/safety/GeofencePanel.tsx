import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useGeofences } from '@/hooks/useGeofences';
import { 
  MapPin, 
  Shield, 
  AlertTriangle, 
  CheckCircle,
  RefreshCw,
  Clock,
  Eye
} from 'lucide-react';

export const GeofencePanel: React.FC = () => {
  const {
    geofences,
    activeAlerts,
    loading,
    lastUpdate,
    fetchGeofences,
    acknowledgeAlert,
    monitorLocation
  } = useGeofences();
  
  const [testLocation, setTestLocation] = useState({ lat: 32.2396, lng: 77.1887 });

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'safe':
        return <Shield className="w-4 h-4 text-primary" />;
      case 'caution':
        return <Eye className="w-4 h-4 text-warning" />;
      case 'restricted':
        return <AlertTriangle className="w-4 h-4 text-orange-500" />;
      case 'danger':
        return <AlertTriangle className="w-4 h-4 text-destructive" />;
      default:
        return <MapPin className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'safe':
        return <Badge className="bg-primary/10 text-primary">Safe Zone</Badge>;
      case 'caution':
        return <Badge className="bg-warning/10 text-warning border-warning/20">Caution</Badge>;
      case 'restricted':
        return <Badge className="bg-orange-500/10 text-orange-500 border-orange-500/20">Restricted</Badge>;
      case 'danger':
        return <Badge variant="destructive">Danger Zone</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const testGeofenceDetection = () => {
    // Test with current location
    monitorLocation(testLocation.lat, testLocation.lng);
  };

  return (
    <div className="space-y-6">
      {/* Active Alerts */}
      {activeAlerts.length > 0 && (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-5 h-5" />
              Safety Zone Alerts
            </CardTitle>
            <CardDescription>
              You have entered restricted areas
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {activeAlerts.filter(alert => !alert.acknowledged).map((alert) => (
              <div 
                key={alert.id}
                className="flex items-center justify-between p-3 rounded-lg bg-background border border-destructive/20"
              >
                <div className="flex items-center gap-3">
                  {getSeverityIcon(alert.geofence.severity)}
                  <div>
                    <p className="font-medium text-foreground">{alert.geofence.name}</p>
                    <p className="text-sm text-muted-foreground">
                      Entered {alert.entered_at.toLocaleTimeString()}
                    </p>
                    {getSeverityBadge(alert.geofence.severity)}
                  </div>
                </div>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => acknowledgeAlert(alert.id)}
                >
                  Acknowledge
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Geofences Status */}
      <Card className="border-border/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Safety Zones
              </CardTitle>
              <CardDescription>
                {geofences.length} zones loaded
                {lastUpdate && (
                  <span className="ml-2 text-xs">
                    Last updated: {lastUpdate.toLocaleTimeString()}
                  </span>
                )}
              </CardDescription>
            </div>
            <Button 
              onClick={fetchGeofences}
              disabled={loading}
              variant="outline"
              size="sm"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Summary */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-primary" />
              <span className="text-sm">
                {geofences.filter(g => g.severity === 'safe').length} Safe zones
              </span>
            </div>
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-destructive" />
              <span className="text-sm">
                {geofences.filter(g => g.severity === 'danger').length} Danger zones
              </span>
            </div>
          </div>

          {/* Geofences List */}
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {geofences.map((geofence) => (
              <div 
                key={geofence.id}
                className="flex items-center justify-between p-2 rounded-lg bg-muted/30"
              >
                <div className="flex items-center gap-3">
                  {getSeverityIcon(geofence.severity)}
                  <div>
                    <p className="text-sm font-medium text-foreground">{geofence.name}</p>
                    <div className="flex items-center gap-2">
                      {getSeverityBadge(geofence.severity)}
                      {geofence.expires_at && (
                        <Badge variant="outline" className="text-xs">
                          <Clock className="w-3 h-3 mr-1" />
                          Expires {new Date(geofence.expires_at).toLocaleDateString()}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {geofence.active ? (
                    <CheckCircle className="w-4 h-4 text-primary" />
                  ) : (
                    <div className="w-4 h-4 rounded-full bg-muted border" />
                  )}
                </div>
              </div>
            ))}
            
            {geofences.length === 0 && !loading && (
              <div className="text-center py-6 text-muted-foreground">
                <MapPin className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>No safety zones loaded</p>
                <p className="text-xs">Check your internet connection</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Test Controls */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle>Test Geofence Detection</CardTitle>
          <CardDescription>
            Test geofence alerts with current location
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="text-sm">
              <div>Test Location: {testLocation.lat.toFixed(4)}, {testLocation.lng.toFixed(4)}</div>
            </div>
            <Button 
              onClick={testGeofenceDetection}
              variant="outline"
              className="w-full"
            >
              <MapPin className="w-4 h-4 mr-2" />
              Test Geofence Detection
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
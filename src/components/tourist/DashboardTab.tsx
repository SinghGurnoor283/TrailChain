import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Sun, 
  MapPin, 
  Wifi, 
  Battery, 
  Download,
  AlertTriangle,
  Mountain,
  Eye
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export const DashboardTab: React.FC = () => {
  const { profile } = useAuth();

  const hazardAlerts = [
    {
      id: 1,
      type: 'danger',
      title: 'Landslide Reported',
      location: 'Manali-Leh Highway, KM 45',
      time: '2 hours ago',
      severity: 'high'
    },
    {
      id: 2,
      type: 'warning',
      title: 'Wildlife Sighting',
      location: 'Rohtang Pass Area',
      time: '4 hours ago',
      severity: 'medium'
    },
    {
      id: 3,
      type: 'info',
      title: 'Weather Alert',
      location: 'High Altitude Areas',
      time: '6 hours ago',
      severity: 'low'
    }
  ];

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'high':
        return <Badge variant="destructive" className="text-xs">Critical</Badge>;
      case 'medium':
        return <Badge className="text-xs bg-warning/10 text-warning border-warning/20">Warning</Badge>;
      case 'low':
        return <Badge variant="secondary" className="text-xs">Info</Badge>;
      default:
        return <Badge variant="outline" className="text-xs">Unknown</Badge>;
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'danger':
        return <AlertTriangle className="w-4 h-4 text-destructive" />;
      case 'warning':
        return <Mountain className="w-4 h-4 text-warning" />;
      case 'info':
        return <Eye className="w-4 h-4 text-primary" />;
      default:
        return <AlertTriangle className="w-4 h-4 text-muted-foreground" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome Message */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-foreground">
          Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 18 ? 'Afternoon' : 'Evening'}!
        </h2>
        <p className="text-muted-foreground">
          Stay safe on your adventures, {profile?.full_name}
        </p>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-2xl flex items-center justify-center">
                <Sun className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Weather</p>
                <p className="text-xs text-muted-foreground">Clear, 22°C</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-2xl flex items-center justify-center">
                <MapPin className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">GPS Status</p>
                <p className="text-xs text-muted-foreground">High Accuracy</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-2xl flex items-center justify-center">
                <Wifi className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Connection</p>
                <p className="text-xs text-muted-foreground">4G Strong</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-2xl flex items-center justify-center">
                <Battery className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">Battery</p>
                <p className="text-xs text-muted-foreground">85% Good</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Local Hazard Alerts */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-lg">Local Hazard Alerts</CardTitle>
          <CardDescription>
            Real-time safety updates in your area
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {hazardAlerts.map((alert) => (
            <div 
              key={alert.id}
              className="flex items-start gap-3 p-3 rounded-2xl bg-muted/30 hover:bg-muted/50 transition-colors"
            >
              {getAlertIcon(alert.type)}
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-foreground">{alert.title}</p>
                  {getSeverityBadge(alert.severity)}
                </div>
                <p className="text-xs text-muted-foreground">{alert.location}</p>
                <p className="text-xs text-muted-foreground">{alert.time}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Offline Preparation */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-lg">Offline Preparation</CardTitle>
          <CardDescription>
            Download maps and safety data for offline use
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button className="w-full" variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Download Offline Map (Manali Region)
          </Button>
          <p className="text-xs text-muted-foreground mt-2 text-center">
            Recommended for remote areas with poor connectivity
          </p>
        </CardContent>
      </Card>
    </div>
  );
};
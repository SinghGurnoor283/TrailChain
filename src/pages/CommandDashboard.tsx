import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { 
  Map, 
  Users, 
  AlertTriangle, 
  Shield, 
  Activity,
  Phone,
  Clock,
  MapPin,
  Battery,
  Wifi
} from 'lucide-react';

interface Incident {
  id: string;
  user_id: string;
  device_id: string;
  incident_type: string;
  status: string;
  priority: number;
  location: any;
  telemetry: any;
  created_at: string;
  updated_at: string;
}

interface ActiveUser {
  id: string;
  full_name: string;
  last_seen: string;
  location: [number, number];
  battery: number;
  status: 'active' | 'offline' | 'alert';
}

const CommandDashboard: React.FC = () => {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [activeUsers, setActiveUsers] = useState<ActiveUser[]>([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeIncidents: 0,
    resolvedToday: 0,
    averageResponseTime: 0
  });
  const { toast } = useToast();

  // Fetch incidents
  const fetchIncidents = async () => {
    try {
      const { data, error } = await supabase
        .from('incidents')
        .select(`
          *,
          profiles:user_id(full_name, email)
        `)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      setIncidents(data || []);
      
      // Update stats
      const activeCount = data?.filter(i => i.status === 'open').length || 0;
      const today = new Date().toDateString();
      const resolvedToday = data?.filter(i => 
        i.status === 'resolved' && 
        new Date(i.updated_at).toDateString() === today
      ).length || 0;

      setStats(prev => ({
        ...prev,
        activeIncidents: activeCount,
        resolvedToday
      }));
    } catch (error) {
      console.error('Error fetching incidents:', error);
    }
  };

  // Fetch active users (mock data for demo)
  const fetchActiveUsers = async () => {
    const mockUsers: ActiveUser[] = [
      {
        id: '1',
        full_name: 'John Doe',
        last_seen: new Date(Date.now() - 300000).toISOString(), // 5 min ago
        location: [77.1887, 32.2396],
        battery: 85,
        status: 'active'
      },
      {
        id: '2', 
        full_name: 'Jane Smith',
        last_seen: new Date(Date.now() - 1800000).toISOString(), // 30 min ago
        location: [77.1900, 32.2400],
        battery: 45,
        status: 'offline'
      },
      {
        id: '3',
        full_name: 'Mike Johnson',
        last_seen: new Date(Date.now() - 120000).toISOString(), // 2 min ago
        location: [77.1875, 32.2380],
        battery: 15,
        status: 'alert'
      }
    ];
    
    setActiveUsers(mockUsers);
    setStats(prev => ({ ...prev, totalUsers: mockUsers.length }));
  };

  // Update incident status
  const updateIncidentStatus = async (incidentId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('incidents')
        .update({ 
          status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', incidentId);

      if (error) throw error;

      toast({
        title: "Incident Updated",
        description: `Incident marked as ${newStatus}`
      });

      fetchIncidents();
    } catch (error) {
      console.error('Error updating incident:', error);
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: "Could not update incident status"
      });
    }
  };

  // Get priority badge
  const getPriorityBadge = (priority: number) => {
    switch (priority) {
      case 1:
        return <Badge variant="destructive">Critical</Badge>;
      case 2:
        return <Badge className="bg-orange-500/10 text-orange-500 border-orange-500/20">High</Badge>;
      case 3:
        return <Badge className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20">Medium</Badge>;
      default:
        return <Badge variant="outline">Low</Badge>;
    }
  };

  // Get incident icon
  const getIncidentIcon = (type: string) => {
    switch (type) {
      case 'fall':
        return <AlertTriangle className="w-4 h-4 text-destructive" />;
      case 'immobility':
        return <Clock className="w-4 h-4 text-orange-500" />;
      case 'manual_sos':
        return <Phone className="w-4 h-4 text-destructive" />;
      case 'geofence_alert':
        return <MapPin className="w-4 h-4 text-yellow-500" />;
      default:
        return <AlertTriangle className="w-4 h-4 text-muted-foreground" />;
    }
  };

  // Format time since
  const formatTimeSince = (timestamp: string) => {
    const minutes = Math.floor((Date.now() - new Date(timestamp).getTime()) / 60000);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  useEffect(() => {
    fetchIncidents();
    fetchActiveUsers();

    // Subscribe to real-time incident updates
    const channel = supabase
      .channel('incidents_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'incidents'
        },
        (payload) => {
          console.log('Real-time incident update:', payload);
          fetchIncidents();
        }
      )
      .subscribe();

    // Refresh data every 30 seconds
    const interval = setInterval(() => {
      fetchIncidents();
      fetchActiveUsers();
    }, 30000);

    return () => {
      supabase.removeChannel(channel);
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">TrekSafe Command Center</h1>
            <p className="text-muted-foreground">Real-time safety monitoring and incident management</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
            <span className="text-sm text-muted-foreground">Live</span>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{stats.totalUsers}</p>
                  <p className="text-xs text-muted-foreground">Active Users</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-destructive/10 rounded-lg flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-destructive" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{stats.activeIncidents}</p>
                  <p className="text-xs text-muted-foreground">Active Incidents</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Shield className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{stats.resolvedToday}</p>
                  <p className="text-xs text-muted-foreground">Resolved Today</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Activity className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">2.5m</p>
                  <p className="text-xs text-muted-foreground">Avg Response</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="incidents" className="space-y-4">
          <TabsList>
            <TabsTrigger value="incidents">Active Incidents</TabsTrigger>
            <TabsTrigger value="users">Live Users</TabsTrigger>
            <TabsTrigger value="map">Live Map</TabsTrigger>
          </TabsList>

          <TabsContent value="incidents" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Active Incidents</CardTitle>
                <CardDescription>
                  Real-time incident monitoring and response
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {incidents.filter(i => i.status === 'open').map((incident) => (
                    <div 
                      key={incident.id}
                      className="flex items-center justify-between p-4 rounded-lg border bg-card"
                    >
                      <div className="flex items-center gap-4">
                        {getIncidentIcon(incident.incident_type)}
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-medium text-foreground capitalize">
                              {incident.incident_type.replace('_', ' ')}
                            </p>
                            {getPriorityBadge(incident.priority)}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {formatTimeSince(incident.created_at)} • Device: {incident.device_id}
                          </p>
                          {incident.telemetry?.location && (
                            <p className="text-xs text-muted-foreground font-mono">
                              {incident.telemetry.location.latitude?.toFixed(4)}, {incident.telemetry.location.longitude?.toFixed(4)}
                            </p>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => updateIncidentStatus(incident.id, 'acknowledged')}
                        >
                          Acknowledge
                        </Button>
                        <Button 
                          size="sm"
                          onClick={() => updateIncidentStatus(incident.id, 'resolved')}
                        >
                          Resolve
                        </Button>
                      </div>
                    </div>
                  ))}
                  
                  {incidents.filter(i => i.status === 'open').length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <Shield className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>No active incidents</p>
                      <p className="text-sm">All systems monitoring normally</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Live User Status</CardTitle>
                <CardDescription>
                  Real-time monitoring of active users
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3">
                  {activeUsers.map((user) => (
                    <div 
                      key={user.id}
                      className={`flex items-center justify-between p-4 rounded-lg border ${
                        user.status === 'alert' ? 'border-destructive/50 bg-destructive/5' :
                        user.status === 'active' ? 'border-primary/50 bg-primary/5' :
                        'border-border bg-card'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-3 h-3 rounded-full ${
                          user.status === 'active' ? 'bg-primary' :
                          user.status === 'alert' ? 'bg-destructive animate-pulse' :
                          'bg-muted-foreground'
                        }`} />
                        <div>
                          <p className="font-medium text-foreground">{user.full_name}</p>
                          <p className="text-sm text-muted-foreground">
                            Last seen: {formatTimeSince(user.last_seen)}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <Battery className={`w-4 h-4 ${
                            user.battery < 20 ? 'text-destructive' : 
                            user.battery < 50 ? 'text-orange-500' : 
                            'text-primary'
                          }`} />
                          <span className="text-sm">{user.battery}%</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground font-mono">
                            {user.location[1].toFixed(4)}, {user.location[0].toFixed(4)}
                          </span>
                        </div>
                        {user.status === 'alert' && (
                          <Button size="sm" variant="destructive">
                            <Phone className="w-4 h-4 mr-2" />
                            Contact
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="map" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Live Map View</CardTitle>
                <CardDescription>
                  Real-time user locations and safety zones
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-96 bg-muted rounded-lg flex items-center justify-center">
                  <div className="text-center space-y-2">
                    <Map className="w-12 h-12 mx-auto text-muted-foreground" />
                    <p className="text-muted-foreground">Interactive map view</p>
                    <p className="text-sm text-muted-foreground">
                      Real-time user tracking and geofence visualization
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default CommandDashboard;
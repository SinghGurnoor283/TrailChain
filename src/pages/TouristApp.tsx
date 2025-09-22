import React from 'react';
import { Navigate } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';
import { DashboardTab } from '@/components/tourist/DashboardTab';
import { MapTab } from '@/components/tourist/MapTab';
import { DigitalIDTab } from '@/components/tourist/DigitalIDTab';
import { SOSTab } from '@/components/tourist/SOSTab';
import { FallDetectionPanel } from '@/components/safety/FallDetectionPanel';
import { GeofencePanel } from '@/components/safety/GeofencePanel';
import { TouristHeader } from '@/components/tourist/TouristHeader';
import { Home, Map, CreditCard, AlertTriangle, Shield } from 'lucide-react';

const TouristApp: React.FC = () => {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-muted-foreground">Loading TrekSafe...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  if (!profile || profile.verification_status === 'unverified') {
    return <Navigate to="/id-upload" replace />;
  }

  return (
    <div className="min-h-screen bg-background">
      <TouristHeader />
      
      <main className="pb-20"> {/* Add padding for bottom navigation */}
        <Tabs defaultValue="dashboard" className="w-full">
          <div className="px-4 pt-4">
            <TabsContent value="dashboard" className="mt-0">
              <DashboardTab />
            </TabsContent>
            
            <TabsContent value="map" className="mt-0">
              <MapTab />
            </TabsContent>
            
            <TabsContent value="digital-id" className="mt-0">
              <DigitalIDTab />
            </TabsContent>
            
            <TabsContent value="sos" className="mt-0">
              <SOSTab />
            </TabsContent>
            
            <TabsContent value="safety" className="mt-0">
              <div className="space-y-6">
                <FallDetectionPanel />
                <GeofencePanel />
              </div>
            </TabsContent>
          </div>
          
          {/* Bottom Navigation */}
          <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-border">
            <TabsList className="grid w-full grid-cols-5 rounded-none bg-transparent h-16">
              <TabsTrigger 
                value="dashboard" 
                className="flex flex-col gap-1 py-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary"
              >
                <Home className="w-4 h-4" />
                <span className="text-xs">Dashboard</span>
              </TabsTrigger>
              
              <TabsTrigger 
                value="map" 
                className="flex flex-col gap-1 py-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary"
              >
                <Map className="w-4 h-4" />
                <span className="text-xs">Map</span>
              </TabsTrigger>
              
              <TabsTrigger 
                value="safety" 
                className="flex flex-col gap-1 py-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary"
              >
                <Shield className="w-4 h-4" />
                <span className="text-xs">Safety</span>
              </TabsTrigger>
              
              <TabsTrigger 
                value="digital-id" 
                className="flex flex-col gap-1 py-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary"
              >
                <CreditCard className="w-4 h-4" />
                <span className="text-xs">ID</span>
              </TabsTrigger>
              
              <TabsTrigger 
                value="sos" 
                className="flex flex-col gap-1 py-2 data-[state=active]:bg-destructive/10 data-[state=active]:text-destructive"
              >
                <AlertTriangle className="w-4 h-4" />
                <span className="text-xs">SOS</span>
              </TabsTrigger>
            </TabsList>
          </div>
        </Tabs>
      </main>
    </div>
  );
};

export default TouristApp;
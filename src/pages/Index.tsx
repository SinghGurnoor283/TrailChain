import React from 'react';
import { Navigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { Shield, MapPin, QrCode, Users } from 'lucide-react';

const Index = () => {
  const { user, loading } = useAuth();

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

  if (user) {
    return <Navigate to="/app" replace />;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center space-y-8 max-w-4xl mx-auto">
          {/* Logo */}
          <div className="flex justify-center">
            <div className="w-20 h-20 bg-primary rounded-2xl flex items-center justify-center">
              <Shield className="w-10 h-10 text-primary-foreground" />
            </div>
          </div>
          
          {/* Title */}
          <div className="space-y-4">
            <h1 className="text-5xl font-bold text-foreground">TrekSafe</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Your Adventure, Secured by Blockchain. The first decentralized identity system for adventure tourism.
            </p>
          </div>

          {/* CTA Button */}
          <div className="pt-8">
            <Button 
              size="lg" 
              className="text-lg px-8 py-6"
              onClick={() => window.location.href = '/auth'}
            >
              Start Your Safe Journey
            </Button>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="container mx-auto px-4 pb-16">
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <Card className="border-border/50">
            <CardHeader className="text-center">
              <QrCode className="w-12 h-12 text-primary mx-auto" />
              <CardTitle>Blockchain Identity</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-center">
                Secure, tamper-proof digital identity with QR verification for authorities and hotels.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardHeader className="text-center">
              <MapPin className="w-12 h-12 text-primary mx-auto" />
              <CardTitle>Real-time Safety</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-center">
                Live safety zones, hazard alerts, and GPS tracking for emergency response.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardHeader className="text-center">
              <Users className="w-12 h-12 text-primary mx-auto" />
              <CardTitle>Authority Dashboard</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-center">
                Comprehensive monitoring system for tour operators and emergency services.
              </CardDescription>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Index;

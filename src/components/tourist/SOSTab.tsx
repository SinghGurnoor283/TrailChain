import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { 
  AlertTriangle, 
  Phone, 
  MapPin, 
  Clock,
  Shield,
  Zap,
  Users,
  CheckCircle
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export const SOSTab: React.FC = () => {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [isPressed, setIsPressed] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [sosActive, setSosActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const emergencyContacts = [
    { name: 'Local Police', number: '100', icon: Shield },
    { name: 'Medical Emergency', number: '108', icon: Phone },
    { name: 'Tourist Helpline', number: '1363', icon: Users },
  ];

  const triggerSOS = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      // Get user location (mock coordinates for demo)
      const mockLocation = { lat: 32.2396, lng: 77.1887 };

      // Create SOS alert in database
      const { error } = await supabase
        .from('sos_alerts')
        .insert({
          user_id: user.id,
          location_lat: mockLocation.lat,
          location_lng: mockLocation.lng,
          message: 'Emergency assistance required - SOS triggered',
        });

      if (error) {
        throw error;
      }

      setSosActive(true);
      
      toast({
        title: "SOS Alert Sent!",
        description: "Emergency services have been notified of your location and situation.",
      });

      // Auto-deactivate after 10 minutes (for demo purposes)
      setTimeout(() => {
        setSosActive(false);
      }, 10 * 60 * 1000);

    } catch (error) {
      console.error('Error sending SOS:', error);
      toast({
        variant: "destructive",
        title: "SOS Failed",
        description: "Failed to send SOS alert. Please try calling emergency services directly.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLongPressStart = () => {
    setIsPressed(true);
    setCountdown(3);

    // Start countdown
    intervalRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Trigger SOS after 3 seconds
    timeoutRef.current = setTimeout(() => {
      triggerSOS();
      handleLongPressEnd();
    }, 3000);
  };

  const handleLongPressEnd = () => {
    setIsPressed(false);
    setCountdown(0);
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const deactivateSOS = async () => {
    if (!user) return;

    try {
      // Update SOS alerts to resolved status
      const { error } = await supabase
        .from('sos_alerts')
        .update({ status: 'resolved' })
        .eq('user_id', user.id)
        .eq('status', 'active');

      if (error) {
        throw error;
      }

      setSosActive(false);
      
      toast({
        title: "SOS Deactivated",
        description: "Emergency alert has been marked as resolved.",
      });

    } catch (error) {
      console.error('Error deactivating SOS:', error);
    }
  };

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-bold text-foreground">Emergency SOS</h2>
        <p className="text-sm text-muted-foreground">
          Hold the SOS button for 3 seconds to alert emergency services
        </p>
      </div>

      {/* SOS Status */}
      {sosActive && (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-destructive rounded-full animate-pulse" />
              <div className="flex-1">
                <p className="font-medium text-destructive">SOS Alert Active</p>
                <p className="text-sm text-muted-foreground">
                  Emergency services have been notified
                </p>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={deactivateSOS}
                className="border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
              >
                Deactivate
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main SOS Button */}
      <div className="flex justify-center">
        <div className="relative">
          <Button
            className={`w-48 h-48 rounded-full text-white font-bold text-2xl transition-all duration-200 ${
              isPressed 
                ? 'bg-destructive/80 scale-95' 
                : 'bg-destructive hover:bg-destructive/90'
            } ${sosActive ? 'opacity-50 cursor-not-allowed' : ''}`}
            disabled={sosActive || isLoading}
            onMouseDown={handleLongPressStart}
            onMouseUp={handleLongPressEnd}
            onMouseLeave={handleLongPressEnd}
            onTouchStart={handleLongPressStart}
            onTouchEnd={handleLongPressEnd}
          >
            <div className="text-center space-y-2">
              <AlertTriangle className="w-12 h-12 mx-auto" />
              <div>SOS</div>
              {countdown > 0 && (
                <div className="text-lg">{countdown}</div>
              )}
            </div>
          </Button>
          
          {/* Countdown Ring */}
          {isPressed && countdown > 0 && (
            <div className="absolute inset-0 w-48 h-48">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  stroke="currentColor"
                  strokeWidth="2"
                  fill="none"
                  className="text-destructive/30"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                  strokeDasharray={`${2 * Math.PI * 45}`}
                  strokeDashoffset={`${2 * Math.PI * 45 * (countdown / 3)}`}
                  className="text-destructive transition-all duration-1000 ease-linear"
                />
              </svg>
            </div>
          )}
        </div>
      </div>

      {/* Instructions */}
      <Card className="border-border/50">
        <CardContent className="p-4 text-center space-y-3">
          <Zap className="w-8 h-8 text-primary mx-auto" />
          <div>
            <p className="font-medium text-foreground">Hold to Activate</p>
            <p className="text-sm text-muted-foreground">
              Press and hold the SOS button for 3 seconds to send an emergency alert with your location
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Emergency Contacts */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-lg">Emergency Contacts</CardTitle>
          <CardDescription>
            Quick access to local emergency services
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {emergencyContacts.map((contact, index) => (
            <div 
              key={index}
              className="flex items-center gap-3 p-3 rounded-2xl bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer"
              onClick={() => {
                if (typeof window !== 'undefined' && 'navigator' in window) {
                  window.open(`tel:${contact.number}`, '_self');
                }
              }}
            >
              <div className="w-10 h-10 bg-primary/10 rounded-2xl flex items-center justify-center">
                <contact.icon className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-foreground">{contact.name}</p>
                <p className="text-sm text-muted-foreground">{contact.number}</p>
              </div>
              <Phone className="w-4 h-4 text-muted-foreground" />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Current Location */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Current Location
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <p className="text-sm text-foreground">Manali, Himachal Pradesh</p>
            <p className="text-xs text-muted-foreground font-mono">
              32.2396°N, 77.1887°E
            </p>
            <Badge variant="outline" className="text-xs">
              <Clock className="w-3 h-3 mr-1" />
              Last updated: {new Date().toLocaleTimeString()}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Safety Tips */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-lg">Safety Tips</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <div className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" />
            <p>Only use SOS for genuine emergencies</p>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" />
            <p>Ensure your location services are enabled</p>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" />
            <p>Keep your phone charged in remote areas</p>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" />
            <p>Inform others of your travel plans</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
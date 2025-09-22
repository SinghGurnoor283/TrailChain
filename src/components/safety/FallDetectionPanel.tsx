import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { useSensorMonitoring } from '@/hooks/useSensorMonitoring';
import { 
  Activity, 
  AlertTriangle, 
  Clock, 
  Settings, 
  Play, 
  Pause, 
  Zap,
  Shield
} from 'lucide-react';

export const FallDetectionPanel: React.FC = () => {
  const {
    isMonitoring,
    sensorData,
    fallDetected,
    immobilityDetected,
    config,
    startMonitoring,
    stopMonitoring,
    updateConfig,
    simulateFall,
    lastMovementTime
  } = useSensorMonitoring();

  const formatTimeSinceMovement = () => {
    const seconds = Math.floor((Date.now() - lastMovementTime) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ${minutes % 60}m ago`;
  };

  return (
    <div className="space-y-6">
      {/* Monitoring Status */}
      <Card className={`border-2 ${isMonitoring ? 'border-primary/50 bg-primary/5' : 'border-border/50'}`}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Fall Detection
              </CardTitle>
              <CardDescription>
                {isMonitoring ? 'Actively monitoring for falls and immobility' : 'Monitoring is disabled'}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              {isMonitoring && (
                <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
              )}
              <Button 
                onClick={isMonitoring ? stopMonitoring : startMonitoring}
                variant={isMonitoring ? "outline" : "default"}
                size="sm"
              >
                {isMonitoring ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
                {isMonitoring ? 'Stop' : 'Start'}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Active Alerts */}
          {(fallDetected || immobilityDetected) && (
            <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-destructive" />
                <span className="font-medium text-destructive">Active Alert</span>
              </div>
              {fallDetected && (
                <Badge variant="destructive" className="mr-2">Fall Detected</Badge>
              )}
              {immobilityDetected && (
                <Badge variant="outline" className="border-warning text-warning">Immobility Detected</Badge>
              )}
            </div>
          )}

          {/* Sensor Data */}
          {isMonitoring && sensorData && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium">Accelerometer</span>
                </div>
                <div className="text-xs text-muted-foreground font-mono">
                  <div>X: {sensorData.accelerometer.x.toFixed(2)}g</div>
                  <div>Y: {sensorData.accelerometer.y.toFixed(2)}g</div>
                  <div>Z: {sensorData.accelerometer.z.toFixed(2)}g</div>
                  <div>Mag: {sensorData.accelerometer.magnitude.toFixed(2)}g</div>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium">Last Movement</span>
                </div>
                <div className="text-xs text-muted-foreground">
                  {formatTimeSinceMovement()}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Configuration */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Detection Settings
          </CardTitle>
          <CardDescription>
            Adjust sensitivity and thresholds for fall detection
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Enable/Disable */}
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium">Enable Detection</div>
              <div className="text-sm text-muted-foreground">
                Turn fall and immobility detection on or off
              </div>
            </div>
            <Switch
              checked={config.enabled}
              onCheckedChange={(enabled) => updateConfig({ enabled })}
            />
          </div>

          {/* Fall Threshold */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">Fall Sensitivity</div>
                <div className="text-sm text-muted-foreground">
                  {config.fallThreshold.toFixed(1)}g threshold
                </div>
              </div>
              <Badge variant="outline" className="text-xs">
                {config.fallThreshold < 2.0 ? 'High' : config.fallThreshold < 3.0 ? 'Medium' : 'Low'}
              </Badge>
            </div>
            <Slider
              value={[config.fallThreshold]}
              onValueChange={([value]) => updateConfig({ fallThreshold: value })}
              min={1.5}
              max={4.0}
              step={0.1}
              className="w-full"
            />
          </div>

          {/* Immobility Threshold */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">Immobility Timeout</div>
                <div className="text-sm text-muted-foreground">
                  Alert after {Math.floor(config.immobilityThreshold / 60)} minutes
                </div>
              </div>
            </div>
            <Slider
              value={[config.immobilityThreshold]}
              onValueChange={([value]) => updateConfig({ immobilityThreshold: value })}
              min={60}
              max={1800}
              step={60}
              className="w-full"
            />
          </div>
        </CardContent>
      </Card>

      {/* Test Controls */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5" />
            Test Functions
          </CardTitle>
          <CardDescription>
            Test fall detection system (for development only)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            onClick={simulateFall}
            variant="outline"
            disabled={!isMonitoring}
            className="w-full"
          >
            <AlertTriangle className="w-4 h-4 mr-2" />
            Simulate Fall Detection
          </Button>
          <p className="text-xs text-muted-foreground mt-2 text-center">
            This will trigger a test fall alert
          </p>
        </CardContent>
      </Card>
    </div>
  );
};
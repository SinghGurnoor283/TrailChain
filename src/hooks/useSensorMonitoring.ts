import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

interface SensorData {
  accelerometer: {
    x: number;
    y: number;
    z: number;
    magnitude: number;
  };
  location: {
    latitude: number;
    longitude: number;
    accuracy: number;
    altitude?: number;
  };
  battery: number;
  timestamp: number;
}

interface FallDetectionConfig {
  fallThreshold: number; // G-force threshold for fall detection
  immobilityThreshold: number; // seconds of immobility to trigger alert
  enabled: boolean;
}

export const useSensorMonitoring = () => {
  const { user } = useAuth();
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [sensorData, setSensorData] = useState<SensorData | null>(null);
  const [fallDetected, setFallDetected] = useState(false);
  const [immobilityDetected, setImmobilityDetected] = useState(false);
  const [lastMovementTime, setLastMovementTime] = useState(Date.now());
  const [config, setConfig] = useState<FallDetectionConfig>({
    fallThreshold: 2.5, // 2.5G threshold for fall detection
    immobilityThreshold: 300, // 5 minutes
    enabled: true
  });

  // Mock sensor data generation (in real app, this would use actual device sensors)
  const generateMockSensorData = useCallback((): SensorData => {
    const baseAccel = 1.0; // Base 1G gravity
    const variation = (Math.random() - 0.5) * 0.2; // Small random movement
    
    return {
      accelerometer: {
        x: variation,
        y: variation * 0.5,
        z: baseAccel + variation,
        magnitude: Math.sqrt(variation * variation + (variation * 0.5) * (variation * 0.5) + (baseAccel + variation) * (baseAccel + variation))
      },
      location: {
        latitude: 32.2396 + (Math.random() - 0.5) * 0.001,
        longitude: 77.1887 + (Math.random() - 0.5) * 0.001,
        accuracy: 5 + Math.random() * 10,
        altitude: 2050 + Math.random() * 50
      },
      battery: 85 + Math.random() * 10,
      timestamp: Date.now()
    };
  }, []);

  // Fall detection algorithm
  const detectFall = useCallback((accelData: SensorData['accelerometer']) => {
    if (!config.enabled) return false;
    
    // Simple fall detection: sudden spike in acceleration magnitude
    if (accelData.magnitude > config.fallThreshold + 1.0) { // Above normal gravity + threshold
      console.log('Potential fall detected:', accelData.magnitude);
      return true;
    }
    return false;
  }, [config]);

  // Immobility detection
  const detectImmobility = useCallback((accelData: SensorData['accelerometer']) => {
    const currentTime = Date.now();
    const movementThreshold = 0.1; // Small movement threshold
    
    // Check if there's significant movement
    if (Math.abs(accelData.x) > movementThreshold || 
        Math.abs(accelData.y) > movementThreshold || 
        Math.abs(accelData.z - 1.0) > movementThreshold) {
      setLastMovementTime(currentTime);
      return false;
    }
    
    // Check if immobile for too long
    const immobilityDuration = (currentTime - lastMovementTime) / 1000;
    return immobilityDuration > config.immobilityThreshold;
  }, [lastMovementTime, config.immobilityThreshold]);

  // Send sensor data to backend
  const sendSensorPing = useCallback(async (data: SensorData) => {
    if (!user) return;

    try {
      const response = await supabase.functions.invoke('sensor-ping', {
        body: {
          user_id: user.id,
          device_id: `device_${user.id}`,
          timestamp: data.timestamp,
          location: data.location,
          accelerometer: data.accelerometer,
          battery: data.battery,
          fall_detected: fallDetected,
          immobility_detected: immobilityDetected
        }
      });

      if (response.error) {
        console.error('Error sending sensor ping:', response.error);
      }
    } catch (error) {
      console.error('Failed to send sensor ping:', error);
    }
  }, [user, fallDetected, immobilityDetected]);

  // Create incident when fall or immobility detected
  const createIncident = useCallback(async (type: 'fall' | 'immobility', data: SensorData) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('incidents')
        .insert({
          user_id: user.id,
          device_id: `device_${user.id}`,
          incident_type: type,
          status: 'open',
          priority: type === 'fall' ? 1 : 2, // Fall is higher priority
          location: `POINT(${data.location.longitude} ${data.location.latitude})`,
          telemetry: {
            accelerometer: data.accelerometer,
            location: data.location,
            battery: data.battery,
            detection_confidence: type === 'fall' ? 0.8 : 0.6
          }
        });

      if (error) {
        throw error;
      }

      console.log(`${type} incident created successfully`);
    } catch (error) {
      console.error(`Error creating ${type} incident:`, error);
    }
  }, [user]);

  // Main monitoring loop
  useEffect(() => {
    if (!isMonitoring || !config.enabled) return;

    const interval = setInterval(() => {
      const data = generateMockSensorData();
      setSensorData(data);

      // Run detection algorithms
      const fallDetectedNow = detectFall(data.accelerometer);
      const immobilityDetectedNow = detectImmobility(data.accelerometer);

      // Update detection states
      if (fallDetectedNow && !fallDetected) {
        setFallDetected(true);
        createIncident('fall', data);
        // Auto-reset after 30 seconds
        setTimeout(() => setFallDetected(false), 30000);
      }

      if (immobilityDetectedNow && !immobilityDetected) {
        setImmobilityDetected(true);
        createIncident('immobility', data);
        // Auto-reset after 60 seconds
        setTimeout(() => setImmobilityDetected(false), 60000);
      }

      // Send periodic sensor pings (every 30 seconds)
      if (Math.floor(data.timestamp / 30000) !== Math.floor((data.timestamp - 1000) / 30000)) {
        sendSensorPing(data);
      }
    }, 1000); // Update every second

    return () => clearInterval(interval);
  }, [isMonitoring, config.enabled, detectFall, detectImmobility, createIncident, sendSensorPing, fallDetected, immobilityDetected]);

  const startMonitoring = useCallback(() => {
    console.log('Starting sensor monitoring...');
    setIsMonitoring(true);
    setLastMovementTime(Date.now());
  }, []);

  const stopMonitoring = useCallback(() => {
    console.log('Stopping sensor monitoring...');
    setIsMonitoring(false);
    setFallDetected(false);
    setImmobilityDetected(false);
  }, []);

  const updateConfig = useCallback((newConfig: Partial<FallDetectionConfig>) => {
    setConfig(prev => ({ ...prev, ...newConfig }));
  }, []);

  // Simulate fall (for testing)
  const simulateFall = useCallback(() => {
    if (!isMonitoring) return;
    
    const fallData = generateMockSensorData();
    fallData.accelerometer.magnitude = config.fallThreshold + 1.5; // Strong fall signal
    
    setSensorData(fallData);
    setFallDetected(true);
    createIncident('fall', fallData);
    
    // Auto-reset after 30 seconds
    setTimeout(() => setFallDetected(false), 30000);
  }, [isMonitoring, config.fallThreshold, generateMockSensorData, createIncident]);

  return {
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
  };
};
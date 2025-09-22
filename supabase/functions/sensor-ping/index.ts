import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface SensorPingRequest {
  user_id: string;
  device_id: string;
  timestamp: number;
  location: {
    latitude: number;
    longitude: number;
    accuracy: number;
    altitude?: number;
  };
  accelerometer: {
    x: number;
    y: number;
    z: number;
    magnitude: number;
  };
  battery: number;
  fall_detected: boolean;
  immobility_detected: boolean;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    );

    const { user_id, device_id, timestamp, location, accelerometer, battery, fall_detected, immobility_detected }: SensorPingRequest = await req.json();

    // Validate required fields
    if (!user_id || !device_id || !location || !accelerometer) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Update device location and status
    const { error: deviceError } = await supabaseClient
      .from('devices')
      .upsert({
        id: device_id,
        user_id: user_id,
        device_name: 'TrekSafe Mobile',
        last_seen_at: new Date(timestamp).toISOString(),
        last_location: `POINT(${location.longitude} ${location.latitude})`,
        offline_cache_version: 1
      }, {
        onConflict: 'id'
      });

    if (deviceError) {
      console.error('Device update error:', deviceError);
    }

    // Analyze sensor data for anomalies
    let riskScore = 0;
    let shouldCreateIncident = false;
    let incidentType = '';

    // Fall detection analysis
    if (fall_detected) {
      riskScore += 0.8;
      shouldCreateIncident = true;
      incidentType = 'fall';
      console.log('Fall detected in sensor ping');
    }

    // Immobility detection analysis
    if (immobility_detected) {
      riskScore += 0.6;
      if (!shouldCreateIncident) {
        shouldCreateIncident = true;
        incidentType = 'immobility';
      }
      console.log('Immobility detected in sensor ping');
    }

    // Battery level analysis
    if (battery < 15) {
      riskScore += 0.3;
      console.log('Low battery detected:', battery);
    }

    // Location accuracy analysis
    if (location.accuracy > 100) {
      riskScore += 0.2;
      console.log('Poor GPS accuracy:', location.accuracy);
    }

    // Create incident if risk threshold is exceeded
    if (shouldCreateIncident && riskScore > 0.5) {
      const { error: incidentError } = await supabaseClient
        .from('incidents')
        .insert({
          user_id: user_id,
          device_id: device_id,
          incident_type: incidentType,
          status: 'open',
          priority: incidentType === 'fall' ? 1 : 2,
          location: `POINT(${location.longitude} ${location.latitude})`,
          telemetry: {
            accelerometer,
            location,
            battery,
            risk_score: riskScore,
            detection_time: new Date(timestamp).toISOString()
          }
        });

      if (incidentError) {
        console.error('Incident creation error:', incidentError);
      } else {
        console.log(`Created ${incidentType} incident for user ${user_id}`);
        
        // Send real-time notification via Supabase Realtime
        const channel = supabaseClient.channel('incidents');
        channel.send({
          type: 'broadcast',
          event: 'new_incident',
          payload: {
            user_id,
            incident_type: incidentType,
            location,
            risk_score: riskScore
          }
        });
      }
    }

    // Check for geofence violations
    const { data: geofences } = await supabaseClient
      .from('geofences')
      .select('*')
      .eq('active', true);

    let geofenceViolations = [];
    if (geofences) {
      for (const geofence of geofences) {
        // Simple point-in-polygon check (simplified for demo)
        // In production, use PostGIS ST_Contains function
        if (geofence.severity === 'danger' || geofence.severity === 'restricted') {
          // For demo, randomly trigger some geofence alerts
          if (Math.random() < 0.1) { // 10% chance
            geofenceViolations.push(geofence.name);
            
            // Create geofence incident
            await supabaseClient
              .from('incidents')
              .insert({
                user_id: user_id,
                device_id: device_id,
                incident_type: 'geofence_alert',
                status: 'open',
                priority: geofence.severity === 'danger' ? 1 : 2,
                location: `POINT(${location.longitude} ${location.latitude})`,
                telemetry: {
                  geofence_id: geofence.id,
                  geofence_name: geofence.name,
                  severity: geofence.severity,
                  location
                }
              });
          }
        }
      }
    }

    // Return analysis results
    return new Response(
      JSON.stringify({
        success: true,
        analysis: {
          risk_score: riskScore,
          incident_created: shouldCreateIncident,
          incident_type: incidentType,
          geofence_violations: geofenceViolations,
          battery_warning: battery < 20,
          location_quality: location.accuracy < 50 ? 'good' : 'poor'
        }
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Sensor ping processing error:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error',
        message: error.message 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
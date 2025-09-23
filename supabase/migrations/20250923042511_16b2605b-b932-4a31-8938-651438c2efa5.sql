-- Fix RLS policies for geofences table to allow tourists to read active geofences
-- Drop existing policies that might be conflicting
DROP POLICY IF EXISTS "Operators can manage geofences" ON public.geofences;
DROP POLICY IF EXISTS "Users can read active geofences" ON public.geofences;

-- Create new, clearer policies
CREATE POLICY "Anyone can read active geofences" 
ON public.geofences 
FOR SELECT 
USING (active = true);

CREATE POLICY "Authenticated users can read active geofences" 
ON public.geofences 
FOR SELECT 
TO authenticated
USING (active = true);

-- Create some sample geofences for testing
INSERT INTO public.geofences (name, geometry, severity, creator_id, active) VALUES
('Safe Tourist Zone', 
 ST_GeomFromGeoJSON('{"type":"Polygon","coordinates":[[[77.1800,32.2450],[77.1900,32.2500],[77.1950,32.2480],[77.1920,32.2420],[77.1850,32.2400],[77.1800,32.2450]]]}'), 
 'safe', 
 (SELECT id FROM auth.users LIMIT 1),
 true),
('Caution Area', 
 ST_GeomFromGeoJSON('{"type":"Polygon","coordinates":[[[77.1750,32.2350],[77.1850,32.2400],[77.1900,32.2380],[77.1880,32.2320],[77.1800,32.2300],[77.1750,32.2350]]]}'), 
 'caution', 
 (SELECT id FROM auth.users LIMIT 1),
 true),
('Restricted Zone', 
 ST_GeomFromGeoJSON('{"type":"Polygon","coordinates":[[[77.1950,32.2250],[77.2050,32.2300],[77.2100,32.2280],[77.2080,32.2220],[77.2000,32.2200],[77.1950,32.2250]]]}'), 
 'restricted', 
 (SELECT id FROM auth.users LIMIT 1),
 true);
-- Fix foreign key constraint in geofences table to reference profiles instead of users
-- Drop the existing foreign key constraint
ALTER TABLE public.geofences DROP CONSTRAINT IF EXISTS geofences_creator_id_fkey;

-- Add new foreign key constraint referencing profiles table
ALTER TABLE public.geofences 
ADD CONSTRAINT geofences_creator_id_fkey 
FOREIGN KEY (creator_id) REFERENCES public.profiles(user_id);

-- Now create some sample geofences for testing
INSERT INTO public.geofences (name, geometry, severity, creator_id, active) VALUES
('Safe Tourist Zone', 
 ST_GeomFromGeoJSON('{"type":"Polygon","coordinates":[[[77.1800,32.2450],[77.1900,32.2500],[77.1950,32.2480],[77.1920,32.2420],[77.1850,32.2400],[77.1800,32.2450]]]}'), 
 'safe', 
 (SELECT user_id FROM public.profiles LIMIT 1),
 true),
('Caution Area', 
 ST_GeomFromGeoJSON('{"type":"Polygon","coordinates":[[[77.1750,32.2350],[77.1850,32.2400],[77.1900,32.2380],[77.1880,32.2320],[77.1800,32.2300],[77.1750,32.2350]]]}'), 
 'caution', 
 (SELECT user_id FROM public.profiles LIMIT 1),
 true),
('Restricted Zone', 
 ST_GeomFromGeoJSON('{"type":"Polygon","coordinates":[[[77.1950,32.2250],[77.2050,32.2300],[77.2100,32.2280],[77.2080,32.2220],[77.2000,32.2200],[77.1950,32.2250]]]}'), 
 'restricted', 
 (SELECT user_id FROM public.profiles LIMIT 1),
 true);
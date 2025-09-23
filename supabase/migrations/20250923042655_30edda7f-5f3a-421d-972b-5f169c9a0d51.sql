-- Create some sample geofences for testing
-- First, let's get a valid user_id from profiles table and use it for creator_id
DO $$
DECLARE
    sample_user_id uuid;
BEGIN
    -- Get the first user from profiles table
    SELECT user_id INTO sample_user_id FROM public.profiles LIMIT 1;
    
    -- If we have a user, create sample geofences
    IF sample_user_id IS NOT NULL THEN
        INSERT INTO public.geofences (name, geometry, severity, creator_id, active) VALUES
        ('Safe Tourist Zone', 
         ST_GeomFromGeoJSON('{"type":"Polygon","coordinates":[[[77.1800,32.2450],[77.1900,32.2500],[77.1950,32.2480],[77.1920,32.2420],[77.1850,32.2400],[77.1800,32.2450]]]}'), 
         'safe', 
         sample_user_id,
         true),
        ('Caution Area', 
         ST_GeomFromGeoJSON('{"type":"Polygon","coordinates":[[[77.1750,32.2350],[77.1850,32.2400],[77.1900,32.2380],[77.1880,32.2320],[77.1800,32.2300],[77.1750,32.2350]]]}'), 
         'caution', 
         sample_user_id,
         true),
        ('Restricted Zone', 
         ST_GeomFromGeoJSON('{"type":"Polygon","coordinates":[[[77.1950,32.2250],[77.2050,32.2300],[77.2100,32.2280],[77.2080,32.2220],[77.2000,32.2200],[77.1950,32.2250]]]}'), 
         'restricted', 
         sample_user_id,
         true);
    END IF;
END $$;
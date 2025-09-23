-- Fix RLS policies for geofences table to allow tourists to read active geofences
-- Drop existing policies that might be conflicting
DROP POLICY IF EXISTS "Operators can manage geofences" ON public.geofences;
DROP POLICY IF EXISTS "Users can read active geofences" ON public.geofences;

-- Create simple policy that allows authenticated users to read active geofences
CREATE POLICY "Authenticated users can read active geofences" 
ON public.geofences 
FOR SELECT 
TO authenticated
USING (active = true);
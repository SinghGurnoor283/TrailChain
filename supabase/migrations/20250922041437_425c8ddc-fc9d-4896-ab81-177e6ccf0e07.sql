-- Fix the generate_blockchain_hash function to properly call digest
CREATE OR REPLACE FUNCTION public.generate_blockchain_hash(user_email text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  RETURN 'trek_' || encode(digest(user_email || current_timestamp::text, 'sha256'::text), 'hex');
END;
$$;
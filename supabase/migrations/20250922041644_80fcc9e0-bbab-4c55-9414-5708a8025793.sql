-- Drop the current function and recreate without digest
DROP FUNCTION IF EXISTS public.generate_blockchain_hash(text);

-- Create a simpler blockchain hash function using built-in functions
CREATE OR REPLACE FUNCTION public.generate_blockchain_hash(user_email text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- Use a simple hash based on email and timestamp without requiring pgcrypto
  RETURN 'trek_' || encode(sha256((user_email || extract(epoch from current_timestamp)::text)::bytea), 'hex');
END;
$$;
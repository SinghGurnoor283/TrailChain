-- Fix search_path security issue for generate_blockchain_hash function
CREATE OR REPLACE FUNCTION generate_blockchain_hash(user_email TEXT)
RETURNS TEXT 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN 'trek_' || encode(digest(user_email || current_timestamp::text, 'sha256'), 'hex');
END;
$$;
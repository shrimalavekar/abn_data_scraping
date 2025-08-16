-- Create the abn_data table in Supabase
-- Run this SQL in your Supabase SQL Editor

CREATE TABLE IF NOT EXISTS abn_data (
  id BIGSERIAL PRIMARY KEY,
  abn VARCHAR(11) NOT NULL,
  entity_name TEXT,
  state VARCHAR(3),
  postcode VARCHAR(10),
  status VARCHAR(10),
  effective_from VARCHAR(8),
  entity_type TEXT,
  record_updated VARCHAR(8),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_abn_data_abn ON abn_data(abn);
CREATE INDEX IF NOT EXISTS idx_abn_data_status ON abn_data(status);
CREATE INDEX IF NOT EXISTS idx_abn_data_state ON abn_data(state);
CREATE INDEX IF NOT EXISTS idx_abn_data_postcode ON abn_data(postcode);

-- Create a function to check if table exists (for RPC calls)
CREATE OR REPLACE FUNCTION create_abn_table_if_not_exists()
RETURNS void AS $$
BEGIN
  -- The table creation is handled by the CREATE TABLE IF NOT EXISTS above
  -- This function is just a placeholder for the RPC call
  RETURN;
END;
$$ LANGUAGE plpgsql;

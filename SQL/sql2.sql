-- sql2.sql: Create claims table
-- Run this SECOND in your Supabase SQL Editor

CREATE TABLE claims (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  retailer_name TEXT NOT NULL,
  order_id TEXT NOT NULL,
  claim_amount DECIMAL(12, 2) NOT NULL,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Investigating', 'Disputed', 'Resolved', 'Valid')),
  ai_confidence_score DECIMAL(5, 2),
  raw_claim_text TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (allow public access for prototype)
ALTER TABLE claims ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read on claims" ON claims FOR SELECT USING (true);
CREATE POLICY "Allow public insert on claims" ON claims FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on claims" ON claims FOR UPDATE USING (true) WITH CHECK (true);

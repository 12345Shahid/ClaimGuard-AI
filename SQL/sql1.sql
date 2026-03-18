-- sql1.sql: Create shipping_records table
-- Run this FIRST in your Supabase SQL Editor

CREATE TABLE shipping_records (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id TEXT NOT NULL UNIQUE,
  retailer_name TEXT NOT NULL,
  items_shipped JSONB NOT NULL,
  items_delivered JSONB NOT NULL,
  delivery_date TIMESTAMPTZ NOT NULL,
  carrier TEXT NOT NULL DEFAULT 'FedEx',
  tracking_number TEXT,
  proof_of_delivery_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (allow public read for prototype)
ALTER TABLE shipping_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read on shipping_records" ON shipping_records FOR SELECT USING (true);
CREATE POLICY "Allow public insert on shipping_records" ON shipping_records FOR INSERT WITH CHECK (true);

-- sql3.sql: Create dispute_drafts table
-- Run this THIRD in your Supabase SQL Editor

CREATE TABLE dispute_drafts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  claim_id UUID NOT NULL REFERENCES claims(id) ON DELETE CASCADE,
  generated_email_text TEXT NOT NULL,
  ai_reasoning TEXT,
  is_approved BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (allow public access for prototype)
ALTER TABLE dispute_drafts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read on dispute_drafts" ON dispute_drafts FOR SELECT USING (true);
CREATE POLICY "Allow public insert on dispute_drafts" ON dispute_drafts FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on dispute_drafts" ON dispute_drafts FOR UPDATE USING (true) WITH CHECK (true);

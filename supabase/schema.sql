-- Aegis 2.0 Supabase Schema
-- Run this SQL in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Consent Policies Table
CREATE TABLE IF NOT EXISTS consent_policies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id TEXT NOT NULL,
  transactions BOOLEAN NOT NULL DEFAULT true,
  location BOOLEAN NOT NULL DEFAULT true,
  behavior BOOLEAN NOT NULL DEFAULT true,
  policy_hash TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index on user_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_consent_policies_user_id ON consent_policies(user_id);
CREATE INDEX IF NOT EXISTS idx_consent_policies_created_at ON consent_policies(created_at DESC);

-- Audit Logs Table
CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGSERIAL PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  user_id TEXT NOT NULL,
  action TEXT NOT NULL,
  payload JSONB
);

-- Create indexes for audit logs
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_payload ON audit_logs USING GIN(payload);

-- Decisions Table
CREATE TABLE IF NOT EXISTS decisions (
  id BIGSERIAL PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  user_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('approved', 'denied')),
  probability DOUBLE PRECISION NOT NULL CHECK (probability >= 0 AND probability <= 1),
  trust_index INTEGER NOT NULL CHECK (trust_index >= 0 AND trust_index <= 100),
  model_version TEXT NOT NULL DEFAULT 'v1.0-mock'
);

-- Create indexes for decisions
CREATE INDEX IF NOT EXISTS idx_decisions_user_id ON decisions(user_id);
CREATE INDEX IF NOT EXISTS idx_decisions_status ON decisions(status);
CREATE INDEX IF NOT EXISTS idx_decisions_created_at ON decisions(created_at DESC);

-- Enable Row Level Security (RLS) - Optional, for production
-- For demo purposes, we'll keep it simple and allow all operations
-- Uncomment and adjust these policies if you want to add authentication

-- ALTER TABLE consent_policies ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE decisions ENABLE ROW LEVEL SECURITY;

-- Example policies (adjust based on your auth setup):
-- CREATE POLICY "Users can view their own consent policies"
--   ON consent_policies FOR SELECT
--   USING (auth.uid()::text = user_id);

-- CREATE POLICY "Users can insert their own consent policies"
--   ON consent_policies FOR INSERT
--   WITH CHECK (auth.uid()::text = user_id);

-- Enable Row Level Security for production
-- Uncomment these to enable RLS after setting up authentication

-- ALTER TABLE consent_policies ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE decisions ENABLE ROW LEVEL SECURITY;

-- RLS Policies (uncomment after enabling RLS)
-- CREATE POLICY "Users can view their own consent policies"
--   ON consent_policies FOR SELECT
--   USING (auth.uid()::text = user_id);

-- CREATE POLICY "Users can insert their own consent policies"
--   ON consent_policies FOR INSERT
--   WITH CHECK (auth.uid()::text = user_id);

-- CREATE POLICY "Users can view their own audit logs"
--   ON audit_logs FOR SELECT
--   USING (auth.uid()::text = user_id);

-- CREATE POLICY "Users can insert their own audit logs"
--   ON audit_logs FOR INSERT
--   WITH CHECK (auth.uid()::text = user_id);

-- CREATE POLICY "Users can view their own decisions"
--   ON decisions FOR SELECT
--   USING (auth.uid()::text = user_id);

-- CREATE POLICY "Users can insert their own decisions"
--   ON decisions FOR INSERT
--   WITH CHECK (auth.uid()::text = user_id);


-- =============================================================================
-- Migration: 001_initial
-- Description: Initial schema for AI Content Platform
-- Date: 2024-01-01
-- =============================================================================
-- This migration file is equivalent to packages/db/schema.sql.
-- Apply via: psql $DATABASE_URL < infrastructure/supabase/migrations/001_initial.sql
-- Or via Supabase CLI: supabase db push
-- =============================================================================

-- Run the full schema
\i ../../../packages/db/schema.sql

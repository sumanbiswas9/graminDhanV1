-- =============================================
-- V3: Add RBI config table
-- =============================================

CREATE TABLE rbi_config (
    key         VARCHAR(100) PRIMARY KEY,
    value       TEXT NOT NULL,
    updated_by  VARCHAR(100),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    description TEXT
);

-- Seed RBI config data
INSERT INTO rbi_config (key, value, description) VALUES
    ('rate_stance', 'neutral', 'RBI rate cycle: rising | falling | neutral'),
    ('next_mpc_date', '2026-04-04', 'Next MPC meeting date'),
    ('repo_rate', '6.50', 'Current RBI repo rate %');

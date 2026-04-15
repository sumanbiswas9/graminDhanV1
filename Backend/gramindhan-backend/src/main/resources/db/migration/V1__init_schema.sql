-- =============================================
-- V1: GraminDhan AI — Initial Schema
-- =============================================

-- Sessions table
CREATE TABLE sessions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at      TIMESTAMPTZ NOT NULL,
    last_active_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    detected_lang   VARCHAR(20) NOT NULL,
    lang_source     VARCHAR(20) NOT NULL CHECK (lang_source IN ('gps', 'ip', 'browser', 'manual', 'default')),
    detected_city   VARCHAR(100),
    detected_state  VARCHAR(100),
    client_ip       VARCHAR(45),
    turn_count      INTEGER NOT NULL DEFAULT 0,
    is_senior       BOOLEAN NOT NULL DEFAULT FALSE,
    nirakshar_mode  BOOLEAN NOT NULL DEFAULT FALSE,
    aa_consent      BOOLEAN NOT NULL DEFAULT FALSE,
    status          VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'closed'))
);

CREATE INDEX idx_sessions_expires_at ON sessions (expires_at);
CREATE INDEX idx_sessions_status ON sessions (status);

-- User profiles table
CREATE TABLE user_profiles (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id      UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    estimated_age   INTEGER CHECK (estimated_age BETWEEN 18 AND 110),
    is_senior       BOOLEAN NOT NULL DEFAULT FALSE,
    savings_amount  NUMERIC(12, 2),
    tax_bracket     VARCHAR(10),
    loan_concern    BOOLEAN DEFAULT FALSE,
    preferred_payout VARCHAR(20) CHECK (preferred_payout IN ('monthly', 'quarterly', 'at_maturity'))
);

CREATE UNIQUE INDEX idx_user_profiles_session ON user_profiles (session_id);

-- Banks table
CREATE TABLE banks (
    id              VARCHAR(50) PRIMARY KEY,
    name            VARCHAR(200) NOT NULL,
    short_name      VARCHAR(50) NOT NULL,
    bank_type       VARCHAR(30) NOT NULL CHECK (bank_type IN ('small_finance', 'scheduled_commercial', 'cooperative', 'regional_rural')),
    dicgc_covered   BOOLEAN NOT NULL DEFAULT TRUE,
    min_deposit     NUMERIC(12, 2) NOT NULL DEFAULT 1000,
    logo_url        VARCHAR(500),
    app_url         VARCHAR(500),
    website_url     VARCHAR(500),
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- FD rates table
CREATE TABLE fd_rates (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bank_id                 VARCHAR(50) NOT NULL REFERENCES banks(id),
    tenor_months            INTEGER NOT NULL CHECK (tenor_months IN (3, 6, 12, 18, 24, 36, 60)),
    rate_percent            NUMERIC(5, 2) NOT NULL,
    senior_rate_percent     NUMERIC(5, 2) NOT NULL,
    min_amount              NUMERIC(12, 2) NOT NULL DEFAULT 1000,
    max_amount              NUMERIC(12, 2),
    payout_options          TEXT NOT NULL DEFAULT 'monthly,quarterly,at_maturity',
    is_tax_saver            BOOLEAN NOT NULL DEFAULT FALSE,
    effective_from          DATE NOT NULL,
    effective_to            DATE,
    is_current              BOOLEAN NOT NULL DEFAULT TRUE,
    last_updated_by         VARCHAR(100),
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_fd_rates_bank ON fd_rates (bank_id);
CREATE INDEX idx_fd_rates_current ON fd_rates (is_current, tenor_months);

-- Branch locations table
CREATE TABLE branch_locations (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bank_id         VARCHAR(50) NOT NULL REFERENCES banks(id),
    city            VARCHAR(100) NOT NULL,
    state           VARCHAR(100) NOT NULL,
    branch_name     VARCHAR(200) NOT NULL,
    address         TEXT,
    pin_code        CHAR(6),
    latitude        NUMERIC(9, 6),
    longitude       NUMERIC(9, 6),
    phone           VARCHAR(15),
    has_senior_counter BOOLEAN DEFAULT FALSE,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_branches_city ON branch_locations (LOWER(city));
CREATE INDEX idx_branches_bank_city ON branch_locations (bank_id, LOWER(city));

-- Bookings table
CREATE TABLE bookings (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id          UUID NOT NULL REFERENCES sessions(id),
    bank_id             VARCHAR(50) NOT NULL REFERENCES banks(id),
    status              VARCHAR(20) NOT NULL DEFAULT 'initiated'
                            CHECK (status IN ('initiated', 'step_1', 'step_2', 'step_3', 'step_4', 'confirmed', 'abandoned')),
    amount              NUMERIC(12, 2),
    tenor_months        INTEGER,
    rate_percent        NUMERIC(5, 2),
    payout_type         VARCHAR(20) CHECK (payout_type IN ('monthly', 'quarterly', 'at_maturity')),
    maturity_amount     NUMERIC(12, 2),
    maturity_date       DATE,
    kyc_confirmed       BOOLEAN DEFAULT FALSE,
    nominee_reminded    BOOLEAN DEFAULT FALSE,
    whatsapp_shared     BOOLEAN DEFAULT FALSE,
    abandoned_at_step   INTEGER,
    abandon_reason      VARCHAR(100),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    confirmed_at        TIMESTAMPTZ,
    abandoned_at        TIMESTAMPTZ
);

CREATE INDEX idx_bookings_session ON bookings (session_id);
CREATE INDEX idx_bookings_status ON bookings (status);
CREATE INDEX idx_bookings_created ON bookings (created_at DESC);

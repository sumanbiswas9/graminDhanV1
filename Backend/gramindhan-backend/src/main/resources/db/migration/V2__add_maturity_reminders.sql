-- =============================================
-- V2: Add maturity reminders table
-- =============================================

CREATE TABLE maturity_reminders (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id      UUID NOT NULL REFERENCES bookings(id),
    session_id      UUID NOT NULL REFERENCES sessions(id),
    reminder_date   DATE NOT NULL,
    channels        TEXT NOT NULL,
    phone_masked    VARCHAR(20),
    language_code   VARCHAR(20) NOT NULL,
    status          VARCHAR(20) NOT NULL DEFAULT 'scheduled'
                        CHECK (status IN ('scheduled', 'sent', 'failed', 'cancelled')),
    sent_at         TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_reminders_date ON maturity_reminders (reminder_date) WHERE status = 'scheduled';

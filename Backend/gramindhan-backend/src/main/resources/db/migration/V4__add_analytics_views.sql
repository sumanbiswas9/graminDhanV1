-- =============================================
-- V4: Add analytics views
-- =============================================

-- Booking funnel view
CREATE VIEW v_booking_funnel AS
SELECT
    status,
    COUNT(*) AS count,
    ROUND(COUNT(*) * 100.0 / GREATEST(SUM(COUNT(*)) OVER (), 1), 2) AS percentage,
    DATE_TRUNC('day', created_at) AS day
FROM bookings
GROUP BY status, DATE_TRUNC('day', created_at);

-- Language distribution view
CREATE VIEW v_language_distribution AS
SELECT
    detected_lang,
    lang_source,
    COUNT(*) AS session_count,
    DATE_TRUNC('day', created_at) AS day
FROM sessions
GROUP BY detected_lang, lang_source, DATE_TRUNC('day', created_at);

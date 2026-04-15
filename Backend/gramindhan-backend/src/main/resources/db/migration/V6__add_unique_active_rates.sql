-- =============================================
-- V6: Add unique constraint on active FD rates
-- Prevents duplicate active rates for same bank + tenor
-- =============================================

CREATE UNIQUE INDEX idx_fd_rates_unique_current
    ON fd_rates (bank_id, tenor_months)
    WHERE is_current = TRUE;

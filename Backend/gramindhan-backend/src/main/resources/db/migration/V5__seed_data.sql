-- =============================================
-- V5: Seed data for hackathon demo
-- =============================================

-- Banks
INSERT INTO banks (id, name, short_name, bank_type, min_deposit) VALUES
('suryoday-sfb', 'Suryoday Small Finance Bank', 'Suryoday SFB', 'small_finance', 1000),
('au-sfb', 'AU Small Finance Bank', 'AU SFB', 'small_finance', 1000),
('jana-sfb', 'Jana Small Finance Bank', 'Jana SFB', 'small_finance', 1000),
('sbi', 'State Bank of India', 'SBI', 'scheduled_commercial', 1000),
('hdfc', 'HDFC Bank', 'HDFC', 'scheduled_commercial', 5000);

-- FD Rates (3M)
INSERT INTO fd_rates (bank_id, tenor_months, rate_percent, senior_rate_percent, effective_from) VALUES
('suryoday-sfb', 3, 6.50, 7.00, '2026-01-01'),
('au-sfb', 3, 6.25, 6.75, '2026-01-01'),
('jana-sfb', 3, 6.40, 6.90, '2026-01-01'),
('sbi', 3, 5.50, 6.00, '2026-01-01'),
('hdfc', 3, 5.75, 6.25, '2026-01-01');

-- FD Rates (6M)
INSERT INTO fd_rates (bank_id, tenor_months, rate_percent, senior_rate_percent, effective_from) VALUES
('suryoday-sfb', 6, 7.50, 8.00, '2026-01-01'),
('au-sfb', 6, 7.25, 7.75, '2026-01-01'),
('jana-sfb', 6, 7.30, 7.80, '2026-01-01'),
('sbi', 6, 6.25, 6.75, '2026-01-01'),
('hdfc', 6, 6.50, 7.00, '2026-01-01');

-- FD Rates (12M)
INSERT INTO fd_rates (bank_id, tenor_months, rate_percent, senior_rate_percent, effective_from) VALUES
('suryoday-sfb', 12, 8.50, 9.00, '2026-01-01'),
('au-sfb', 12, 8.00, 8.50, '2026-01-01'),
('jana-sfb', 12, 8.25, 8.75, '2026-01-01'),
('sbi', 12, 6.80, 7.30, '2026-01-01'),
('hdfc', 12, 7.10, 7.60, '2026-01-01');

-- FD Rates (24M)
INSERT INTO fd_rates (bank_id, tenor_months, rate_percent, senior_rate_percent, effective_from) VALUES
('suryoday-sfb', 24, 8.25, 8.75, '2026-01-01'),
('au-sfb', 24, 7.75, 8.25, '2026-01-01'),
('jana-sfb', 24, 8.00, 8.50, '2026-01-01'),
('sbi', 24, 6.50, 7.00, '2026-01-01'),
('hdfc', 24, 7.00, 7.50, '2026-01-01');

-- FD Rates (36M)
INSERT INTO fd_rates (bank_id, tenor_months, rate_percent, senior_rate_percent, effective_from) VALUES
('suryoday-sfb', 36, 8.00, 8.50, '2026-01-01'),
('au-sfb', 36, 7.50, 8.00, '2026-01-01'),
('jana-sfb', 36, 7.75, 8.25, '2026-01-01'),
('sbi', 36, 6.25, 6.75, '2026-01-01'),
('hdfc', 36, 6.75, 7.25, '2026-01-01');

-- FD Rates (60M — Tax Saver)
INSERT INTO fd_rates (bank_id, tenor_months, rate_percent, senior_rate_percent, effective_from, is_tax_saver) VALUES
('suryoday-sfb', 60, 7.75, 8.25, '2026-01-01', TRUE),
('au-sfb', 60, 7.50, 8.00, '2026-01-01', TRUE),
('jana-sfb', 60, 7.60, 8.10, '2026-01-01', TRUE),
('sbi', 60, 6.50, 7.00, '2026-01-01', TRUE),
('hdfc', 60, 7.00, 7.50, '2026-01-01', TRUE);

-- Branch locations — Gorakhpur
INSERT INTO branch_locations (bank_id, city, state, branch_name, address) VALUES
('suryoday-sfb', 'Gorakhpur', 'Uttar Pradesh', 'Suryoday SFB Gorakhpur', 'Civil Lines, Gorakhpur'),
('au-sfb', 'Gorakhpur', 'Uttar Pradesh', 'AU SFB Gorakhpur', 'Golghar, Gorakhpur'),
('jana-sfb', 'Gorakhpur', 'Uttar Pradesh', 'Jana SFB Gorakhpur', 'Medical College Road, Gorakhpur'),
('sbi', 'Gorakhpur', 'Uttar Pradesh', 'SBI Gorakhpur Main', 'Bank Road, Gorakhpur'),
('sbi', 'Gorakhpur', 'Uttar Pradesh', 'SBI Gorakhpur Railway', 'Railway Station Road, Gorakhpur'),
('hdfc', 'Gorakhpur', 'Uttar Pradesh', 'HDFC Gorakhpur', 'Mohaddipur, Gorakhpur');

-- Branch locations — Varanasi
INSERT INTO branch_locations (bank_id, city, state, branch_name, address) VALUES
('suryoday-sfb', 'Varanasi', 'Uttar Pradesh', 'Suryoday SFB Varanasi', 'Lanka, Varanasi'),
('sbi', 'Varanasi', 'Uttar Pradesh', 'SBI Varanasi Main', 'Cantt Area, Varanasi'),
('hdfc', 'Varanasi', 'Uttar Pradesh', 'HDFC Varanasi', 'Sigra, Varanasi');

-- Branch locations — Patna
INSERT INTO branch_locations (bank_id, city, state, branch_name, address) VALUES
('au-sfb', 'Patna', 'Bihar', 'AU SFB Patna', 'Boring Road, Patna'),
('sbi', 'Patna', 'Bihar', 'SBI Patna Main', 'West Gandhi Maidan, Patna'),
('hdfc', 'Patna', 'Bihar', 'HDFC Patna', 'Exhibition Road, Patna');

-- Branch locations — Kolkata
INSERT INTO branch_locations (bank_id, city, state, branch_name, address) VALUES
('au-sfb', 'Kolkata', 'West Bengal', 'AU SFB Kolkata', 'Park Street, Kolkata'),
('sbi', 'Kolkata', 'West Bengal', 'SBI Kolkata Main', 'Council House Street, Kolkata'),
('hdfc', 'Kolkata', 'West Bengal', 'HDFC Kolkata', 'Camac Street, Kolkata');

-- Branch locations — Mumbai
INSERT INTO branch_locations (bank_id, city, state, branch_name, address) VALUES
('suryoday-sfb', 'Mumbai', 'Maharashtra', 'Suryoday SFB Mumbai HQ', 'Andheri East, Mumbai'),
('au-sfb', 'Mumbai', 'Maharashtra', 'AU SFB Mumbai', 'Lower Parel, Mumbai'),
('jana-sfb', 'Mumbai', 'Maharashtra', 'Jana SFB Mumbai', 'Thane West, Mumbai'),
('sbi', 'Mumbai', 'Maharashtra', 'SBI Mumbai Main', 'Fort, Mumbai'),
('hdfc', 'Mumbai', 'Maharashtra', 'HDFC Mumbai', 'Worli, Mumbai');

-- Branch locations — Pune
INSERT INTO branch_locations (bank_id, city, state, branch_name, address) VALUES
('jana-sfb', 'Pune', 'Maharashtra', 'Jana SFB Pune', 'FC Road, Pune'),
('sbi', 'Pune', 'Maharashtra', 'SBI Pune Main', 'Sadashiv Peth, Pune'),
('hdfc', 'Pune', 'Maharashtra', 'HDFC Pune', 'Koregaon Park, Pune');

-- Branch locations — Lucknow
INSERT INTO branch_locations (bank_id, city, state, branch_name, address) VALUES
('sbi', 'Lucknow', 'Uttar Pradesh', 'SBI Lucknow Main', 'Hazratganj, Lucknow'),
('hdfc', 'Lucknow', 'Uttar Pradesh', 'HDFC Lucknow', 'Gomti Nagar, Lucknow'),
('au-sfb', 'Lucknow', 'Uttar Pradesh', 'AU SFB Lucknow', 'Aliganj, Lucknow');

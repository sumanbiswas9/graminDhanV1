# GraminDhan AI — Database Requirements

**Project:** GraminDhan AI — Vernacular FD Advisor
**Version:** 1.0.0
**Classification:** Hackathon Blueprint · Internal Technical Document
**Last Updated:** 2026

---

## Table of Contents

1. [Database Architecture Overview](#1-database-architecture-overview)
2. [PostgreSQL — Relational Schema](#2-postgresql--relational-schema)
3. [MongoDB — Document Collections](#3-mongodb--document-collections)
4. [Redis — Cache & Session Store](#4-redis--cache--session-store)
5. [IndexedDB — Client-Side Store](#5-indexeddb--client-side-store)
6. [Data Flow Between Stores](#6-data-flow-between-stores)
7. [Migration Strategy](#7-migration-strategy)
8. [Seed Data](#8-seed-data)
9. [Backup & Retention](#9-backup--retention)
10. [Data Privacy & PII Handling](#10-data-privacy--pii-handling)

---

## 1. Database Architecture Overview

GraminDhan uses a **polyglot persistence** strategy — each database is chosen for its strength:

| Database | Role | Justification |
|----------|------|---------------|
| PostgreSQL 15 | Primary relational store — sessions, FD rates, banks, branches, bookings | ACID compliance for financial data; complex queries for analytics |
| MongoDB 6 | Document store — conversation history, analogy dictionary, OCR results | Flexible schema for variable-length conversation turns; fast reads for analogy lookup |
| Redis 7 | In-memory cache + session store | Sub-millisecond session reads; TTL-based expiry; pub/sub for push events |
| IndexedDB (Dexie.js) | Client-side offline store | PWA offline capability; no server round-trip for cached data |

```
┌──────────────────────────────────────────────────────────┐
│                     Application Layer                     │
└──────┬──────────────┬──────────────┬────────────────┬────┘
       │              │              │                │
  PostgreSQL       MongoDB         Redis          IndexedDB
  (Persistent      (Conversations  (Hot Cache      (Client
   Relational)      & Content)      & Sessions)     Offline)
```

---

## 2. PostgreSQL — Relational Schema

### 2.1 Table: `sessions`

Stores all user sessions (anonymous).

```sql
CREATE TABLE sessions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at      TIMESTAMPTZ NOT NULL,
    last_active_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    detected_lang   VARCHAR(20) NOT NULL,
    lang_source     VARCHAR(20) NOT NULL CHECK (lang_source IN ('gps', 'ip', 'browser', 'manual', 'default')),
    detected_city   VARCHAR(100),
    detected_state  VARCHAR(100),
    client_ip       VARCHAR(45),        -- Stored masked: first 2 octets only (privacy)
    turn_count      INTEGER NOT NULL DEFAULT 0,
    is_senior       BOOLEAN NOT NULL DEFAULT FALSE,
    nirakshar_mode  BOOLEAN NOT NULL DEFAULT FALSE,
    aa_consent      BOOLEAN NOT NULL DEFAULT FALSE,
    status          VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'closed'))
);

CREATE INDEX idx_sessions_expires_at ON sessions (expires_at);
CREATE INDEX idx_sessions_status ON sessions (status);
```

**Retention:** Active sessions retained for 24 hours. After expiry, row is anonymised (city/state kept, IP cleared) and retained for 30 days for analytics, then deleted.

---

### 2.2 Table: `user_profiles`

Soft profile collected during conversation (one per session).

```sql
CREATE TABLE user_profiles (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id      UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    estimated_age   INTEGER CHECK (estimated_age BETWEEN 18 AND 110),
    is_senior       BOOLEAN NOT NULL DEFAULT FALSE,
    savings_amount  NUMERIC(12, 2),
    tax_bracket     VARCHAR(10),            -- 'nil', '5', '20', '30'
    loan_concern    BOOLEAN DEFAULT FALSE,
    preferred_payout VARCHAR(20) CHECK (preferred_payout IN ('monthly', 'quarterly', 'at_maturity'))
);

CREATE UNIQUE INDEX idx_user_profiles_session ON user_profiles (session_id);
```

---

### 2.3 Table: `banks`

Master list of supported banks.

```sql
CREATE TABLE banks (
    id              VARCHAR(50) PRIMARY KEY,    -- e.g., 'suryoday-sfb'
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
```

**Seed data (minimum required):**

| id | name | bank_type |
|----|------|-----------|
| `suryoday-sfb` | Suryoday Small Finance Bank | small_finance |
| `au-sfb` | AU Small Finance Bank | small_finance |
| `jana-sfb` | Jana Small Finance Bank | small_finance |
| `sbi` | State Bank of India | scheduled_commercial |
| `hdfc` | HDFC Bank | scheduled_commercial |

---

### 2.4 Table: `fd_rates`

FD rates per bank per tenor. Updatable by admin.

```sql
CREATE TABLE fd_rates (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bank_id                 VARCHAR(50) NOT NULL REFERENCES banks(id),
    tenor_months            INTEGER NOT NULL CHECK (tenor_months IN (3, 6, 12, 18, 24, 36, 60)),
    rate_percent            NUMERIC(5, 2) NOT NULL,
    senior_rate_percent     NUMERIC(5, 2) NOT NULL,
    min_amount              NUMERIC(12, 2) NOT NULL DEFAULT 1000,
    max_amount              NUMERIC(12, 2),
    payout_options          TEXT[] NOT NULL DEFAULT '{monthly, quarterly, at_maturity}',
    is_tax_saver            BOOLEAN NOT NULL DEFAULT FALSE,
    effective_from          DATE NOT NULL,
    effective_to            DATE,
    is_current              BOOLEAN NOT NULL DEFAULT TRUE,
    last_updated_by         VARCHAR(100),
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_fd_rates_unique ON fd_rates (bank_id, tenor_months, is_current)
    WHERE is_current = TRUE;
CREATE INDEX idx_fd_rates_bank ON fd_rates (bank_id);
CREATE INDEX idx_fd_rates_current ON fd_rates (is_current, tenor_months);
```

---

### 2.5 Table: `branch_locations`

Physical branch locations per bank per city.

```sql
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
```

---

### 2.6 Table: `bookings`

Tracks all initiated booking flows and their outcomes.

```sql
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
```

---

### 2.7 Table: `rbi_config`

Stores RBI rate cycle stance and other admin-controlled flags.

```sql
CREATE TABLE rbi_config (
    key         VARCHAR(100) PRIMARY KEY,
    value       TEXT NOT NULL,
    updated_by  VARCHAR(100),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    description TEXT
);

-- Seed data
INSERT INTO rbi_config (key, value, description) VALUES
    ('rate_stance', 'neutral', 'RBI rate cycle: rising | falling | neutral'),
    ('next_mpc_date', '2026-04-04', 'Next MPC meeting date'),
    ('repo_rate', '6.50', 'Current RBI repo rate %');
```

---

### 2.8 Table: `maturity_reminders`

Tracks scheduled maturity reminders.

```sql
CREATE TABLE maturity_reminders (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id      UUID NOT NULL REFERENCES bookings(id),
    session_id      UUID NOT NULL REFERENCES sessions(id),
    reminder_date   DATE NOT NULL,
    channels        TEXT[] NOT NULL,
    phone_masked    VARCHAR(20),        -- Masked: last 4 digits only
    language_code   VARCHAR(20) NOT NULL,
    status          VARCHAR(20) NOT NULL DEFAULT 'scheduled'
                        CHECK (status IN ('scheduled', 'sent', 'failed', 'cancelled')),
    sent_at         TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_reminders_date ON maturity_reminders (reminder_date) WHERE status = 'scheduled';
```

---

### 2.9 Views for Analytics

```sql
-- Booking funnel view
CREATE VIEW v_booking_funnel AS
SELECT
    status,
    COUNT(*) AS count,
    ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2) AS percentage,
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
```

---

## 3. MongoDB — Document Collections

### 3.1 Collection: `conversations`

Stores full conversation history per session.

```javascript
// Schema
{
  _id: ObjectId,
  sessionId: String,              // UUID of the PostgreSQL session
  createdAt: ISODate,
  updatedAt: ISODate,
  languageCode: String,
  turns: [
    {
      turnId: String,             // UUID
      role: "user" | "assistant",
      content: String,
      languageCode: String,
      timestamp: ISODate,
      intent: String,             // Detected intent (nullable)
      cardTriggered: String,      // Card type triggered (nullable)
      audioUrl: String,           // TTS audio URL (nullable)
      processingMs: Number,       // AI response time in ms
      modelUsed: String           // "claude-sonnet" | "gemini-flash" | "rule_based"
    }
  ],
  totalTurns: Number,
  lastTurnAt: ISODate
}

// Indexes
db.conversations.createIndex({ sessionId: 1 }, { unique: true })
db.conversations.createIndex({ createdAt: 1 }, { expireAfterSeconds: 2592000 }) // 30-day TTL
```

---

### 3.2 Collection: `analogy_dictionary`

Stores the localised analogy mappings for all FD terms.

```javascript
// Schema
{
  _id: ObjectId,
  term: String,                   // Banking term key: 'interest_rate', 'tenor', 'fd', etc.
  termDisplay: String,            // Human-readable term name
  translations: {
    bhojpuri: {
      analogy: String,            // Full analogy text in Bhojpuri
      shortForm: String,          // 1-2 word simplified label
      audioText: String           // TTS-optimised version
    },
    hindi: { ... },
    bengali: { ... },
    marathi: { ... },
    english: { ... }
  },
  category: String,               // 'rate', 'time', 'product', 'safety', 'tax'
  isActive: Boolean,
  createdAt: ISODate,
  updatedAt: ISODate,
  updatedBy: String
}

// Index
db.analogy_dictionary.createIndex({ term: 1 }, { unique: true })
db.analogy_dictionary.createIndex({ category: 1 })
```

**Seed analogy entries (minimum):**

| term | hindi analogy | bhojpuri analogy |
|------|--------------|-----------------|
| `interest_rate` | ₹100 lagao, saal mein ₹8.50 alag milega | ₹100 lagaavo, saal bhar mein ₹8.50 alag milega |
| `tenor` | FD kitne time ke liye rahega | FD ke time ke baare mein |
| `fixed_deposit` | Ek taala laga tijori | Ek taala laga tijori |
| `dicgc_insurance` | Sarkar ki guarantee — ₹5 lakh tak | Sarkar ki guarantee |
| `premature_withdrawal` | Kacha fasal kaatna | Kacha fasal kaatna — nuksaan hoga |
| `nomination` | Apne ghar wale ka naam | Ghar walon ke liye naam |

---

### 3.3 Collection: `ocr_results`

Stores OCR extraction results from KYC document photos. Session-scoped, short TTL.

```javascript
{
  _id: ObjectId,
  sessionId: String,
  documentType: "aadhaar" | "pan" | "unknown",
  extractedData: {
    name: String,                 // Encrypted
    dateOfBirth: String,          // Encrypted
    idNumber: String,             // Encrypted (last 4 digits only after verification)
    address: String               // Encrypted
  },
  confidence: Number,
  processedAt: ISODate
}

// TTL: 1 hour (very short — PII data)
db.ocr_results.createIndex({ processedAt: 1 }, { expireAfterSeconds: 3600 })
```

---

### 3.4 Collection: `faq_cache`

Pre-computed FAQ responses for offline use and fast fallback.

```javascript
{
  _id: ObjectId,
  questionKey: String,            // e.g., 'what_is_fd', 'is_money_safe'
  keywords: [String],             // Match keywords in user message
  responses: {
    bhojpuri: String,
    hindi: String,
    bengali: String,
    marathi: String,
    english: String
  },
  priority: Number,               // Lower = shown first in offline mode
  isActive: Boolean
}

// Indexes
db.faq_cache.createIndex({ keywords: 1 })
db.faq_cache.createIndex({ questionKey: 1 }, { unique: true })
```

---

## 4. Redis — Cache & Session Store

### 4.1 Key Naming Conventions

```
session:{sessionId}                → Session state hash (TTL: 24h)
session:{sessionId}:booking        → Booking state hash (TTL: 2h)
fdrates:all                        → All FD rates JSON (TTL: 6h)
fdrates:city:{cityName}            → City-filtered rates JSON (TTL: 6h)
lang:detect:{ip}                   → Language detection result string (TTL: 1h)
analogy:cache                      → Full analogy dictionary JSON (TTL: 12h)
rbi:stance                         → RBI rate stance string (TTL: permanent until flush)
aa:consent:{sessionId}             → AA consent handle + status hash (TTL: per consent expiry)
ratelimit:chat:{sessionId}         → Request count integer (TTL: 1 min window)
ratelimit:booking:{sessionId}      → Booking attempts counter (TTL: 1h)
admin:featureflags                 → Feature flags JSON hash (TTL: permanent until flush)
```

### 4.2 Session Hash Fields

```
session:{sessionId} → HSET fields:
  detectedLang        "bhojpuri"
  langSource          "gps"
  city                "Gorakhpur"
  state               "Uttar Pradesh"
  isSenior            "false"
  niraksharMode       "false"
  aaConsent           "false"
  turnCount           "7"
  savingsAmount       "50000"
  createdAt           "2026-01-15T10:00:00Z"
  expiresAt           "2026-01-16T10:00:00Z"
```

### 4.3 Rate Limiting

```
INCR ratelimit:chat:{sessionId}
EXPIRE ratelimit:chat:{sessionId} 60
GET ratelimit:chat:{sessionId}    → If > 30, return 429
```

### 4.4 Pub/Sub Channels

```
gramindhan:aa:consent_approved     → Published when AA consent approved; subscribed by AAController
gramindhan:admin:rate_update       → Published when admin updates FD rates; triggers cache flush
gramindhan:session:expired         → Published on session expiry; triggers cleanup
```

---

## 5. IndexedDB — Client-Side Store

Managed via Dexie.js. All stores are local to the user's browser.

### 5.1 Store: `conversations`

```typescript
interface ConversationRecord {
  id?: number                    // Auto-increment
  sessionId: string
  timestamp: Date
  role: 'user' | 'assistant'
  content: string
  languageCode: string
  audioUrl?: string
}
// TTL: 7 days (enforced at read time)
```

### 5.2 Store: `fdRates`

```typescript
interface CachedFDRate {
  id?: number
  bankId: string
  tenorMonths: number
  ratePercent: number
  seniorRatePercent: number
  minAmount: number
  cachedAt: Date
  cityFilter?: string
}
// TTL: 6 hours
```

### 5.3 Store: `faqResponses`

```typescript
interface FAQResponse {
  id?: number
  questionKey: string
  languageCode: string
  response: string
  keywords: string[]
}
// Populated on first online session; used indefinitely offline
```

### 5.4 Store: `userPrefs`

```typescript
interface UserPreference {
  key: string                    // Primary key
  value: string | boolean | number
}
// Keys: 'languageCode', 'niraksharMode', 'voiceAutoPlay', 'sessionId'
```

---

## 6. Data Flow Between Stores

```
User visits app
       │
       ├─→ Redis: Check for existing session
       │          (HIT) → restore session
       │          (MISS) → create new session in PostgreSQL + Redis
       │
User sends message
       │
       ├─→ MongoDB: Save user turn to conversations collection
       ├─→ Redis: Increment session turn count
       │
AI responds
       │
       ├─→ MongoDB: Save assistant turn with intent + cardTrigger
       │
User initiates booking
       │
       ├─→ PostgreSQL: Create booking record (step-by-step updates)
       ├─→ Redis: Store booking state (hot, fast access for steps)
       │
Session expires
       │
       ├─→ Redis: Key deleted by TTL
       ├─→ PostgreSQL: Session row anonymised, retained 30 days
       └─→ MongoDB: Conversation TTL cleans up after 30 days
```

---

## 7. Migration Strategy

### 7.1 Tool: Flyway

All PostgreSQL schema changes are managed via Flyway versioned migrations.

```
src/main/resources/db/migration/
├── V1__init_schema.sql              # Initial tables
├── V2__add_maturity_reminders.sql   # Add reminders table
├── V3__add_rbi_config.sql           # Add config table
└── V4__add_analytics_views.sql      # Add reporting views
```

Migration rules:
- Never edit an existing migration file after it has been applied
- New changes ALWAYS go in a new migration file
- Migration tests run in Testcontainers before production deploy

### 7.2 MongoDB Schema Evolution

MongoDB's flexible schema allows additive changes without migration. For structural changes:
- Use application-level versioning in documents (`schemaVersion: 1`)
- Apply transforms at read time in the repository layer

---

## 8. Seed Data

Required seed data for hackathon demo:

```sql
-- Banks
INSERT INTO banks (id, name, short_name, bank_type, min_deposit) VALUES
('suryoday-sfb', 'Suryoday Small Finance Bank', 'Suryoday SFB', 'small_finance', 1000),
('au-sfb', 'AU Small Finance Bank', 'AU SFB', 'small_finance', 1000),
('jana-sfb', 'Jana Small Finance Bank', 'Jana SFB', 'small_finance', 1000),
('sbi', 'State Bank of India', 'SBI', 'scheduled_commercial', 1000),
('hdfc', 'HDFC Bank', 'HDFC', 'scheduled_commercial', 5000);

-- FD Rates (12M)
INSERT INTO fd_rates (bank_id, tenor_months, rate_percent, senior_rate_percent, effective_from) VALUES
('suryoday-sfb', 12, 8.50, 9.00, '2026-01-01'),
('au-sfb', 12, 8.00, 8.50, '2026-01-01'),
('jana-sfb', 12, 8.25, 8.75, '2026-01-01'),
('sbi', 12, 6.80, 7.30, '2026-01-01'),
('hdfc', 12, 7.10, 7.60, '2026-01-01');

-- Branch locations in Gorakhpur
INSERT INTO branch_locations (bank_id, city, state, branch_name, address) VALUES
('suryoday-sfb', 'Gorakhpur', 'Uttar Pradesh', 'Suryoday SFB Gorakhpur', 'Civil Lines, Gorakhpur'),
('au-sfb', 'Gorakhpur', 'Uttar Pradesh', 'AU SFB Gorakhpur', 'Golghar, Gorakhpur'),
('jana-sfb', 'Gorakhpur', 'Uttar Pradesh', 'Jana SFB Gorakhpur', 'Medical College Road, Gorakhpur'),
('sbi', 'Gorakhpur', 'Uttar Pradesh', 'SBI Gorakhpur Main', 'Bank Road, Gorakhpur'),
('sbi', 'Gorakhpur', 'Uttar Pradesh', 'SBI Gorakhpur Railway', 'Railway Station Road, Gorakhpur'),
('hdfc', 'Gorakhpur', 'Uttar Pradesh', 'HDFC Gorakhpur', 'Mohaddipur, Gorakhpur');
```

---

## 9. Backup & Retention

| Store | Backup Strategy | Frequency | Retention |
|-------|----------------|-----------|-----------|
| PostgreSQL | pg_dump to cloud storage | Every 6 hours | 7 days |
| MongoDB | mongodump to cloud storage | Every 6 hours | 7 days |
| Redis | RDB snapshots + AOF | Every 1 hour | 24 hours |
| IndexedDB | No backup (client-side, ephemeral) | — | 7-day TTL per device |

---

## 10. Data Privacy & PII Handling

### 10.1 What is PII in this system

| Field | Classification | Storage Treatment |
|-------|---------------|------------------|
| Full name (KYC) | PII — High | Encrypted (AES-256), stored in MongoDB OCR collection with 1-hour TTL |
| Aadhaar number | PII — Critical | Never stored. Only last 4 digits retained post-verification |
| PAN number | PII — High | Encrypted, 1-hour TTL. After booking, only masked form stored |
| Phone number | PII — Medium | Masked to last 4 digits in all persistent stores |
| Date of birth | PII — Medium | Encrypted. Used only for senior citizen detection |
| IP address | PII — Low | Only first 2 octets stored in sessions table. Full IP never persisted |
| City / State | Non-PII | Stored in plain text — needed for branch lookup and language detection |
| Savings amount | Non-PII | Stored in user_profiles — no linkage to real bank account |

### 10.2 Encryption at Rest

- PostgreSQL: Encrypted tablespace using pgcrypto or managed cloud encryption
- MongoDB: Encrypted storage engine
- Redis: In-memory only; AOF/RDB snapshots encrypted at filesystem level
- Client-side: AES-256 for PII before transmission; session-scoped key

### 10.3 Data Deletion

- User can request session deletion via settings
- Session deletion cascades: PostgreSQL (CASCADE), MongoDB (manual cleanup by sessionId), Redis (DEL session key)
- All PII purged immediately on deletion request

---

*Document End — Database Requirements v1.0*

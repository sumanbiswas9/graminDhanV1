# 📘 GraminDhan AI — Complete Project Breakdown Documentation

**Project:** GraminDhan AI — Vernacular FD Advisor  
**Version:** 1.0.0  
**Classification:** Hackathon Blueprint · Development Reference  
**Source Files Analysed:** 8 files (01–07 + Blueprint DOCX)  
**Last Compiled:** 2026

---

## Table of Contents

1. [📌 Project Overview](#1--project-overview)
2. [🧩 Complete Module Breakdown](#2--complete-module-breakdown)
3. [🔗 Cross-Module Flow](#3--cross-module-flow)
4. [🗄️ Database Mapping](#4-️-database-mapping)
5. [🌐 API Mapping](#5--api-mapping)
6. [🎨 Frontend Mapping](#6--frontend-mapping)
7. [⚙️ Non-Functional Coverage](#7-️-non-functional-coverage)
8. [🚨 Critical Constraints](#8--critical-constraints)
9. [🧠 AI + Special Logic](#9--ai--special-logic)
10. [✅ Completeness Checklist](#10--completeness-checklist)

---

## 1. 📌 Project Overview

### System Purpose

GraminDhan AI is a **voice-first, multilingual, Progressive Web App** designed to guide rural and semi-urban Indian users through Fixed Deposit discovery, comparison, and booking in their native dialect — with zero prior digital-financial literacy assumed. The system targets the "Ramesh from Gorakhpur" persona: a 54-year-old Bhojpuri-speaking user with ₹50,000 in a low-interest savings account who needs guidance, trust, and local-language support to act.

### Core User Journey

```
User Opens App
     ↓
Language Auto-Detected (GPS → IP Geolocation → Browser → Default: Hindi)
     ↓
Anonymous Session Created (no registration required)
     ↓
Greeting in Native Dialect (Bhojpuri / Hindi / Bengali / Marathi / English)
     ↓
Voice or Text Input Accepted
     ↓
AI Advisory + Analogy Engine Response (streamed via SSE)
     ↓
Intent-Triggered UI Cards (DICGC badge, Calculator, Comparator, Booking)
     ↓
Bank Comparison Shown (GPS-aware — only local branches displayed)
     ↓
5-Step Guided Booking Flow Initiated
     ↓
FD Confirmed → WhatsApp Share + Nominee Reminder + Maturity Reminder
```

### Key Features

1. **Analogy Engine** — Every banking term explained using agricultural/household analogies in the active dialect
2. **Triple-Fallback Language Auto-Detection** — GPS → IP → Browser → Default: Hindi
3. **Voice-First Interface** — Bhashini STT/TTS for Bhojpuri, Hindi, Bengali, Marathi
4. **5-Step Guided Booking Flow** — Amount → Duration → Payout → KYC → Confirmation
5. **Padosi Bank Comparator** — Hyper-local; shows only banks with branches in the user's detected city
6. **Senior Citizen Auto-Detection** — Auto-activates larger UI, slower voice, and premium rates
7. **Interactive Earnings Slider** — Live maturity calculator with rice-bag/fertiliser equivalents
8. **Nirakshar (Low-Literacy) Mode** — Icon-based voice-in/voice-out interface
9. **Tax Saver FD Detector** — Triggered on tax-related keywords; Section 80C advisory
10. **RBI Rate Timing Advisor ("Sahi Waqt Hai?")** — Configurable rate stance flag
11. **Account Aggregator Integration** — Idle money detection with RBI AA sandbox consent
12. **WhatsApp Viral Share Loop** — Pre-populated share message with deep link
13. **Nominee Reminder** — Displayed at booking Step 5
14. **Maturity Reminder Scheduling** — Push notification + WhatsApp reminder
15. **Offline PWA Support** — Cached rates, FAQ, calculator, and UI strings
16. **Admin Panel** — Rate management, analogy CMS, RBI stance update, analytics

---

## 2. 🧩 Complete Module Breakdown

---

### Module 1: Session Management

#### 🔹 Description
Manages the lifecycle of anonymous user sessions from app load to expiry. Sessions are the backbone of all stateful operations — language detection, conversation context, booking progress, and feature flags are all stored within the session.

#### 🔹 Submodules

**1.1 — Session Initialisation**
- On every app load, call `POST /api/v1/session/init`
- Server detects language via GPS headers (`X-GPS-LAT`, `X-GPS-LNG`), IP, or `Accept-Language` header
- Returns `sessionId` (UUID v4), `detectedLanguage`, `languageSource`, `detectedCity`, `detectedState`, `expiresAt`, and `featureFlags`
- Session stored in Redis as a Hash with 24-hour TTL
- Session row also created in PostgreSQL `sessions` table

**1.2 — Session State Retrieval**
- `GET /api/v1/session/{sessionId}` returns full session state including booking progress, turn count, profile flags
- Used by frontend on app resume to restore conversation context

**1.3 — Session Update**
- `PUT /api/v1/session/{sessionId}` accepts partial updates: language override, profile attributes (`isSeniorCitizen`, `estimatedAge`), feature flag toggles (`niraksharMode`)
- Merges changes into both Redis hash and PostgreSQL row

**1.4 — Session Deletion / Expiry**
- Redis TTL handles automatic expiry after 24 hours of inactivity
- Expired sessions: PostgreSQL row anonymised (city/state kept, IP cleared), retained 30 days for analytics, then deleted
- User-initiated deletion: cascades through PostgreSQL (ON DELETE CASCADE) and manually cleans MongoDB and Redis keys

**1.5 — Session Resilience on Frontend**
- If network drops mid-conversation, frontend queues the user message in IndexedDB
- On connectivity return, queued message retried
- `OfflineBanner.tsx` displays: *"Internet nahi hai — thodi der mein dobara koshish karenge."*

#### 🔹 Functional Coverage
- FR-UM-01: Anonymous session initiation without login
- FR-UM-02: Progressive soft profile collection (age, savings, language)
- FR-UM-04: Session continuity — restores last state within 24 hours
- NFR-AVAIL-03: Offline message queuing and retry

#### 🔹 Dependencies
- **Internal:** Language Detection Module (used during init), User Profile Module
- **External:** Redis (session storage), PostgreSQL (persistence)

#### 🔹 Input / Output
- **Input:** GPS coordinates (optional headers), IP address, `Accept-Language` header
- **Output:** `sessionId`, detected language + source, city, state, feature flags
- **Data Flow:** Request → `LanguageDetectionService` → Redis HSET → PostgreSQL INSERT → Response

#### 🔹 Edge Cases
- GPS denied → fall back to IP geolocation
- IP lookup fails → fall back to browser language
- All detection fails → default to Hindi
- Session not found on resume (expired) → return 404; frontend creates new session automatically
- Concurrent session init from same device → deduplicated by client using localStorage `sessionId` key
- User requests deletion → immediate cascade purge of all PII

#### 🔹 Related File References
- `03_backend_requirements.md` §3.1, §5
- `05_api_requirements.md` §2.1
- `06_database_requirements.md` §2.1, §4
- `01_functional_requirements.md` §2

---

### Module 2: Language Detection & Localisation

#### 🔹 Description
Implements the triple-fallback language detection pipeline and manages all localised content — UI strings, analogy dictionary, error messages, and AI prompt templates — across five languages.

#### 🔹 Submodules

**2.1 — GPS-Based Detection**
- Client sends `X-GPS-LAT` / `X-GPS-LNG` headers on session init
- Backend reverse-geocodes coordinates to city name
- `RegionLanguageMapper.java` maps city → language using a configurable `CITY_LANGUAGE_MAP`
- Gorakhpur/Varanasi/Balia/Bihar → Bhojpuri; Kolkata → Bengali; Pune/Mumbai → Marathi; Lucknow → Hindi

**2.2 — IP Geolocation (Fallback 1)**
- Backend calls `https://ipapi.co/{ip}/json/?key={IPAPI_KEY}` when GPS unavailable
- Parses `city`, `region`, `country_code` (only processes `IN`)
- Falls back to `ip-api.com` if `ipapi.co` fails
- Result cached in Redis at `lang:detect:{ip}` for 1 hour

**2.3 — Browser Language API (Fallback 2)**
- Frontend reads `navigator.language` and sends as `Accept-Language` header
- Backend parses `hi-IN` → `hindi`, `bn-IN` → `bengali`, `mr-IN` → `marathi`

**2.4 — Default Fallback**
- If all three methods fail: return `hindi`

**2.5 — Manual Language Override**
- Language selector accessible at all times via settings icon in `Header.tsx`
- On change: `PUT /api/v1/session/{sessionId}` with `languageOverride`
- Frontend re-renders last AI response in new language (calls AI API to re-translate)
- Manual override stored in session state and IndexedDB `userPrefs` store

**2.6 — i18n String System**
- All UI labels, error messages, quick chip text, and AI prompt templates stored in `src/i18n/locales/{language}.json`
- Managed via `react-i18next`
- Adding a new language requires only a new JSON file — no code changes
- Language switch triggers fade-out (200ms) → fade-in (200ms) animation with no layout shift

**2.7 — Analogy Dictionary Management**
- Analogies stored in MongoDB `analogy_dictionary` collection
- Keyed by `term` (e.g., `interest_rate`, `tenor`, `fixed_deposit`)
- Each entry has translations for all 5 languages with `analogy`, `shortForm`, `audioText` fields
- Admin can update entries via `PUT /api/v1/admin/analogy/{term}/{lang}` without redeployment
- Full dictionary cached in Redis at `analogy:cache` with 12-hour TTL

**2.8 — Number & Date Formatting**
- All numbers displayed in Indian numbering system (lakhs/crores) via `utils/numberFormat.ts`
- Dates displayed in DD-MM-YYYY format via `utils/dateFormat.ts`
- Currency always shows ₹ symbol

#### 🔹 Functional Coverage
- FR-LANG-01 through FR-LANG-05 (all language requirements)
- FR-AI-03: Analogy engine localisation
- NFR-I18N-01, 02, 03

#### 🔹 Dependencies
- **Internal:** Session Management Module, AI Orchestration Module
- **External:** ipapi.co (IP geolocation), Redis (detection caching), MongoDB (analogy dictionary)

#### 🔹 Input / Output
- **Input:** GPS coordinates, IP address, `Accept-Language` header, user manual selection
- **Output:** `detectedLanguage`, `languageSource`, `city`, `state`, analogy entries for AI prompt injection
- **Data Flow:** Session init → `LanguageDetectionService.detectLanguage()` → RegionLanguageMapper → Redis cache check → API call if miss → return result

#### 🔹 Edge Cases
- ipapi.co daily rate limit (1,000 req) → Redis cache mitigates; `ip-api.com` as backup
- City name variations (e.g., "Gorakhpur" vs "Gorakhpur City") → normalise to lowercase in mapper
- Language override mid-booking → maintain booking state, only re-render UI strings in new language
- Browser language returns unsupported locale → map to nearest supported language or default Hindi

#### 🔹 Related File References
- `01_functional_requirements.md` §3
- `03_backend_requirements.md` §5
- `04_frontend_requirements.md` §10
- `05_api_requirements.md` §2.3, §4.4
- `07_dependencies.md` §1.4

---

### Module 3: Conversational AI Engine

#### 🔹 Description
The core intelligence layer. Manages multi-turn conversation context, classifies user intent, dynamically constructs AI system prompts, calls Claude (primary) or Gemini (fallback), streams responses via SSE, and triggers contextual UI cards on the frontend.

#### 🔹 Submodules

**3.1 — Message Submission & SSE Stream**
- `POST /api/v1/chat/message` accepts `{ sessionId, message, messageType, languageCode, clientTimestamp }`
- Returns `Content-Type: text/event-stream` with token-by-token delivery
- Spring WebFlux `Flux<ServerSentEvent>` used for reactive non-blocking SSE
- Voice messages handled via `POST /api/v1/chat/voice` (multipart audio → Bhashini STT → transcript → SSE)
- `GET /api/v1/chat/history/{sessionId}` retrieves paginated conversation history from MongoDB

**3.2 — Intent Classification**
- Every incoming message passes through `IntentClassifier` before AI prompt construction
- Two-stage: (1) keyword matching (fast, offline), (2) AI classification call if confidence < 0.70
- Supports 12 intents: `FD_INQUIRY`, `RATE_INQUIRY`, `BOOKING_INTENT`, `SAFETY_CONCERN`, `BANK_COMPARISON`, `TAX_QUERY`, `SENIOR_RATE`, `PREMATURE_EXIT`, `NOMINEE_QUERY`, `RBI_TIMING`, `GENERAL_CHAT`, `UNKNOWN`
- Detected intent emitted as `intent_detected` SSE event and used to trigger frontend card

**3.3 — Dynamic System Prompt Construction**
- `ChatService.java` assembles the prompt per message with the following layers:
  - Base persona: *"GraminDhan AI financial guide"*
  - Language directive: *"Respond ONLY in {language}, dialect: {dialect}"*
  - Tone directive: *"Simple, warm, use analogies. Never use English jargon."*
  - Safety directive: *"Always mention DICGC coverage when FD safety is discussed"*
  - Injected analogy library entries relevant to detected topic (from MongoDB via Redis cache)
  - User context: city, `isSeniorCitizen`, savings amount
  - Current booking step context: *"User is on booking Step {N}. Collect: {field_name}."*
  - Response format: *"Plain text only. No markdown. Max 3 sentences."* (brevity for 3G users)
- Input sanitised with `<user_message>` delimiters to prevent prompt injection

**3.4 — Claude API Integration**
- Model: `claude-sonnet-4-20250514`
- `max_tokens`: 500 (concise responses for bandwidth)
- `stream: true` — Anthropic SSE translated to GraminDhan SSE format
- Backend `POST https://api.anthropic.com/v1/messages`
- Circuit breaker configured: trips at 40% failure rate, 60s open-state wait

**3.5 — Gemini API Fallback**
- Model: `gemini-2.0-flash` for chat; `gemini-2.0-flash` (vision) for KYC OCR
- Triggered when Claude circuit breaker is open
- `POST https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:streamGenerateContent`
- Circuit breaker: trips at 50% failure rate, 30s open-state wait

**3.6 — Rule-Based FAQ Fallback**
- Triggered when both Claude and Gemini are unavailable
- Pre-computed FAQ responses in MongoDB `faq_cache` collection (top 20 questions, all 5 languages)
- Keyword matching against `keywords[]` array per FAQ entry
- Served from IndexedDB on client when fully offline
- `GlobalExceptionHandler` catches `AIProviderException` → calls `faqService.getBestMatch()`

**3.7 — SSE Event Types**
- `token` → progressive text token
- `intent_detected` → `{ intent, confidence }`
- `card_trigger` → `{ cardType }` (maps to frontend card component)
- `audio_ready` → `{ audioUrl }` (TTS audio URL)
- `senior_detected` → `{ estimatedAge }` (triggers senior mode)
- `booking_trigger` → `{ bankId }` (initiates booking flow)
- `done` → `{ fullResponse, turnId }`
- `error` → `{ code, fallback }` (includes fallback text)

**3.8 — Conversation Persistence**
- Every turn (user + assistant) written to MongoDB `conversations` collection
- Includes: `turnId`, `role`, `content`, `languageCode`, `timestamp`, `intent`, `cardTriggered`, `audioUrl`, `processingMs`, `modelUsed`
- 30-day TTL via MongoDB index `expireAfterSeconds: 2592000`
- Last 10 turns loaded into AI prompt context (sliding window for token efficiency)
- Full history also stored in frontend IndexedDB `conversations` store with 7-day TTL

**3.9 — Request Queue (Rate Limiting)**
- Backend Redis-based queue prevents exceeding AI API rate limits
- Max depth: 1,000 requests; overflow returns friendly wait message
- Per-session: max 30 AI chat requests per minute (`ratelimit:chat:{sessionId}`)

#### 🔹 Functional Coverage
- FR-AI-01 through FR-AI-05 (full conversational AI)
- FR-VOICE-01 through FR-VOICE-04 (voice interface)
- NFR-PERF-02, NFR-PERF-03 (latency targets)
- NFR-AVAIL-02 (graceful AI degradation)
- NFR-SCALE-03 (AI API rate limiting)
- NFR-SEC-06 (prompt injection prevention)

#### 🔹 Dependencies
- **Internal:** Session Management, Language Detection, Bhashini Voice Module, Booking State Machine, FD Rate Module
- **External:** Claude API, Gemini API, MongoDB (conversation history, FAQ cache, analogy dictionary), Redis (session context, rate limiting)

#### 🔹 Input / Output
- **Input:** User message text (or voice transcript), sessionId, languageCode
- **Output:** SSE stream of tokens + intent event + card trigger + audio URL + done signal
- **Data Flow:** Request → sanitise → intent classify → load session context → build system prompt + inject analogies → Claude API → stream tokens → emit SSE events → save turn to MongoDB → update Redis session state

#### 🔹 Edge Cases
- Claude unavailable → Gemini fallback → rule-based FAQ → static wait message
- STT returns empty transcript → display error: *"Dobara bolo"* with retry option
- Turn count exceeds 50 → gracefully continue but drop oldest context turns (FIFO)
- User sends prompt injection attempt → input wrapped in `<user_message>` delimiters, never interpolated into system prompt
- AI response exceeds `max_tokens` → stream ends with `done` event; user prompted to ask again
- `audio_ready` event fails (TTS unavailable) → text response still shown; audio icon hidden

#### 🔹 Related File References
- `01_functional_requirements.md` §4, §5
- `03_backend_requirements.md` §3.2, §4
- `04_frontend_requirements.md` §5
- `05_api_requirements.md` §2.2, §3, §4.1, §4.2, §4.3
- `07_dependencies.md` §1.1, §1.2, §1.3

---

### Module 4: Voice Interface (Bhashini STT/TTS)

#### 🔹 Description
Manages all speech-to-text and text-to-speech operations using the Bhashini Government API. Enables Ramesh to speak in Bhojpuri and hear responses in the same dialect.

#### 🔹 Submodules

**4.1 — Voice Input (STT)**
- `VoiceButton.tsx` captures audio via `MediaRecorder API`
- Audio sent as `multipart/form-data` to `POST /api/v1/chat/voice` (sessionId + audio blob + languageCode + mimeType: `audio/webm`)
- Backend calls Bhashini `POST /services/inference/pipeline` with `taskType: asr` and base64-encoded audio
- Language code mapping: `bhojpuri → bho`, `hindi → hi`, `bengali → bn`, `marathi → mr`, `english → en`
- Transcribed text returned to frontend (`transcript`, `confidence`, `streamUrl`)
- Transcript pre-filled in chat input field — user can edit before sending

**4.2 — Voice Output (TTS)**
- Backend calls Bhashini `POST /services/inference/pipeline` with `taskType: tts`
- Response: base64 audio in `audioContent` field
- Audio served as URL from CDN (`cdn.gramindhan.in/audio/{turnId}-{lang}.mp3`)
- URL delivered via `audio_ready` SSE event
- Frontend `AudioPlayer.tsx` auto-plays on message delivery

**4.3 — VoiceButton State Machine**
- `idle` → green mic icon
- `listening` → pulsing red animation + waveform display
- `processing` → spinner + *"Sun raha hoon..."* label
- `error` → red X + *"Dobara koshish karein"*

**4.4 — Senior Citizen Voice Adjustment**
- When `isSeniorCitizen: true`: TTS playback at 0.8x speed (20% reduction)
- `AudioPlayer.tsx` default speed set to 0.8x in senior mode
- Speed toggle (1.5x) still available for power users

**4.5 — Low-Bandwidth Audio**
- Audio compressed to ≤64 kbps for 3G compatibility
- Falls back to text-only if audio loading exceeds 5 seconds

**4.6 — Voice-First Booking Flow**
- Every booking step has a voice prompt that reads the question aloud
- Full 5-step booking completable via voice alone

**4.7 — Bhashini Unavailability Handling**
- Circuit breaker: Bhashini STT — 50% failure rate threshold, 30s open-state wait
- If Bhashini unavailable: voice input/output disabled; user notified; text-only mode activated
- Fallback: Browser Web Speech API (Hindi only, limited dialect support)

#### 🔹 Functional Coverage
- FR-VOICE-01 through FR-VOICE-04
- FR-NIRAKSHAR-02 (voice-in voice-out in Nirakshar mode)
- NFR-PERF-03 (STT ≤2s, TTS ≤2s)
- NFR-AVAIL-02 (voice fallback to text)

#### 🔹 Dependencies
- **Internal:** AI Engine Module (TTS called after AI generates text), Nirakshar Mode Module
- **External:** Bhashini API (`dhruva-api.bhashini.gov.in`), CDN (audio file serving)

#### 🔹 Input / Output
- **Input:** Audio blob (WebM), sessionId, languageCode
- **Output:** Transcript text (STT) + confidence score; Audio URL (TTS)
- **Data Flow (STT):** MediaRecorder → backend → base64 encode → Bhashini STT API → transcript → pre-fill input field → submit to AI engine
- **Data Flow (TTS):** AI text response → backend → Bhashini TTS API → base64 audio → upload to CDN → URL in `audio_ready` SSE event

#### 🔹 Edge Cases
- Audio too long (>15s utterance) → STT truncates at 15s; user shown *"Thoda kam bolein"*
- Noisy background audio → low confidence score (<0.6) → show transcript with edit prompt
- TTS for Bengali/Marathi may have accent variance → configurable Bhashini service ID per language
- Network timeout during audio upload → retry once; on second failure, disable voice for session

#### 🔹 Related File References
- `01_functional_requirements.md` §5
- `03_backend_requirements.md` §9.1, §9.2
- `04_frontend_requirements.md` §6
- `05_api_requirements.md` §4.1
- `07_dependencies.md` §1.1

---

### Module 5: FD Rate Management

#### 🔹 Description
Stores, caches, and serves FD rates across all supported banks and tenors. Provides the maturity calculation engine used by both the slider calculator and the booking flow. Supports admin rate updates with immediate cache invalidation.

#### 🔹 Submodules

**5.1 — FD Rate Storage (PostgreSQL)**
- Table: `fd_rates` — stores per-bank, per-tenor rates with effective dates
- Fields: `bank_id`, `tenor_months` (3/6/12/18/24/36/60), `rate_percent`, `senior_rate_percent`, `min_amount`, `max_amount`, `payout_options[]`, `is_tax_saver`, `effective_from`, `is_current`
- Historical rate versions kept (`is_current = FALSE`) for audit trail
- Unique constraint on `(bank_id, tenor_months, is_current = TRUE)` prevents duplicate active rates
- Seed data pre-loaded for 5 banks × multiple tenors

**5.2 — FD Rate API**
- `GET /api/v1/fd-rates` — all rates, sortable by `rate_desc` / `rate_asc` / `bank_name`; filterable by `city` and `tenor`
- `GET /api/v1/fd-rates/city/{cityName}` — only rates for banks with branches in specified city
- `GET /api/v1/fd-rates/bank/{bankId}` — all rates for a specific bank
- Response includes `cacheAge` and `lastFetched` timestamp

**5.3 — Redis Cache for FD Rates**
- Key: `fdrates:all` — full JSON, TTL 6 hours
- Key: `fdrates:city:{cityName}` — city-filtered JSON, TTL 6 hours
- Cache-aside pattern: check Redis first; on miss, query PostgreSQL, store in Redis
- Invalidated via Redis Pub/Sub `gramindhan:admin:rate_update` on admin rate change
- Client-side backup: rates also stored in IndexedDB `fdRates` store (6-hour TTL)

**5.4 — Maturity Calculator Engine**
- Server-side: `POST /api/v1/fd-rates/calculate` for validated server computation
- Client-side: `utils/maturityCalculator.ts` for real-time slider updates (≤100ms, no API call)
- Calculation inputs: principal, rate (+ senior bonus 0.50% if applicable), tenor in months, payout type, TDS flag
- Outputs: `maturityAmount`, `interestEarned`, `tdsAmount` (10% if PAN provided, 20% if not), `netMaturityAmount`, `maturityDate`
- TDS threshold: ₹40,000/year interest (₹50,000 for senior citizens)
- Local equivalents calculated via `utils/localEquivalents.ts`: rice bags (50kg @ ₹1,800/bag), fertiliser bags

**5.5 — Bank Master Data**
- Table: `banks` — master list with `bank_type` (`small_finance`, `scheduled_commercial`, `cooperative`, `regional_rural`), `dicgc_covered`, `min_deposit`, URLs
- Table: `branch_locations` — per city per bank; indexed on `LOWER(city)` and `(bank_id, LOWER(city))`
- Seed data includes Gorakhpur branches for all 5 banks (SBI has 2 branches)

**5.6 — Admin Rate Management**
- `PUT /api/v1/admin/fd-rates/{rateId}` — update existing rate (marks old as `is_current = FALSE`, inserts new)
- `POST /api/v1/admin/fd-rates` — add new rate entry
- All changes require `ROLE_ADMIN` JWT
- On save: publish `gramindhan:admin:rate_update` to Redis Pub/Sub → triggers cache flush

#### 🔹 Functional Coverage
- FR-ADV-01 (earnings slider)
- FR-COMP-01, FR-COMP-02, FR-COMP-03 (bank comparator)
- FR-TAX-02 (TDS disclosure)
- FR-ADMIN-01 (rate management dashboard)
- NFR-SCALE-02 (Redis cache for read-heavy data)
- NFR-CONN-02 (offline calculator via client-side cache)

#### 🔹 Dependencies
- **Internal:** Session Module (city detection for local filtering), Admin Module (rate updates)
- **External:** PostgreSQL (`fd_rates`, `banks`, `branch_locations`), Redis (rate cache), IndexedDB (offline cache)

#### 🔹 Input / Output
- **Input:** City name (from session), tenor filter, bank ID, calculation parameters
- **Output:** Rate table JSON with `hasBranchInCity`, `bestForTag`, maturity calculation JSON with local equivalents
- **Data Flow:** Request → Redis cache check → PostgreSQL query (on miss) → cache update → response

#### 🔹 Edge Cases
- Bank rate not found for requested city → return all rates with `hasBranchInCity: false`, sorted by rate
- Admin rate update while cache populated → Pub/Sub flush ensures no stale data
- Offline: show cached rates with *"Last updated: X hours ago"* banner; calculator still functional client-side
- Calculation with no PAN → TDS at 20%; system note displayed prominently
- Senior rate toggle: `effectiveRate = ratePercent + 0.50` applied automatically in both client and server calculation

#### 🔹 Related File References
- `01_functional_requirements.md` §6, §8
- `03_backend_requirements.md` §3.3
- `04_frontend_requirements.md` §8
- `05_api_requirements.md` §2.4
- `06_database_requirements.md` §2.3, §2.4, §2.5, §4

---

### Module 6: 5-Step Booking Flow

#### 🔹 Description
Manages the complete guided FD booking flow as a server-side state machine. Each step collects required data progressively, validates inputs, and maintains state in both Redis (hot) and PostgreSQL (persistent).

#### 🔹 Submodules

**6.1 — Booking Initialisation**
- `POST /api/v1/booking/start` — creates booking record in PostgreSQL `bookings` table with `status: initiated`
- Returns `bookingId`, `currentStep: 1`, bank details, and first step voice prompt
- Frontend `BookingStore` (Zustand) initialised with returned state

**6.2 — Step 1: Amount Selection**
- UI: Quick-select chips (₹10K / ₹25K / ₹50K / ₹1L) + custom numeric input
- Live inline maturity preview updates as amount typed
- `PUT /api/v1/booking/{bookingId}/step` with `{ step: 1, data: { amount } }`
- Validation: minimum ₹1,000; maximum no limit but TDS disclosure shown above ₹40,000 annual interest
- Response includes `maturityPreview` and `nextStepPrompt`

**6.3 — Step 2: Duration Selection**
- UI: 5 duration cards (3M / 6M / 12M / 24M / 36M) each with agricultural analogy label and rate
- 12M card highlighted as *"Sabse Zyada Faida"* (if highest rate for bank)
- Selected card: green border + checkmark
- `PUT /api/v1/booking/{bookingId}/step` with `{ step: 2, data: { tenorMonths } }`

**6.4 — Step 3: Interest Payout Preference**
- UI: Three large icon cards — Monthly / Quarterly / At Maturity (recommended)
- Plain language explanation below each icon in active dialect
- `PUT /api/v1/booking/{bookingId}/step` with `{ step: 3, data: { payoutType } }`

**6.5 — Step 4: KYC Confirmation**
- UI: Checklist of required documents (Aadhaar, PAN, passport photo) with dialect explanation
- Camera button for OCR: photo of Aadhaar/PAN → Gemini Vision API → extract name, DOB, ID number
- OCR result stored in MongoDB `ocr_results` collection (AES-256 encrypted, 1-hour TTL)
- Client-side PII encryption (AES-256) before transmission — bank partner receives encrypted payload only
- `PUT /api/v1/booking/{bookingId}/step` with `{ step: 4, data: { kycConfirmed: true } }`

**6.6 — Step 5: Booking Confirmation**
- UI: Full booking summary card (bank, amount, tenor, rate, maturity date, maturity amount, DICGC badge)
- Maturity amount in large font + rice bag equivalent
- Nominee reminder card (collapsible)
- WhatsApp share button (pre-populated message)
- Calendar reminder button (schedules push + WhatsApp notification)
- Primary CTA: *"Branch Jaao / Bank App Kholein"* with nearest branch address + Google Maps link
- `POST /api/v1/booking/{bookingId}/confirm` → returns full summary JSON
- Booking status updated to `confirmed` in PostgreSQL

**6.7 — Step Progress Indicator**
- 5-dot indicator at top of booking flow
- Completed steps: green tick; current step: gentle pulse animation
- Managed by `BookingStepWrapper.tsx`

**6.8 — Booking Abandonment Tracking**
- `POST /api/v1/booking/{bookingId}/abandon` with `{ abandonedAtStep, reason }`
- Stored in `bookings.abandoned_at_step` and `bookings.abandon_reason` for analytics
- Tracks drop-off funnel per step

**6.9 — State Machine Transitions**
```
IDLE → STEP_1_AMOUNT → STEP_2_DURATION → STEP_3_PAYOUT → STEP_4_KYC → STEP_5_CONFIRMATION → COMPLETED | ABANDONED
```
- Any step can return user to previous step without resetting downstream data
- State stored in Redis at `session:{sessionId}:booking` (TTL 2h) and in PostgreSQL `bookings` table

#### 🔹 Functional Coverage
- FR-BOOK-01 (5-step guided booking, all steps in detail)
- FR-BOOK-02 (hackathon mode: branch/app CTA)
- FR-NOTIF-02 (nominee reminder at Step 5)
- FR-SHARE-01 (WhatsApp share at Step 5)
- NFR-SEC-03 (client-side PII encryption at Step 4)
- NFR-COMP-04 (DICGC accuracy at Step 5)

#### 🔹 Dependencies
- **Internal:** FD Rate Module (maturity calculation), AI Engine (voice prompts), KYC/OCR Module, WhatsApp Share Module, Notification Module
- **External:** PostgreSQL (`bookings` table), Redis (booking state hot store), MongoDB (`ocr_results`), Gemini Vision (OCR)

#### 🔹 Input / Output
- **Input:** Per-step data (amount, tenor, payout type, KYC confirmation)
- **Output:** Step completion response with `collectedData`, `maturityPreview`, `nextStepPrompt`, `validationErrors[]`; final confirmation summary with branch details
- **Data Flow:** User input → frontend `BookingStore` → `PUT /api/v1/booking/{bookingId}/step` → `BookingService` validates → updates Redis booking hash + PostgreSQL row → returns next step state

#### 🔹 Edge Cases
- Step submitted without required data → `validationErrors[]` returned, step not advanced
- Network drop during step submission → frontend queues, retries on reconnect
- User jumps to different chat topic mid-booking → booking state preserved in Redis; `BookingFlowCard` re-opens on return to booking intent
- Step 4 OCR fails → user shown document checklist with manual confirmation option
- PII encryption key loss (session ends) → encrypted data has 1-hour TTL; auto-purged from MongoDB
- Booking TTL expires (2h) → user redirected to start booking again; collected data shown as pre-fill where possible

#### 🔹 Related File References
- `01_functional_requirements.md` §7
- `03_backend_requirements.md` §3.4
- `04_frontend_requirements.md` §7
- `05_api_requirements.md` §2.5
- `06_database_requirements.md` §2.6, §3.3

---

### Module 7: Bank Comparator (Padosi Bank Comparator)

#### 🔹 Description
Displays a hyper-local, GPS-aware comparison of FD rates for banks with physical branches in the user's detected city. Generates a local-language summary using the AI engine.

#### 🔹 Submodules

**7.1 — City-Filtered Rate Table**
- Queries `GET /api/v1/fd-rates?city={detectedCity}&tenor=12&sortBy=rate_desc`
- Shows only banks where `hasBranchInCity: true` for the user's city
- Columns: Bank name + logo placeholder, 12M Rate (%), Min Amount, Branch availability in city (count), Best-for badge
- Row tap expands to show all tenors + rates for that bank
- SBI row: *"Most Trusted"* star badge; Suryoday row: *"Highest Rate"* badge

**7.2 — AI Comparison Summary**
- After table render, AI generates 2-sentence summary in active dialect
- Example: *"Suryoday sabse zyada deta hai lekin SBI government jaisi safety ke saath aata hai."*
- Summary triggered by `BANK_COMPARISON` card event from SSE stream

**7.3 — Disclaimer Display**
- Financial advisory disclaimer displayed at top of comparator in active language
- Reappears every time comparator is opened (NFR-COMP-03)

**7.4 — Rate Staleness Indicator**
- `lastFetched` timestamp displayed to users as *"Last updated: X hours ago"*
- Admin can trigger manual rate refresh

#### 🔹 Functional Coverage
- FR-COMP-01, FR-COMP-02, FR-COMP-03
- NFR-COMP-03 (disclaimer on every bank comparison screen)
- NFR-COMP-04 (DICGC accuracy)

#### 🔹 Dependencies
- **Internal:** FD Rate Module, Session Module (city detection), AI Engine (summary generation)
- **External:** PostgreSQL (`fd_rates`, `branch_locations`), Redis (rate cache)

#### 🔹 Input / Output
- **Input:** Detected city from session, tenor filter (default 12M)
- **Output:** Filtered rate table with branch counts and tags, AI summary text
- **Data Flow:** `BANK_COMPARISON` intent detected → frontend renders `BankComparatorCard.tsx` → fetches `GET /api/v1/fd-rates?city=Gorakhpur` → AI summary generated and injected below table

#### 🔹 Edge Cases
- No branches in detected city → show all banks with `hasBranchInCity: false` note, suggest nearest city
- Rate data unavailable (offline) → show IndexedDB-cached rates with staleness warning
- City name not matched in branch database → fallback to state-level filter

#### 🔹 Related File References
- `01_functional_requirements.md` §8
- `04_frontend_requirements.md` §8.1
- `05_api_requirements.md` §2.4
- `06_database_requirements.md` §2.5

---

### Module 8: Account Aggregator (AA) Integration

#### 🔹 Description
Implements the RBI-approved AA framework to detect idle money in the user's savings account and generate personalised investment nudges. Uses AA sandbox for hackathon demonstration.

#### 🔹 Submodules

**8.1 — Consent Flow Initiation**
- `POST /api/v1/aa/consent/initiate` creates consent request with AA sandbox
- Parameters: `consentPurpose: idle_money_detection`, `consentDurationDays: 180`, `fiTypes: [DEPOSIT]`, `fetchType: PERIODIC`
- Returns `consentHandle` and `consentRedirectUrl` for user to approve on AA app
- Consent presented in user's active language (NFR-COMP-01)

**8.2 — Consent Status Polling**
- `GET /api/v1/aa/consent/{consentHandle}/status` polled by backend
- Status: `PENDING | APPROVED | REJECTED | EXPIRED`
- On `APPROVED` → publish to Redis Pub/Sub `gramindhan:aa:consent_approved` → AAController initiates data fetch
- AA consent token stored in Redis at `aa:consent:{sessionId}` with TTL matching consent expiry

**8.3 — Data Fetch & Idle Money Analysis**
- `POST /data-session` called on AA sandbox to fetch 3-month transaction history
- Data returned in RBI-defined JWE-encrypted JSON schema
- Backend decrypts using session keys
- `AAService.analyseIdleMoney()` logic:
  - Identifies accounts with balance > ₹5,000
  - Balance variance < 5% over 90+ days = classified as idle
  - Returns `{ accountRef, estimatedIdleAmount, daysSinceActivity }`

**8.4 — Idle Money Nudge**
- Insight dispatched to frontend via push notification + in-app message
- Voice nudge in active dialect: *"Ramesh ji, aapke ₹20,000 so rahe hain. Yahan lagao toh khad-beej ke paise nikal aayenge."*
- `GET /api/v1/aa/insights/{sessionId}` returns nudge message in active language

**8.5 — Data Handling & Privacy**
- No raw bank account data stored beyond active session
- Only derived insight persisted: `{ estimatedIdleAmount, nudgeMessage }`
- Consent revocation → immediate invalidation of all downstream data access
- `NFR-SEC-05`: AA consent TTL matches user-selected consent duration

**8.6 — Demo Fallback (Mock Data)**
- If AA sandbox registration is delayed: mock AA data activated (`estimatedIdleAmount: 20000`)
- Feature flag `aaIntegrationEnabled` controls real vs mock mode
- Feature hidden entirely if neither real nor mock data available

#### 🔹 Functional Coverage
- FR-AA-01 through FR-AA-03
- FR-NOTIF-03 (idle money push notification)
- NFR-COMP-01 (RBI AA compliance)
- NFR-SEC-05 (AA consent integrity)

#### 🔹 Dependencies
- **Internal:** Session Module (sessionId), Notification Module (push nudge)
- **External:** AA Sandbox (Finvu/OneMoney), Redis (consent token storage)

#### 🔹 Input / Output
- **Input:** User consent approval, AA encrypted financial data
- **Output:** Idle money insight with personalised nudge message in active dialect
- **Data Flow:** User consent → AA consent handle → sandbox data fetch → decrypt → analyse → nudge message → frontend push

#### 🔹 Edge Cases
- Consent rejected by user → feature disabled gracefully; no retry without explicit user action
- AA sandbox down → mock data fallback activated via feature flag
- Consent expired → re-consent flow initiated
- No idle money detected → no nudge sent; feature silent

#### 🔹 Related File References
- `01_functional_requirements.md` §9
- `03_backend_requirements.md` §6
- `05_api_requirements.md` §2.6, §4.5
- `07_dependencies.md` §1.5

---

### Module 9: Advisory Features

#### 🔹 Description
Standalone advisory tools that supplement the conversational AI — the Interactive Earnings Slider, RBI Rate Timing Advisor, "Kya FD Sahi Hai?" quiz, Tax Saver FD Detector, and DICGC Trust Signal.

#### 🔹 Submodules

**9.1 — Interactive Earnings Slider**
- `EarningsSlider.tsx` — amount slider (₹1,000 → ₹10,00,000, log scale with snap points), duration toggle, senior citizen switch, payout type selector
- Real-time recalculation using `utils/maturityCalculator.ts` (≤100ms, purely client-side)
- Output: maturity amount, interest earned, TDS deducted, net amount, rice bags equivalent, fertiliser equivalent
- WhatsApp share button appears after calculation
- Debounce: slider onChange debounced at 100ms before recalculation

**9.2 — RBI Rate Timing Advisor ("Sahi Waqt Hai?")**
- Admin-configurable `rate_stance` flag: `rising | falling | neutral` stored in PostgreSQL `rbi_config` table
- Cached in Redis at `rbi:stance` (permanent until admin flush)
- Response messages by stance:
  - **Rising:** *"Thoda ruko — agli meeting mein rate aur badh sakti hai. Short tenor better hai."*
  - **Falling:** *"Abhi lock karna samajhdari hai — baad mein rate kam ho sakti hai. Long tenor lo."*
  - **Neutral:** *"Rate stable hai — abhi ya thodi der baad, dono theek hai."*
- Triggered via `RBI_TIMING` intent or `RBITimingCard` component

**9.3 — "Kya FD Sahi Hai?" Quiz**
- 3-question quiz: (1) Can you lock for 12+ months? (2) Do you pay income tax? (3) Are you 60 or above?
- Output recommendations: Standard FD / Senior FD / Tax Saver FD / Liquid Alternative
- Rendered as conversational quick-chip sequence

**9.4 — Tax Saver FD Detector**
- Keyword trigger: *"tax bachana"*, *"80C"*, *"income tax"*, *"kitna tax lagega"*, *"tax save"*
- Activated via `TAX_QUERY` intent
- Explains: Section 80C deduction up to ₹1.5 lakh; 5-year lock-in in simple terms; comparison with PPF and NSC
- TDS disclosure: 10% with PAN, 20% without; shown on earnings calculator and booking confirmation

**9.5 — DICGC Trust Signal**
- Displayed at every stage of the booking flow and on every bank comparison screen
- `DICGCTrustBadge.tsx` — deep trust blue badge: *"Sarkar ki guarantee — ₹5 lakh tak surakshit"*
- Content must be factually accurate: *"per depositor per bank, not per account"*
- Triggered by `SAFETY_CONCERN` intent and hardcoded in booking Step 5

**9.6 — Senior Citizen Auto-Detection & Advisory**
- If user states or implies age ≥ 60, `senior_detected` SSE event emitted
- Session flag `isSeniorCitizen: true` set automatically
- UI: font size ≥ 20px, buttons 30% larger, animations 50% slower, TTS 20% slower
- FD rates auto-updated to show `senior_rate_percent` (+0.25–0.50% over standard)
- Display message: *"Aapko extra faida milega kyunki aap senior citizen hain"*

#### 🔹 Functional Coverage
- FR-ADV-01 (earnings slider)
- FR-ADV-02 (RBI rate advisor)
- FR-ADV-03 (FD quiz)
- FR-TAX-01 (tax saver detector)
- FR-TAX-02 (TDS disclosure)
- FR-AI-04 (DICGC trust signal)
- FR-AI-05 (earnings display with local equivalents)
- FR-UM-03 (senior citizen auto-detection)
- NFR-PERF-04 (slider ≤100ms)
- NFR-UX-03 (senior citizen accessibility)

#### 🔹 Dependencies
- **Internal:** FD Rate Module (rates for slider), AI Engine (quiz orchestration, intent detection), Session Module (senior flag)
- **External:** PostgreSQL (`rbi_config`), Redis (`rbi:stance` cache)

#### 🔹 Edge Cases
- Slider at minimum amount (₹1,000) with 36M → show maturity but note if interest < TDS threshold
- Senior detection from indirect statements (e.g., *"main retire ho gaya"*) → AI infers age from context; flag set with prompt asking user to confirm
- Tax saver FD: lock-in warning must be prominent; user must explicitly acknowledge 5-year constraint
- DICGC coverage: must never state coverage above ₹5 lakh; system prompt hardened against this

#### 🔹 Related File References
- `01_functional_requirements.md` §6, §13
- `04_frontend_requirements.md` §8.2
- `05_api_requirements.md` §2.4

---

### Module 10: Nirakshar (Low-Literacy) Mode

#### 🔹 Description
A complete alternative UI mode that replaces text-heavy chat with icon-based navigation and voice-in/voice-out interaction for users with low literacy.

#### 🔹 Submodules

**10.1 — Mode Activation**
- Toggle in `Header.tsx` (📢 icon + *"Bol ke batao"* label)
- Auto-offer after 3+ unrecognised/misspelt inputs from same session
- Auto-offer message: *"Kya aap icon wale mode mein jaana chahte hain?"*
- Preference stored in IndexedDB `userPrefs` store + session Redis hash (`niraksharMode: true`)
- Feature flag `niraksharMode` must be enabled (default: true)

**10.2 — Icon Grid Layout**
- 2×3 grid replaces chat interface
- Icons (min 80×80px, min 20px label font):
  - 🌾 Paisa Lagao (Start FD)
  - 💰 Kitna Milega (Calculator)
  - 🏦 Bank Chunein (Comparator)
  - 🛡 Safe Hai? (Safety/DICGC)
  - 📞 Madad Chahie (Help/Voice)
  - 🔙 Wapas Jaao (Back)
- On tap: icon label spoken aloud, then navigate to sub-flow

**10.3 — Voice-In Voice-Out Sub-Flows**
- All sub-flows within Nirakshar mode: text input hidden, all interaction via voice
- Only essential numbers shown on screen in ≥24px font
- `NiraksharMode.tsx` wraps all sub-flows to enforce these constraints

**10.4 — Accessibility Requirements in Nirakshar Mode**
- Body text minimum 24px (NFR-UX-02)
- `SpeakOnTouch.tsx` — audio plays label on hover/tap for all icons
- ARIA labels in active language on all elements

#### 🔹 Functional Coverage
- FR-NIRAKSHAR-01 through FR-NIRAKSHAR-03
- NFR-UX-02 (Nirakshar font size 24px minimum)

#### 🔹 Dependencies
- **Internal:** Voice Module (all interaction via voice), AI Engine (voice queries), Calculator, Comparator, Booking modules
- **External:** Bhashini TTS (icon label audio)

#### 🔹 Edge Cases
- Bhashini unavailable in Nirakshar mode → icons still tap-navigable; text labels shown in large font as fallback
- User switches back to normal mode mid-booking → booking state preserved
- Auto-activation offer rejected → do not offer again for 30 minutes (stored in session)

#### 🔹 Related File References
- `01_functional_requirements.md` §12
- `04_frontend_requirements.md` §9

---

### Module 11: Sharing & Notifications

#### 🔹 Description
Manages WhatsApp viral share, maturity summary card generation, maturity date reminders, and idle money push notifications.

#### 🔹 Submodules

**11.1 — WhatsApp Share**
- One-tap share via `Web Share API` + `wa.me` URL scheme
- Pre-populated message (language-aware template):
  > *"Maine [Bank] mein ₹[Amount] lagaye — [Duration] mein ₹[Maturity] milenge! Tumhara paisa bhi kaam karo. 🌾 [App Link]"*
- Deep link in share URL restores same calculation on app open
- Appears at: maturity calculation completion and booking Step 5
- `shareService.ts` handles `navigator.share()` with clipboard fallback

**11.2 — Maturity Summary Card (PNG)**
- Visually formatted PNG card generated server-side (canvas/HTML2Canvas)
- Content: bank name, amount, duration, maturity value, GraminDhan branding
- Available for download and share

**11.3 — Maturity Date Reminder**
- Offered at booking Step 5: *"Calendar Reminder Set Karein"*
- `POST /api/v1/notifications/reminder` with `{ bookingId, reminderDate, channels: [push, whatsapp], phone, languageCode }`
- Stored in PostgreSQL `maturity_reminders` table
- Indexed on `reminder_date WHERE status = scheduled` for efficient nightly processing
- Phone stored masked (last 4 digits only)
- Reminder text: *"Ramesh ji, aapki FD kal mature ho rahi hai. Apna ₹54,250 lene ke liye bank jaayein."*

**11.4 — Nominee Reminder (Booking Step 5)**
- `NomineeReminderCard.tsx` — collapsible card at Step 5
- Explains importance in dialect: *"FD mein nominee zaroor lagao. Kuch ho jaye, toh yeh paisa seedha aapke ghar walon ko milega — koi court, koi lawyer nahi chahiye."*
- Includes *"Nominee kaise add karein"* guide

**11.5 — Idle Money Push Notification (AA-triggered)**
- Sent when idle money detected via AA module
- Push notification + in-app nudge in user's detected language
- Requires browser push notification permission

#### 🔹 Functional Coverage
- FR-NOTIF-01 (maturity reminder)
- FR-NOTIF-02 (nominee reminder)
- FR-NOTIF-03 (idle money nudge)
- FR-SHARE-01 (WhatsApp share)
- FR-SHARE-02 (maturity summary card)

#### 🔹 Dependencies
- **Internal:** Booking Module (booking details), AA Module (idle money trigger), Session Module (language for message)
- **External:** WhatsApp (wa.me URL), Web Push API (browser notifications), PostgreSQL (`maturity_reminders`)

#### 🔹 Edge Cases
- Web Share API unavailable (non-mobile browser) → copy to clipboard fallback
- WhatsApp not installed on device → generic copy link fallback
- Push notification permission denied → silently omit push channel; WhatsApp channel still offered
- Phone number not provided at booking → reminder offered via push notification only

#### 🔹 Related File References
- `01_functional_requirements.md` §10, §11
- `05_api_requirements.md` §2.7
- `06_database_requirements.md` §2.8

---

### Module 12: Admin Panel

#### 🔹 Description
Secure backend management panel for rate updates, analogy content management, RBI stance configuration, analytics, and feature flag control.

#### 🔹 Submodules

**12.1 — Admin Authentication**
- `POST /api/v1/admin/auth/login` → JWT with `ROLE_ADMIN` claim
- JWT expiry: 8 hours of inactivity (28,800,000ms)
- All `/api/v1/admin/**` endpoints require `Authorization: Bearer <JWT>`
- `AdminUserDetailsService.java` + `JwtTokenProvider.java` handle token lifecycle

**12.2 — FD Rate Management**
- `PUT /api/v1/admin/fd-rates/{rateId}` — mark current rate inactive, insert new rate
- `POST /api/v1/admin/fd-rates` — add new rate entry for new bank/tenor
- Rate changes trigger Redis Pub/Sub `gramindhan:admin:rate_update` for cache invalidation

**12.3 — RBI Stance Update**
- `PUT /api/v1/admin/rbi-stance` — update `rate_stance` in PostgreSQL `rbi_config`
- Values: `rising | falling | neutral`
- Also updateable: `next_mpc_date`, `repo_rate`
- Redis cache `rbi:stance` flushed immediately on update

**12.4 — Analogy Content Management**
- `PUT /api/v1/admin/analogy/{term}/{lang}` — update analogy entry in MongoDB `analogy_dictionary`
- No code deployment required; frontend fetches on next session init
- Redis cache `analogy:cache` invalidated on update

**12.5 — Feature Flag Management**
- `GET /api/v1/admin/feature-flags` — list all flags with current values
- `PUT /api/v1/admin/feature-flags/{flag}` — toggle flag (true/false)
- Flags: `voiceEnabled`, `niraksharMode`, `aaIntegrationEnabled` + any future flags
- Redis cache `admin:featureflags` holds current state; permanent until changed

**12.6 — Analytics Dashboard**
- `GET /api/v1/admin/analytics/overview` — session count, booking initiated vs confirmed, language distribution
- `GET /api/v1/admin/analytics/drop-off` — booking step drop-off analysis (per step counts)
- `GET /api/v1/admin/sessions/active` — count of active sessions
- Powered by PostgreSQL views: `v_booking_funnel`, `v_language_distribution`
- Anonymous event tracking from NFR-OBS-03: language auto-detect rate, senior mode activation, feature usage per session

#### 🔹 Functional Coverage
- FR-ADMIN-01, FR-ADMIN-02, FR-ADMIN-03
- NFR-MAINT-05 (feature flags)
- NFR-OBS-03 (analytics)

#### 🔹 Dependencies
- **Internal:** FD Rate Module, AI Engine (analogy dictionary), Session Module
- **External:** PostgreSQL (rates, config, analytics views), MongoDB (analogy dictionary), Redis (all cache keys)

#### 🔹 Edge Cases
- Concurrent admin rate updates → PostgreSQL unique constraint prevents duplicate `is_current = TRUE` rows
- JWT expired during long admin session → 401 returned; admin redirected to login
- Feature flag disabled while user mid-flow (e.g., voice disabled) → graceful UI notification; no crash

#### 🔹 Related File References
- `01_functional_requirements.md` §14
- `03_backend_requirements.md` §3.5
- `05_api_requirements.md` §2.8
- `06_database_requirements.md` §2.7, §2.9

---

### Module 13: Security Architecture

#### 🔹 Description
Cross-cutting security module covering transport security, PII encryption, JWT auth, CORS, rate limiting, input sanitisation, and dependency security.

#### 🔹 Submodules

**13.1 — Transport Security**
- HTTPS/TLS 1.3 enforced on all endpoints
- HTTP → HTTPS redirect configured at platform/load balancer level
- HSTS header: `max-age=31536000`

**13.2 — Client-Side PII Encryption (ZK-Inspired Layer)**
- At KYC Step 4: PII (name, Aadhaar, PAN, DOB) encrypted client-side using AES-256 (Bouncy Castle)
- Encryption key derived from session-specific secret; never stored on server
- Bank partner receives only encrypted payload; GraminDhan backend cannot decrypt
- `EncryptionService.java` handles key generation; `useEncryption.ts` on frontend

**13.3 — JWT Authentication (Admin)**
- `JwtTokenProvider.java` generates and validates tokens
- `JwtAuthFilter.java` intercepts all `/api/v1/admin/**` requests
- Minimum 256-bit random JWT secret stored in env variable `JWT_SECRET_KEY`

**13.4 — CORS Configuration**
- Allowed origins from env `ALLOWED_ORIGINS` (e.g., `https://gramindhan.vercel.app`)
- Allowed methods: GET, POST, PUT, DELETE, OPTIONS
- Allowed headers: `Authorization`, `Content-Type`, `X-Session-Id`

**13.5 — Rate Limiting (Redis Token Bucket)**
- Per-session limits enforced via Redis INCR with EXPIRE
- Chat: 30 req/min; Booking: 10 req/hour; Session init: 5 req/min per IP; Admin: 100 req/min per IP
- Rate limit headers in every response: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`
- On breach: 429 with `Retry-After` header

**13.6 — Input Sanitisation**
- All user inputs: HTML entity encoding (XSS), SQL parameterisation (injection)
- AI prompt injection: user input wrapped in `<user_message>` delimiters; never interpolated into system prompt
- Jakarta Bean Validation on all DTOs
- `SanitisationUtil.java` provides shared sanitisation methods

**13.7 — PII Masking in Logs**
- Aadhaar, PAN, phone numbers replaced with `***` in all log output
- `GlobalExceptionHandler` ensures technical error details never reach end users

**13.8 — Dependency Security**
- `npm audit` and OWASP Dependency Check run before deployment
- No dependency with CVSS score ≥7.0 without documented mitigation

#### 🔹 Functional Coverage
- NFR-SEC-01 through NFR-SEC-07 (all security NFRs)
- NFR-OBS-01 (PII masking in logs)
- NFR-COMP-02 (DPDPA data protection)

#### 🔹 Related File References
- `02_non_functional_requirements.md` §4
- `03_backend_requirements.md` §7
- `06_database_requirements.md` §10

---

### Module 14: PWA, Offline Support & Performance

#### 🔹 Description
Implements the Progressive Web App configuration, service worker caching strategies, offline capabilities, and all performance optimisation requirements.

#### 🔹 Submodules

**14.1 — PWA Manifest & Service Worker**
- `manifest.json`: name, short_name, description, start_url, display: standalone, theme_color: `#2D6A4F`, icons (192px + 512px maskable)
- Service worker generated by Workbox via `vite-plugin-pwa`
- `registerType: autoUpdate` — new versions auto-applied

**14.2 — Caching Strategies**
- Static assets (JS, CSS, fonts, icons, i18n JSON): **Cache-First** (glob pattern all `*.{js,css,html,ico,png,svg,woff2}`)
- FD rates API (`/api/v1/fd-rates*`): **Network-First** with 6-hour stale fallback
- i18n locale files (`/locales/*`): **Cache-First** with 24-hour TTL
- Cache invalidated on app version update

**14.3 — IndexedDB Offline Store (Dexie.js)**
- `conversations` store: session history, 7-day TTL
- `fdRates` store: cached FD rates, 6-hour TTL
- `faqResponses` store: top 20 FAQ per language, indefinite (refreshed on online)
- `userPrefs` store: languageCode, niraksharMode, voiceAutoPlay, sessionId

**14.4 — Offline UI States**
- Online: normal operation
- Offline + cached rates: rates shown with *"Last updated: X hours ago"* banner
- Offline + no cache: static FAQ cards only; live features greyed out
- Network returning: auto-retry queued messages; offline banner dismissed

**14.5 — Performance Optimisations**
- Code splitting: `React.lazy()` + `Suspense` on all pages and heavy card components
- Font subsetting: Noto Sans loaded only for active script (Devanagari / Bengali / Latin)
- All images: WebP format with `<picture>` fallback; lazy loading with low-res placeholders
- `React.memo`: `MessageBubble`, `BankComparatorCard`, `EarningsSlider`
- Slider onChange debounced at 100ms
- Virtual scroll: `react-window` for conversation list after 50 messages
- Bundle target: main chunk ≤200KB gzipped; total ≤500KB gzipped
- All API responses: gzip compressed
- SSE streaming: token delivery begins ≤1.5s (avoids white-screen waits on slow connections)

**14.6 — RTL Future-Proofing**
- CSS uses logical properties: `margin-inline-start`, `padding-block` (not `margin-left`)
- No RTL refactor needed when adding Urdu or Arabic in future

#### 🔹 Functional Coverage
- NFR-CONN-01 through NFR-CONN-04 (all offline/PWA NFRs)
- NFR-PERF-01 (app load ≤3s on 4G, ≤6s on 3G)
- NFR-PERF-04 (slider ≤100ms)
- NFR-PERF-05 (WebP images, SVG icons)
- NFR-I18N-03 (RTL CSS logical properties)

#### 🔹 Related File References
- `02_non_functional_requirements.md` §1, §6, §7
- `04_frontend_requirements.md` §3, §11, §13

---

### Module 15: Observability & Health

#### 🔹 Description
Logging, error tracking, analytics events, and system health monitoring.

#### 🔹 Submodules

**15.1 — Structured Logging**
- All API requests/responses logged: timestamp, session ID, endpoint, response time, status code
- PII masked in all logs (Aadhaar, PAN, phone → `***`)
- Log format: JSON structured for easy parsing

**15.2 — Error Tracking (Sentry)**
- All unhandled exceptions captured and forwarded to Sentry
- Critical errors (booking failure, AA consent failure) trigger immediate team alerts

**15.3 — Circuit Breakers (Resilience4j)**
- Bhashini STT: 50% failure threshold, 30s open state, 10-call sliding window
- AI Provider (Claude): 40% failure threshold, 60s open state
- AI Provider (Gemini): 50% failure threshold, 30s open state
- ipapi.co: low criticality; no circuit breaker; simple timeout with fallback

**15.4 — Health Check Endpoint**
- `GET /health` — returns system status, database connectivity (with latencyMs), Redis, AI provider, Bhashini API, AA sandbox
- Polled every 60 seconds by deployment environment
- Returns `HTTP 200` if all UP; `HTTP 503` if any critical component DOWN

**15.5 — Anonymous Analytics Events**
- Language auto-detected vs manually changed (per session)
- Sessions reaching booking Step 5 vs drop-off per step
- Features used per session: voice, slider, comparator, AA, Nirakshar mode
- Senior citizen mode activation rate
- Events tracked anonymously; no PII in analytics payload

#### 🔹 Functional Coverage
- NFR-OBS-01 through NFR-OBS-04

#### 🔹 Related File References
- `02_non_functional_requirements.md` §10
- `03_backend_requirements.md` §9.2

---

## 3. 🔗 Cross-Module Flow

### 3.1 End-to-End System Flow

```
1. USER OPENS APP
   └── Frontend: initSession() → POST /api/v1/session/init
       └── Backend: LanguageDetectionService (GPS → IP → Browser → Default)
           └── Redis: HSET session:{id} + PostgreSQL: INSERT sessions
               └── Response: sessionId + detectedLanguage + featureFlags

2. USER INTERACTS (TEXT OR VOICE)
   └── Voice path: MediaRecorder → POST /api/v1/chat/voice → Bhashini STT → transcript
   └── Text path: ChatInput.tsx → POST /api/v1/chat/message
       └── Backend: sanitise → IntentClassifier → load analogies from MongoDB/Redis
           └── Build dynamic system prompt (language + persona + analogies + context)
               └── Claude API (stream) → translate SSE tokens → emit to frontend
                   └── Frontend: appendStreamToken() → MessageBubble streaming display
                       └── intent_detected event → show contextual card (DICGC / Comparator / Booking)
                           └── audio_ready event → AudioPlayer.tsx auto-plays TTS
                               └── done event → save turn to MongoDB + update Redis session

3. USER VIEWS BANK COMPARATOR
   └── BankComparatorCard.tsx → GET /api/v1/fd-rates?city=Gorakhpur
       └── Redis cache check (fdrates:city:gorakhpur)
           └── PostgreSQL query on miss + Redis store
               └── AI generates 2-sentence local-language summary
                   └── Disclaimer rendered in active language

4. USER STARTS BOOKING
   └── BOOKING_INTENT detected → BookingFlowCard.tsx expands → POST /api/v1/booking/start
       └── Step 1 (Amount): quick chips + custom input → PUT /api/v1/booking/{id}/step
       └── Step 2 (Duration): duration card selection → PUT
       └── Step 3 (Payout): payout card selection → PUT
       └── Step 4 (KYC): document checklist + optional OCR → AES-256 encryption → PUT
       └── Step 5 (Confirm): summary card + DICGC badge + WhatsApp share + nominee reminder
           └── POST /api/v1/booking/{id}/confirm
               └── booking.status = 'confirmed' in PostgreSQL
               └── POST /api/v1/notifications/reminder (if user opts in)

5. USER SHARES
   └── WhatsApp share button → shareService.ts → navigator.share() → wa.me URL
       └── Deep link embeds calculation parameters for viral re-entry

6. SESSION EXPIRY
   └── Redis TTL expires (24h) → PostgreSQL session anonymised → MongoDB TTL cleans up (30 days)
```

### 3.2 Module Interaction Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                      FRONTEND (React PWA)                        │
│  ChatWindow → VoiceButton → BookingFlow → Comparator → Slider   │
│  Zustand Stores: sessionStore | chatStore | bookingStore         │
└──────────────────────────┬──────────────────────────────────────┘
                           │ REST + SSE
┌──────────────────────────▼──────────────────────────────────────┐
│                   SPRING BOOT BACKEND API                         │
│  SessionMgmt ↔ ChatService ↔ BookingStateMachine                 │
│  LanguageDetection ↔ AnalogyEngine ↔ FDRateService              │
│  AAService ↔ NotificationService ↔ AdminModule                   │
└───┬─────────┬──────────┬──────────┬──────────┬──────────────────┘
    │         │          │          │          │
  Redis   PostgreSQL  MongoDB  Claude/Gemini  Bhashini
(sessions, (rates,    (convos,  (AI chat,    (STT/TTS
 cache)    bookings)  analogies) streaming)   voice)
                                              └── AA Sandbox
                                                 (consent/data)
```

---

## 4. 🗄️ Database Mapping

### PostgreSQL Tables → Modules

| Table | Primary Module | Secondary Modules |
|-------|---------------|-------------------|
| `sessions` | Session Management | Language Detection, Analytics |
| `user_profiles` | Session Management | Advisory Features (senior flag) |
| `banks` | FD Rate Management | Bank Comparator, Booking Flow |
| `fd_rates` | FD Rate Management | Earnings Slider, Bank Comparator |
| `branch_locations` | Bank Comparator | Booking Step 5 (nearest branch) |
| `bookings` | Booking Flow | Analytics, Notifications |
| `rbi_config` | RBI Rate Advisor | Admin Module |
| `maturity_reminders` | Notifications | Booking Flow |

### PostgreSQL Views → Analytics

| View | Purpose |
|------|---------|
| `v_booking_funnel` | Drop-off analysis per booking step |
| `v_language_distribution` | Language detection source analysis |

### MongoDB Collections → Modules

| Collection | Primary Module | TTL |
|------------|---------------|-----|
| `conversations` | Conversational AI Engine | 30 days |
| `analogy_dictionary` | Language Module + AI Engine | Admin-managed |
| `ocr_results` | Booking Step 4 (KYC) | 1 hour |
| `faq_cache` | AI Engine (fallback) | Admin-managed |

### Redis Cache Keys → Modules

| Key Pattern | Module | TTL |
|------------|--------|-----|
| `session:{sessionId}` | Session Management | 24h |
| `session:{sessionId}:booking` | Booking Flow | 2h |
| `fdrates:all` | FD Rate Module | 6h |
| `fdrates:city:{cityName}` | FD Rate Module / Comparator | 6h |
| `lang:detect:{ip}` | Language Detection | 1h |
| `analogy:cache` | AI Engine | 12h |
| `rbi:stance` | RBI Rate Advisor | Until admin flush |
| `aa:consent:{sessionId}` | AA Integration | Per consent expiry |
| `ratelimit:chat:{sessionId}` | AI Engine / Security | 1 min |
| `ratelimit:booking:{sessionId}` | Booking Flow / Security | 1h |
| `admin:featureflags` | Admin Module | Until admin change |

### IndexedDB Stores → Frontend Modules

| Store | Frontend Module | TTL |
|-------|----------------|-----|
| `conversations` | Chat Interface | 7 days |
| `fdRates` | FD Rate Module / Slider | 6h |
| `faqResponses` | Offline FAQ Fallback | Indefinite (session-refreshed) |
| `userPrefs` | Session / Language / Nirakshar | Indefinite |

---

## 5. 🌐 API Mapping

### Public REST Endpoints

| Method | Endpoint | Module | Auth Required |
|--------|---------|--------|---------------|
| POST | `/api/v1/session/init` | Session Management | None |
| GET | `/api/v1/session/{sessionId}` | Session Management | Session token |
| PUT | `/api/v1/session/{sessionId}` | Session Management | Session token |
| DELETE | `/api/v1/session/{sessionId}` | Session Management | Session token |
| POST | `/api/v1/chat/message` | AI Engine (SSE) | Session token |
| POST | `/api/v1/chat/voice` | Voice Module | Session token |
| GET | `/api/v1/chat/history/{sessionId}` | AI Engine | Session token |
| POST | `/api/v1/language/detect` | Language Detection | None |
| GET | `/api/v1/language/supported` | Language Detection | None |
| GET | `/api/v1/fd-rates` | FD Rate Module | Session token |
| POST | `/api/v1/fd-rates/calculate` | FD Rate Module | Session token |
| POST | `/api/v1/booking/start` | Booking Flow | Session token |
| PUT | `/api/v1/booking/{bookingId}/step` | Booking Flow | Session token |
| GET | `/api/v1/booking/{bookingId}/status` | Booking Flow | Session token |
| POST | `/api/v1/booking/{bookingId}/confirm` | Booking Flow | Session token |
| POST | `/api/v1/booking/{bookingId}/abandon` | Booking Flow | Session token |
| POST | `/api/v1/aa/consent/initiate` | AA Integration | Session token |
| GET | `/api/v1/aa/consent/{handle}/status` | AA Integration | Session token |
| GET | `/api/v1/aa/insights/{sessionId}` | AA Integration | Session token |
| POST | `/api/v1/notifications/reminder` | Notifications | Session token |
| GET | `/health` | Observability | None |

### Admin REST Endpoints (JWT Required)

| Method | Endpoint | Module |
|--------|---------|--------|
| POST | `/api/v1/admin/auth/login` | Admin Auth |
| PUT | `/api/v1/admin/fd-rates/{rateId}` | FD Rate Management |
| POST | `/api/v1/admin/fd-rates` | FD Rate Management |
| PUT | `/api/v1/admin/rbi-stance` | RBI Rate Advisor |
| GET | `/api/v1/admin/analytics/overview` | Analytics |
| GET | `/api/v1/admin/analytics/drop-off` | Analytics |
| PUT | `/api/v1/admin/analogy/{term}/{lang}` | Analogy Engine |
| GET | `/api/v1/admin/feature-flags` | Feature Flags |
| PUT | `/api/v1/admin/feature-flags/{flag}` | Feature Flags |
| GET | `/api/v1/admin/sessions/active` | Analytics |

### SSE Stream Events (POST /api/v1/chat/message)

| Event | Payload | Frontend Action |
|-------|---------|----------------|
| `token` | `{ token: string }` | `appendStreamToken()` in chatStore |
| `intent_detected` | `{ intent, confidence }` | Pass to `useIntentCard()` hook |
| `card_trigger` | `{ cardType }` | `showCard(cardType)` in chatStore |
| `audio_ready` | `{ audioUrl }` | `AudioPlayer.tsx` auto-play |
| `senior_detected` | `{ estimatedAge }` | Update sessionStore `isSeniorCitizen: true` |
| `booking_trigger` | `{ bankId }` | Open `BookingFlowCard.tsx` |
| `done` | `{ fullResponse, turnId }` | `finaliseStream()` in chatStore |
| `error` | `{ code, fallback }` | Display fallback text; hide streaming indicator |

### External API Calls (Backend → External)

| External API | Trigger | Backend Service |
|-------------|---------|----------------|
| Claude API | Every AI chat message | `ChatService.java` |
| Gemini Chat API | Claude circuit breaker open | `ChatService.java` (fallback) |
| Gemini Vision API | KYC document OCR | `BookingService.java` |
| Bhashini STT | Voice message submission | `BhashiniService.java` |
| Bhashini TTS | After AI response generated | `BhashiniService.java` |
| ipapi.co | Language detection (GPS unavailable) | `LanguageDetectionService.java` |
| AA Sandbox | Consent initiation + data fetch | `AAService.java` |

---

## 6. 🎨 Frontend Mapping

### Components → Features

| Component | Feature | Module |
|-----------|---------|--------|
| `ChatWindow.tsx` | WhatsApp-style scrollable conversation | AI Engine |
| `MessageBubble.tsx` | User/assistant message display with audio button | AI Engine, Voice |
| `TypingIndicator.tsx` | AI thinking animation (dots) | AI Engine |
| `QuickChips.tsx` | Pre-set question buttons | AI Engine |
| `ChatInput.tsx` | Text + voice input bar | AI Engine, Voice |
| `VoiceButton.tsx` | Microphone with 4-state animation | Voice Module |
| `VoiceWaveform.tsx` | Audio waveform during recording | Voice Module |
| `AudioPlayer.tsx` | TTS response playback with speed toggle | Voice Module |
| `MaturityCalculatorCard.tsx` | Inline earnings display | Advisory Features |
| `BankComparatorCard.tsx` | City-filtered rate comparison table | Bank Comparator |
| `BookingFlowCard.tsx` | Inline/expandable booking trigger | Booking Flow |
| `DICGCTrustBadge.tsx` | Safety guarantee badge | Advisory Features |
| `SeniorCitizenCard.tsx` | Senior rate display | Advisory Features |
| `TaxSaverFDCard.tsx` | Section 80C advisory | Advisory Features |
| `NomineeReminderCard.tsx` | Nominee education card | Notifications |
| `RBITimingCard.tsx` | Rate timing advice card | Advisory Features |
| `WhatsAppShareCard.tsx` | Share button with pre-populated message | Sharing |
| `BookingStepWrapper.tsx` | 5-dot step indicator + step container | Booking Flow |
| `Step1Amount.tsx` | Quick chips + custom amount input | Booking Step 1 |
| `Step2Duration.tsx` | Duration cards with analogy labels | Booking Step 2 |
| `Step3Payout.tsx` | Payout preference icon cards | Booking Step 3 |
| `Step4KYC.tsx` | Document checklist + OCR camera | Booking Step 4 |
| `Step5Confirmation.tsx` | Summary + DICGC badge + CTAs | Booking Step 5 |
| `EarningsSlider.tsx` | Live calculator with sliders | Advisory Features |
| `MaturityDisplay.tsx` | Maturity result with local equivalents | Advisory Features |
| `NiraksharMode.tsx` | Low-literacy icon interface wrapper | Nirakshar Mode |
| `IconGrid.tsx` | 2×3 large icon navigation grid | Nirakshar Mode |
| `SpeakOnTouch.tsx` | Audio label on icon tap | Nirakshar Mode |
| `AppShell.tsx` | Outer layout wrapper | Layout |
| `Header.tsx` | Language toggle + settings + Nirakshar toggle | Language, Nirakshar |
| `LanguagePicker.tsx` | Manual language override selector | Language Module |
| `OfflineBanner.tsx` | Network status indicator | PWA/Offline |

### State Management → Modules

| Zustand Store | State Fields | Modules Using It |
|-------------|-------------|-----------------|
| `sessionStore.ts` | sessionId, detectedLanguage, languageSource, userProfile, isOnline | All modules |
| `chatStore.ts` | messages[], isStreaming, currentStreamText, activeCards[] | AI Engine, Voice |
| `bookingStore.ts` | currentStep, amount, tenorMonths, payoutType, selectedBankId, kycConfirmed | Booking Flow |
| `featureStore.ts` | niraksharMode, voiceMode, aaEnabled | Nirakshar, Voice, AA |

### Hooks → Backend Integration

| Hook | Purpose | API / Module |
|------|---------|-------------|
| `useLanguageDetection.ts` | Auto-detect language on mount | `POST /api/v1/language/detect` |
| `useSSEStream.ts` | SSE streaming consumer | `POST /api/v1/chat/message` |
| `useVoiceInput.ts` | Microphone capture + submission | `POST /api/v1/chat/voice` |
| `useSeniorDetection.ts` | Watch messages for age mentions | Session store update |
| `useOfflineStatus.ts` | Network status via `navigator.onLine` | IndexedDB fallback trigger |
| `useIntentCard.ts` | Map intent events → card show/hide | chatStore `activeCards[]` |

### Pages → Route Structure

| Page | Route | Purpose |
|------|-------|---------|
| `HomePage.tsx` | `/` | Entry page with Ramesh persona intro; initiates session |
| `ChatPage.tsx` | `/chat` | Main chat interface |
| `BookingPage.tsx` | `/booking` | Full-screen booking flow |
| `ConfirmationPage.tsx` | `/booking/confirm` | Booking success page |

---

## 7. ⚙️ Non-Functional Coverage

### Performance
| NFR | Requirement | Implementation |
|-----|------------|----------------|
| NFR-PERF-01 | App load ≤3s (4G), ≤6s (3G) | Bundle ≤500KB gzipped; code splitting; font subsetting; lazy loading |
| NFR-PERF-02 | AI text ≤3s; streaming starts ≤1.5s | SSE streaming; Spring WebFlux reactive; max_tokens: 500 |
| NFR-PERF-03 | STT ≤2s; TTS ≤2s | Bhashini API; audio ≤64kbps; 5s audio fallback to text |
| NFR-PERF-04 | Slider recalculate ≤100ms | Client-side `maturityCalculator.ts`; 100ms debounce |
| NFR-PERF-05 | WebP images, SVG icons | Vite build config; all static assets optimised |

### Availability & Reliability
| NFR | Requirement | Implementation |
|-----|------------|----------------|
| NFR-AVAIL-01 | ≥99.5% uptime | Stateless API; horizontal scaling; health check every 60s |
| NFR-AVAIL-02 | Graceful degradation | AI: Claude → Gemini → Rule FAQ; Voice: Bhashini → Web Speech → text; Rates: Redis → IndexedDB → bundle |
| NFR-AVAIL-03 | Session resilience | Message queue in IndexedDB; auto-retry on reconnect; OfflineBanner.tsx |

### Scalability
| NFR | Requirement | Implementation |
|-----|------------|----------------|
| NFR-SCALE-01 | ≥500 concurrent users | Stateless Spring Boot; Redis sessions; load-balancer ready |
| NFR-SCALE-02 | ≥100,000 session records | PostgreSQL with indexes; Redis for hot session reads |
| NFR-SCALE-03 | AI API rate limiting | Redis token bucket queue (max 1,000 depth); 30 req/min per session |

### Security
| NFR | Implementation |
|-----|---------------|
| NFR-SEC-01 | HTTPS/TLS 1.3; HSTS max-age=31536000 |
| NFR-SEC-02 | PII minimisation; Aadhaar last 4 only; phone masked |
| NFR-SEC-03 | AES-256 client-side PII encryption; session-scoped key |
| NFR-SEC-04 | JWT RBAC for admin; 8h expiry; `ROLE_ADMIN` claim |
| NFR-SEC-05 | AA consent TTL = user selection; immediate revocation invalidation |
| NFR-SEC-06 | HTML entity encoding; SQL parameterisation; prompt injection delimiters |
| NFR-SEC-07 | `npm audit` + OWASP Dependency Check; no CVSS ≥7.0 without mitigation |

### Accessibility & Usability
| NFR | Implementation |
|-----|---------------|
| NFR-UX-01 | Responsive 320px–1280px; touch targets ≥48×48px |
| NFR-UX-02 | Body text ≥16px; Nirakshar ≥24px; WCAG 2.1 AA (4.5:1 contrast) |
| NFR-UX-03 | Senior mode: font ≥20px, buttons +30%, animations ×0.5, TTS ×0.8 speed |
| NFR-UX-04 | `aria-label` in active language on all interactive elements |
| NFR-UX-05 | Plain-language errors in active dialect; no technical codes exposed |

### Compliance
| NFR | Implementation |
|-----|---------------|
| NFR-COMP-01 | No direct financial transactions (hackathon); AA sandbox only; RBI Master Direction 2021 |
| NFR-COMP-02 | DPDPA 2023 compliance; plain-language data collection disclosure; right to deletion |
| NFR-COMP-03 | Disclaimer at session start and every bank comparison screen |
| NFR-COMP-04 | DICGC ₹5 lakh per depositor per bank; factually accurate messaging |

### Maintainability
| NFR | Implementation |
|-----|---------------|
| NFR-MAINT-01 | ≥80% unit test coverage (JUnit 5 + Mockito); integration tests on booking flow (Testcontainers) |
| NFR-MAINT-02 | All secrets in `.env`; `.env.example` committed; no secrets in VCS |
| NFR-MAINT-03 | All endpoints versioned `/api/v1/...` |
| NFR-MAINT-04 | SpringDoc OpenAPI auto-generated; README with setup + env ref + arch diagram |
| NFR-MAINT-05 | Feature flags for voice, AA, Nirakshar; toggle without redeployment |

---

## 8. 🚨 Critical Constraints

### Latency Limits
| Constraint | Limit | Enforcement |
|-----------|-------|-------------|
| App load (4G) | ≤ 3 seconds | Bundle ≤500KB; code splitting |
| App load (3G) | ≤ 6 seconds | Font subsetting; lazy loading |
| AI text response | ≤ 3 seconds | SSE streaming; spring WebFlux |
| SSE first token | ≤ 1.5 seconds | Bhashini STT pre-processing while prompt builds |
| Voice round-trip (STT→AI→TTS) | ≤ 5 seconds | Parallel TTS generation after AI token completion |
| Bhashini STT (≤15s utterance) | ≤ 2 seconds | Direct API call; no queuing |
| Bhashini TTS | ≤ 2 seconds | Direct API call |
| Earnings slider recalculate | ≤ 100ms | Client-side only; no API call |

### Bundle & Asset Limits
- Total initial bundle: **≤ 500KB gzipped**
- Main chunk: **≤ 200KB gzipped**
- Audio files: **≤ 64 kbps** (3G compatibility)
- All images in **WebP format**
- All icons as **SVG** (no raster icons)

### API Rate Limits
| API | Limit | Mitigation |
|----|-------|-----------|
| Claude API | Tier-dependent (5 RPM / 25,000 TPM standard) | Request queue (max 1,000); Gemini fallback |
| ipapi.co (free) | 1,000 req/day | Redis cache per IP (1h TTL); ip-api.com backup |
| Upstash Redis (free) | 10,000 req/day | Batch cache operations; conservative TTLs |
| Chat endpoint (per session) | 30 req/min | Redis token bucket; 429 with Retry-After |

### Security Rules
- **NEVER** store Aadhaar number in full — last 4 digits only after verification
- **NEVER** store PAN in plain text — encrypted + 1h TTL only
- **NEVER** allow `is_current = TRUE` duplicate for same `(bank_id, tenor_months)` in `fd_rates`
- **NEVER** expose internal error codes or stack traces to end users
- **ALL** PII encrypted client-side (AES-256) before transmission to server
- **ALL** admin endpoints require JWT with `ROLE_ADMIN` claim — no exceptions
- HSTS max-age must be ≥ 31,536,000 seconds

### Data Retention Rules
- Session data: anonymised after 24h; deleted after 30 days
- Conversation history: 30-day TTL (MongoDB) + 7-day TTL (IndexedDB)
- OCR results (PII): **1-hour TTL only** in MongoDB
- Maturity reminders: phone stored as last 4 digits only
- IP addresses: first 2 octets only in PostgreSQL `sessions.client_ip`

### Compliance Constraints
- Application **SHALL NOT** facilitate direct financial transactions (hackathon version)
- AA integration **MUST** use RBI-approved sandbox only
- DICGC coverage **MUST NOT** be implied above ₹5 lakh
- Financial disclaimer **MUST** appear at session start and on every bank comparison screen
- Consent revocation **MUST** immediately invalidate all AA data access

---

## 9. 🧠 AI + Special Logic

### 9.1 AI Orchestration Flow

```
User Message
     │
     ├── SanitisationUtil.java (HTML encode + SQL param + prompt injection wrap)
     │
     ├── IntentClassifier
     │   ├── Stage 1: Keyword matching → confidence score
     │   └── Stage 2: AI classification call (if confidence < 0.70)
     │       └── Returns: UserIntent enum + confidence float
     │
     ├── System Prompt Builder (ChatService.java)
     │   ├── Persona: "GraminDhan AI financial guide"
     │   ├── Language directive: "Respond ONLY in {language}"
     │   ├── Tone: "Simple, warm, analogies, no English jargon"
     │   ├── Safety: "Always mention DICGC when safety discussed"
     │   ├── Analogy injection: relevant terms from MongoDB analogy_dictionary (via Redis cache)
     │   ├── User context: city, isSeniorCitizen, savingsAmount
     │   ├── Booking context: "User on Step {N}, collect {field_name}"
     │   └── Format: "Plain text. No markdown. Max 3 sentences."
     │
     ├── Conversation History (last 10 turns from MongoDB)
     │
     └── Primary AI Call → Claude `claude-sonnet-4-20250514` (stream: true, max_tokens: 500)
         │
         ├── SUCCESS: Translate Anthropic SSE → GraminDhan SSE tokens + events
         │
         ├── CIRCUIT BREAKER OPEN: → Gemini Flash fallback
         │   └── Translate Gemini streaming → GraminDhan SSE
         │
         └── BOTH FAIL: → faqService.getBestMatch(lastUserMessage)
             └── Return static FAQ response with fallback flag in response DTO
```

### 9.2 Analogy Engine Logic

The Analogy Engine is not a separate AI call — it injects pre-defined dictionary entries directly into the system prompt before sending to the AI model.

**Injection Logic:**
1. Intent classifier determines the topic (e.g., `RATE_INQUIRY`, `SAFETY_CONCERN`)
2. `AnalogyEngineService.getRelevantAnalogies(intent, languageCode)` queries MongoDB `analogy_dictionary` by `category` field
3. Top 3 most relevant analogies injected into system prompt as examples
4. AI is instructed: *"Use these analogies when explaining related concepts"*

**Term → Category Mapping:**

| Term | Category | Used When Intent Is |
|------|---------|---------------------|
| `interest_rate` | `rate` | RATE_INQUIRY |
| `tenor` | `time` | RATE_INQUIRY, BOOKING_INTENT |
| `fixed_deposit` | `product` | FD_INQUIRY |
| `dicgc_insurance` | `safety` | SAFETY_CONCERN |
| `premature_withdrawal` | `product` | PREMATURE_EXIT |
| `nomination` | `product` | NOMINEE_QUERY |
| `senior_rate` | `rate` | SENIOR_RATE |
| `tds` | `tax` | TAX_QUERY |
| `tax_saver_fd` | `tax` | TAX_QUERY |

### 9.3 Prompt Injection Prevention

```
User input is NEVER interpolated directly into the system prompt.
Mechanism:
  system_prompt = "[...all context above...]\n"
  messages = [
    { "role": "user", "content": "<user_message>" + sanitisedInput + "</user_message>" }
  ]
```

### 9.4 Senior Citizen Detection Logic

```
Triggers (any language, keyword OR semantic):
- Explicit age ≥60: "main 62 saal ka hoon", "I am 65"
- Implicit: "main retire ho gaya", "pension wala hoon", "buzurg hoon"

On detection:
1. `senior_detected` SSE event emitted: { estimatedAge: 63 }
2. PUT /api/v1/session/{id} → { userProfile: { isSeniorCitizen: true, estimatedAge: 63 } }
3. sessionStore.updateProfile({ isSeniorCitizen: true })
4. All rate queries automatically use senior_rate_percent
5. UI applies NFR-UX-03 adjustments (font, button size, animation speed, TTS speed)
```

### 9.5 Tax Saver FD Trigger Logic

```
Keyword triggers (any language variation):
- "tax bachana", "80C", "section 80c", "income tax", "kitna tax lagega", "tax save", "tax saving"

On trigger:
1. Intent classified as TAX_QUERY
2. card_trigger event: { cardType: "TAX_SAVER_FD_CARD" }
3. TaxSaverFDCard.tsx rendered
4. AI response explains: 80C deduction, 5-year lock-in, PPF/NSC comparison
5. TDS calculation adjusted in EarningsSlider.tsx
```

### 9.6 Idle Money Detection Logic (AAService.java)

```java
analyseIdleMoney(List<AccountTransaction> history):
  For each account in history:
    1. Filter transactions for last 90 days
    2. Calculate average balance: avg_balance = sum(daily_balances) / 90
    3. Calculate variance: variance = stddev(daily_balances) / avg_balance
    4. If avg_balance > 5000 AND variance < 0.05 (5%):
       → Mark as IDLE
       → estimatedIdleAmount = avg_balance
       → daysSinceActivity = days since last credit/debit
    5. Return IdleMoneyInsight { accountRef, estimatedIdleAmount, daysSinceActivity }
```

### 9.7 Voice Processing Pipeline

```
STT Pipeline (per utterance):
  Client: MediaRecorder API → WebM audio blob
  Backend: base64 encode → Bhashini ASR pipeline → transcript + confidence
  If confidence < 0.60 → return transcript with edit prompt
  If confidence ≥ 0.60 → pre-fill input field → user may edit → auto-submit on Send

TTS Pipeline (per AI response):
  Backend: AI response text → Bhashini TTS pipeline → base64 audio
  Upload to CDN → return URL
  SSE: audio_ready event → { audioUrl }
  Client: AudioPlayer.tsx → auto-play (respects senior speed + user opt-out)
```

### 9.8 Maturity Calculation Formula

```
// Client-side (maturityCalculator.ts) and server-side (MaturityCalculator.java)

Simple Interest (Quarterly/Monthly payout):
  interest = principal × rate/100 × months/12

Compound Interest (At Maturity):
  maturityAmount = principal × (1 + rate/400)^(months/3)  // quarterly compounding
  interestEarned = maturityAmount - principal

TDS Calculation:
  annualInterest = interestEarned × (12 / months)
  tdsThreshold = isSeniorCitizen ? 50000 : 40000
  if annualInterest > tdsThreshold:
    tdsRate = panProvided ? 0.10 : 0.20
    tdsAmount = interestEarned × tdsRate
  else:
    tdsAmount = 0

Senior Rate:
  effectiveRate = isSeniorCitizen ? ratePercent + 0.50 : ratePercent

Local Equivalents:
  riceBagsKg50 = floor(netMaturityAmount - principal) / 1800)
  fertilizerBagsKg50 = floor((netMaturityAmount - principal) / 700)
```

---

## 10. ✅ Completeness Checklist

### Functional Requirements Coverage

| Requirement ID | Description | Covered In Module |
|---------------|-------------|------------------|
| FR-UM-01 | Anonymous session initiation | Module 1 |
| FR-UM-02 | Soft profile creation | Module 1 |
| FR-UM-03 | Senior citizen auto-detection | Module 9 |
| FR-UM-04 | Session continuity (24h) | Module 1 |
| FR-LANG-01 | Auto language detection (triple fallback) | Module 2 |
| FR-LANG-02 | 5 supported languages | Module 2 |
| FR-LANG-03 | Language region mapping | Module 2 |
| FR-LANG-04 | Manual language override | Module 2 |
| FR-LANG-05 | Analogy engine localisation | Module 2, Module 9 |
| FR-AI-01 | Multi-turn context (50 turns) | Module 3 |
| FR-AI-02 | Intent detection (12 intents) | Module 3 |
| FR-AI-03 | Analogy engine (7 terms minimum) | Module 3, Module 9 |
| FR-AI-04 | DICGC trust signal | Module 9 |
| FR-AI-05 | Earnings display with local equivalents | Module 9 |
| FR-VOICE-01 | STT input via Bhashini | Module 4 |
| FR-VOICE-02 | TTS output via Bhashini | Module 4 |
| FR-VOICE-03 | Voice-first booking flow | Module 4, Module 6 |
| FR-VOICE-04 | Low-bandwidth audio (≤64kbps) | Module 4 |
| FR-ADV-01 | Interactive earnings slider | Module 9 |
| FR-ADV-02 | RBI rate cycle advisor | Module 9 |
| FR-ADV-03 | "Kya FD Sahi Hai?" quiz | Module 9 |
| FR-BOOK-01 | 5-step guided booking (all steps) | Module 6 |
| FR-BOOK-02 | Booking handoff (hackathon mode) | Module 6 |
| FR-COMP-01 | Padosi bank comparator | Module 7 |
| FR-COMP-02 | Rate data management | Module 5 |
| FR-COMP-03 | Local language comparison summary | Module 7 |
| FR-AA-01 | Idle money detection | Module 8 |
| FR-AA-02 | AA consent flow | Module 8 |
| FR-AA-03 | AA data handling | Module 8 |
| FR-NOTIF-01 | FD maturity reminder | Module 11 |
| FR-NOTIF-02 | Nominee reminder | Module 11 |
| FR-NOTIF-03 | Idle money nudge | Module 11 |
| FR-SHARE-01 | WhatsApp share | Module 11 |
| FR-SHARE-02 | Maturity summary card | Module 11 |
| FR-NIRAKSHAR-01 | Icon-based interface | Module 10 |
| FR-NIRAKSHAR-02 | Voice-in voice-out | Module 10 |
| FR-NIRAKSHAR-03 | Auto-activation on errors | Module 10 |
| FR-TAX-01 | Tax saver FD detector | Module 9 |
| FR-TAX-02 | TDS disclosure | Module 9 |
| FR-ADMIN-01 | Rate management dashboard | Module 12 |
| FR-ADMIN-02 | RBI rate stance update | Module 12 |
| FR-ADMIN-03 | Language content management | Module 12 |

**✅ All 41 functional requirements covered.**

### API Mapping Completeness

| Endpoint Group | Endpoints | Status |
|---------------|----------|--------|
| Session | 4 endpoints | ✅ Mapped |
| Chat | 3 endpoints + SSE stream | ✅ Mapped |
| Language | 2 endpoints | ✅ Mapped |
| FD Rates | 3 endpoints (+ admin) | ✅ Mapped |
| Booking | 5 endpoints | ✅ Mapped |
| Account Aggregator | 3 endpoints | ✅ Mapped |
| Notifications | 1 endpoint | ✅ Mapped |
| Admin | 10 endpoints | ✅ Mapped |
| Health | 1 endpoint | ✅ Mapped |

**✅ All 32 documented API endpoints mapped.**

### Database Schema Completeness

| Schema Item | Status |
|------------|--------|
| PostgreSQL: `sessions` table | ✅ |
| PostgreSQL: `user_profiles` table | ✅ |
| PostgreSQL: `banks` table + seed data | ✅ |
| PostgreSQL: `fd_rates` table + seed data | ✅ |
| PostgreSQL: `branch_locations` table + seed data | ✅ |
| PostgreSQL: `bookings` table | ✅ |
| PostgreSQL: `rbi_config` table + seed data | ✅ |
| PostgreSQL: `maturity_reminders` table | ✅ |
| PostgreSQL: `v_booking_funnel` view | ✅ |
| PostgreSQL: `v_language_distribution` view | ✅ |
| MongoDB: `conversations` collection | ✅ |
| MongoDB: `analogy_dictionary` collection + seed data | ✅ |
| MongoDB: `ocr_results` collection | ✅ |
| MongoDB: `faq_cache` collection | ✅ |
| Redis: All 11 key patterns | ✅ |
| IndexedDB: All 4 stores | ✅ |
| Flyway migration strategy | ✅ |
| PII handling & encryption at rest | ✅ |

**✅ All database schemas mapped.**

### Frontend Component Completeness

| Component Category | Count | Status |
|-------------------|-------|--------|
| Chat interface components | 5 | ✅ |
| UI card components | 8 | ✅ |
| Booking step components | 6 | ✅ |
| Voice interface components | 3 | ✅ |
| Nirakshar mode components | 3 | ✅ |
| Calculator components | 2 | ✅ |
| Layout components | 4 | ✅ |
| Shared UI components | 4 | ✅ |
| Pages | 4 | ✅ |
| Zustand stores | 4 | ✅ |
| Custom hooks | 6 | ✅ |
| Service files | 7 | ✅ |
| i18n locale files | 5 | ✅ |
| Utility functions | 4 | ✅ |

**✅ All frontend components mapped.**

### Edge Cases Completeness

| Category | Status |
|---------|--------|
| All 3 language detection fallbacks | ✅ |
| AI provider fallback chain (Claude → Gemini → FAQ → static) | ✅ |
| Voice fallback chain (Bhashini → Web Speech → text-only) | ✅ |
| FD rate fallback (Redis → IndexedDB → bundle) | ✅ |
| AA fallback (sandbox → mock → hidden) | ✅ |
| Session expiry/restoration edge cases | ✅ |
| Offline message queuing | ✅ |
| Booking step validation errors | ✅ |
| KYC OCR failure fallback | ✅ |
| Rate limiting overflow | ✅ |
| Concurrent admin rate updates | ✅ |
| PII auto-purge on session delete | ✅ |

**✅ All critical edge cases documented.**

### External Integrations Completeness

| Integration | Purpose | Fallback Documented | Status |
|------------|---------|---------------------|--------|
| Bhashini API (STT/TTS) | Voice interface | Text-only mode | ✅ |
| Claude API | Primary AI | Gemini → FAQ | ✅ |
| Gemini API (chat + vision) | AI fallback + KYC OCR | FAQ + manual KYC | ✅ |
| ipapi.co | IP geolocation | ip-api.com → browser lang | ✅ |
| AA Sandbox (Finvu/OneMoney) | Idle money detection | Mock data → hidden | ✅ |
| WhatsApp (wa.me) | Viral share | Clipboard copy | ✅ |
| Redis (Upstash) | Cache + sessions | Degraded performance mode | ✅ |
| MongoDB Atlas | Conversations + content | Local Docker | ✅ |
| PostgreSQL (Railway/Supabase) | Primary DB | Local Docker | ✅ |
| Vercel | Frontend hosting | Railway backup | ✅ |

**✅ All 10 external integrations mapped with fallbacks.**

### Non-Functional Requirements Completeness

| NFR Category | Requirements | Covered |
|-------------|-------------|---------|
| Performance (NFR-PERF-01 to 05) | 5 | ✅ 5/5 |
| Availability (NFR-AVAIL-01 to 03) | 3 | ✅ 3/3 |
| Scalability (NFR-SCALE-01 to 03) | 3 | ✅ 3/3 |
| Security (NFR-SEC-01 to 07) | 7 | ✅ 7/7 |
| Accessibility (NFR-UX-01 to 05) | 5 | ✅ 5/5 |
| Connectivity (NFR-CONN-01 to 04) | 4 | ✅ 4/4 |
| i18n (NFR-I18N-01 to 03) | 3 | ✅ 3/3 |
| Maintainability (NFR-MAINT-01 to 05) | 5 | ✅ 5/5 |
| Compliance (NFR-COMP-01 to 04) | 4 | ✅ 4/4 |
| Observability (NFR-OBS-01 to 04) | 4 | ✅ 4/4 |

**✅ All 43 non-functional requirements covered.**

---

### ⚠️ Items Requiring Clarification / Attention Before Development

1. **Bhashini API key approval**: Apply on Day 0 — can take 24–48 hours. Voice module cannot be tested until key arrives.
2. **AA Sandbox registration**: Apply 48 hours before hack start. Without registration, demo must use mock AA data via feature flag.
3. **CDN for TTS audio**: Blueprint references `cdn.gramindhan.in` — a CDN endpoint must be provisioned (Cloudflare R2 or AWS S3 + CloudFront free tier) for audio file serving.
4. **Maturity Summary PNG generation**: FR-SHARE-02 references a PNG card but no library is specified in `07_dependencies.md`. `html2canvas` or server-side `puppeteer` (headless) should be added to dependencies.
5. **Web Push notification service**: NFR-OBS for push notifications requires a push service (Firebase Cloud Messaging recommended for free tier). Not listed in dependencies — needs to be added.
6. **Bhashini Bhojpuri TTS quality**: Bhojpuri TTS quality on Bhashini may be lower than Hindi. Fallback to Hindi TTS for Bhojpuri if quality is insufficient should be implemented as a configurable option.
7. **Summary PDF for branch visit**: FR-BOOK-02 mentions a downloadable summary PDF for branch visit. PDF generation library (e.g., `pdf-lib`) not listed in frontend dependencies.

---

*Document End — GraminDhan AI Project Breakdown v1.0*  
*Derived from: 01_functional_requirements.md, 02_non_functional_requirements.md, 03_backend_requirements.md, 04_frontend_requirements.md, 05_api_requirements.md, 06_database_requirements.md, 07_dependencies.md, GraminDhan_AI_Blueprint.docx*

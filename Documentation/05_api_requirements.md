# GraminDhan AI — API Requirements

**Project:** GraminDhan AI — Vernacular FD Advisor
**Version:** 1.0.0
**Classification:** Hackathon Blueprint · Internal Technical Document
**Last Updated:** 2026

---

## Table of Contents

1. [API Architecture Overview](#1-api-architecture-overview)
2. [Internal REST API — Full Endpoint Reference](#2-internal-rest-api--full-endpoint-reference)
3. [Server-Sent Events (SSE) — Streaming API](#3-server-sent-events-sse--streaming-api)
4. [External API Integrations](#4-external-api-integrations)
5. [Authentication & Authorisation](#5-authentication--authorisation)
6. [Request & Response Standards](#6-request--response-standards)
7. [Error Response Schema](#7-error-response-schema)
8. [Rate Limiting](#8-rate-limiting)
9. [API Documentation](#9-api-documentation)

---

## 1. API Architecture Overview

```
┌─────────────────────────────────────────────────┐
│                   Frontend (React PWA)           │
│          REST + SSE  │  WebSocket (push)         │
└─────────────────────┬───────────────────────────┘
                       │
             ┌─────────▼──────────┐
             │  Spring Boot API   │
             │  /api/v1/**        │
             └──┬──┬──┬──┬──┬────┘
                │  │  │  │  │
    ┌───────────┘  │  │  │  └──────────────┐
    │              │  │  │                 │
    ▼              ▼  │  ▼                 ▼
Claude/Gemini  Bhashini│ PostgreSQL       AA Sandbox
AI Provider    STT/TTS  │  + MongoDB       (Finvu/OneMoney)
                        │
                        ▼
                    ipapi.co
                    (IP Geolocation)
```

**Base URL (Production):** `https://api.gramindhan.in`
**Base URL (Development):** `http://localhost:8080`
**API Version Prefix:** `/api/v1`
**Content Type:** `application/json` (all requests and responses unless noted)

---

## 2. Internal REST API — Full Endpoint Reference

---

### 2.1 Session Endpoints

#### `POST /api/v1/session/init`
**Description:** Initialise a new anonymous session. Called on app load.

**Request Headers:**
```
Accept-Language: hi-IN, en-US   (optional — for browser language fallback)
X-GPS-LAT: 26.7606              (optional — for GPS language detection)
X-GPS-LNG: 83.3732              (optional)
```

**Request Body:** None

**Response — 201 Created:**
```json
{
  "sessionId": "550e8400-e29b-41d4-a716-446655440000",
  "detectedLanguage": "bhojpuri",
  "languageSource": "gps",
  "detectedCity": "Gorakhpur",
  "detectedState": "Uttar Pradesh",
  "expiresAt": "2026-01-15T14:30:00Z",
  "featureFlags": {
    "voiceEnabled": true,
    "niraksharMode": false,
    "aaIntegrationEnabled": true
  }
}
```

---

#### `GET /api/v1/session/{sessionId}`
**Description:** Retrieve current session state.

**Response — 200 OK:**
```json
{
  "sessionId": "uuid",
  "createdAt": "ISO-8601",
  "detectedLanguage": "bhojpuri",
  "userProfile": {
    "isSeniorCitizen": false,
    "estimatedAge": null,
    "city": "Gorakhpur",
    "savingsAmount": 50000
  },
  "bookingState": {
    "currentStep": 2,
    "amount": 50000,
    "duration": null
  },
  "conversationTurnCount": 7
}
```

**Response — 404 Not Found:** Session expired or not found.

---

#### `PUT /api/v1/session/{sessionId}`
**Description:** Update session attributes (language override, profile updates).

**Request Body:**
```json
{
  "languageOverride": "hindi",
  "userProfile": {
    "isSeniorCitizen": true,
    "estimatedAge": 63
  },
  "featureFlags": {
    "niraksharMode": true
  }
}
```

**Response — 200 OK:** Updated session object.

---

### 2.2 Chat Endpoints

#### `POST /api/v1/chat/message`
**Description:** Submit a user message. Returns SSE stream. See Section 3 for streaming details.

**Request Body:**
```json
{
  "sessionId": "uuid",
  "message": "Bhauji, ee FD sahi ba ka?",
  "messageType": "text",
  "languageCode": "bhojpuri",
  "clientTimestamp": "2026-01-15T10:00:00Z"
}
```

**Response:** `Content-Type: text/event-stream` — see Section 3.

---

#### `POST /api/v1/chat/voice`
**Description:** Submit a voice audio blob. Backend calls Bhashini STT, returns transcript + SSE stream.

**Request:** `Content-Type: multipart/form-data`
```
sessionId: uuid
audio: <binary audio blob>
languageCode: bhojpuri
mimeType: audio/webm
```

**Response — 200 OK (transcript first, then SSE stream):**
```json
{
  "transcript": "Bhauji, ee FD sahi ba ka?",
  "confidence": 0.91,
  "streamUrl": "/api/v1/chat/stream/{messageId}"
}
```

---

#### `GET /api/v1/chat/history/{sessionId}`
**Description:** Retrieve full conversation history for a session.

**Query Parameters:**
- `limit` (optional, default: 50): Number of messages to return
- `before` (optional): Cursor for pagination (message timestamp)

**Response — 200 OK:**
```json
{
  "sessionId": "uuid",
  "messages": [
    {
      "id": "msg-001",
      "role": "user",
      "content": "FD kya hota hai?",
      "languageCode": "hindi",
      "timestamp": "ISO-8601"
    },
    {
      "id": "msg-002",
      "role": "assistant",
      "content": "FD matlab Fixed Deposit — ek taala lagi tijori...",
      "languageCode": "hindi",
      "intent": "FD_INQUIRY",
      "audioUrl": "https://cdn.gramindhan.in/audio/msg-002.mp3",
      "cardTrigger": null,
      "timestamp": "ISO-8601"
    }
  ],
  "totalCount": 2,
  "hasMore": false
}
```

---

### 2.3 Language Endpoints

#### `POST /api/v1/language/detect`
**Description:** Detect language from GPS coordinates or IP.

**Request Body:**
```json
{
  "latitude": 26.7606,
  "longitude": 83.3732,
  "ipAddress": "203.122.XX.XX",
  "browserLanguage": "hi-IN"
}
```

**Response — 200 OK:**
```json
{
  "detectedLanguage": "bhojpuri",
  "languageCode": "bho",
  "detectionSource": "gps",
  "city": "Gorakhpur",
  "state": "Uttar Pradesh",
  "confidence": 0.95,
  "fallbackLanguage": "hindi"
}
```

---

#### `GET /api/v1/language/supported`
**Description:** List all supported languages with metadata.

**Response — 200 OK:**
```json
{
  "languages": [
    {
      "code": "bhojpuri",
      "displayName": "भोजपुरी",
      "script": "devanagari",
      "ttsSupported": true,
      "sttSupported": true
    }
  ]
}
```

---

### 2.4 FD Rate Endpoints

#### `GET /api/v1/fd-rates`
**Description:** Retrieve all FD rates across all banks and tenors.

**Query Parameters:**
- `city` (optional): Filter to banks with branches in this city
- `tenor` (optional): Filter by tenor in months (3, 6, 12, 24, 36)
- `sortBy` (optional, default: `rate_desc`): `rate_desc | rate_asc | bank_name`

**Response — 200 OK:**
```json
{
  "rates": [
    {
      "bankId": "suryoday-sfb",
      "bankName": "Suryoday Small Finance Bank",
      "tenor": 12,
      "ratePercent": 8.50,
      "seniorCitizenRatePercent": 9.00,
      "minAmount": 1000,
      "maxAmount": null,
      "hasBranchInCity": true,
      "branchCount": 2,
      "bestForTag": "highest_rate",
      "lastUpdated": "2026-01-14"
    }
  ],
  "cacheAge": "2 hours",
  "lastFetched": "2026-01-15T08:00:00Z"
}
```

---

#### `POST /api/v1/fd-rates/calculate`
**Description:** Calculate FD maturity for given parameters.

**Request Body:**
```json
{
  "principal": 50000,
  "ratePercent": 8.50,
  "tenorMonths": 12,
  "payoutType": "at_maturity",
  "isSeniorCitizen": false,
  "applyTDS": true,
  "panProvided": true
}
```

**Response — 200 OK:**
```json
{
  "principal": 50000,
  "ratePercent": 8.50,
  "effectiveRate": 8.50,
  "tenorMonths": 12,
  "maturityAmount": 54250,
  "interestEarned": 4250,
  "tdsRate": 10,
  "tdsAmount": 425,
  "netMaturityAmount": 53825,
  "maturityDate": "2027-01-15",
  "localEquivalents": {
    "riceBagsKg50": 28,
    "fertilizerBagsKg50": 6,
    "description_hindi": "lagbhag 28 bori chawal ke barabar"
  },
  "payoutSchedule": null
}
```

---

### 2.5 Booking Endpoints

#### `POST /api/v1/booking/start`
**Description:** Initialise booking state machine for a session.

**Request Body:**
```json
{
  "sessionId": "uuid",
  "bankId": "suryoday-sfb"
}
```

**Response — 201 Created:**
```json
{
  "bookingId": "book-uuid",
  "sessionId": "uuid",
  "currentStep": 1,
  "bankDetails": { "bankId": "suryoday-sfb", "bankName": "Suryoday SFB" },
  "nextStepPrompt": "Aap kitna paisa lagana chahte ho?"
}
```

---

#### `PUT /api/v1/booking/{bookingId}/step`
**Description:** Submit data for the current booking step and advance.

**Request Body:**
```json
{
  "step": 1,
  "data": {
    "amount": 50000
  }
}
```

**Response — 200 OK:**
```json
{
  "bookingId": "book-uuid",
  "completedStep": 1,
  "currentStep": 2,
  "collectedData": {
    "amount": 50000,
    "maturityPreview": 54250
  },
  "nextStepPrompt": "Kitne time ke liye lagana hai?",
  "validationErrors": []
}
```

---

#### `POST /api/v1/booking/{bookingId}/confirm`
**Description:** Finalise booking. In hackathon mode, generates branch visit summary.

**Response — 200 OK:**
```json
{
  "bookingId": "book-uuid",
  "status": "confirmed",
  "summary": {
    "bank": "Suryoday Small Finance Bank",
    "amount": 50000,
    "tenor": "12 months",
    "rate": "8.50% p.a.",
    "maturityDate": "2027-01-15",
    "maturityAmount": 54250,
    "nearestBranch": {
      "name": "Suryoday SFB Gorakhpur",
      "address": "Civil Lines, Gorakhpur",
      "mapsLink": "https://maps.google.com/?q=..."
    }
  },
  "whatsappShareText": "Maine Suryoday Bank mein ₹50,000 lagaye — 1 saal mein ₹54,250 milenge! 🌾",
  "maturityReminderScheduled": false
}
```

---

#### `POST /api/v1/booking/{bookingId}/abandon`
**Description:** Mark booking as abandoned (for drop-off analytics).

**Request Body:**
```json
{ "abandonedAtStep": 3, "reason": "user_navigated_away" }
```

**Response — 200 OK.**

---

### 2.6 Account Aggregator Endpoints

#### `POST /api/v1/aa/consent/initiate`
**Description:** Initiate AA consent flow. Returns consent handle.

**Request Body:**
```json
{
  "sessionId": "uuid",
  "consentPurpose": "idle_money_detection",
  "consentDurationDays": 180,
  "fiTypes": ["DEPOSIT"],
  "fetchType": "PERIODIC",
  "frequency": { "unit": "MONTH", "value": 1 }
}
```

**Response — 200 OK:**
```json
{
  "consentHandle": "consent-uuid",
  "consentRedirectUrl": "https://aa-sandbox.finvu.in/consent/consent-uuid",
  "expiresAt": "ISO-8601"
}
```

---

#### `GET /api/v1/aa/consent/{consentHandle}/status`
**Description:** Poll consent approval status.

**Response — 200 OK:**
```json
{
  "status": "PENDING | APPROVED | REJECTED | EXPIRED",
  "consentHandle": "consent-uuid",
  "approvedAt": null
}
```

---

#### `GET /api/v1/aa/insights/{sessionId}`
**Description:** Retrieve idle money insights after consent is approved.

**Response — 200 OK:**
```json
{
  "idleMoneyDetected": true,
  "insights": [
    {
      "estimatedIdleAmount": 20000,
      "daysSinceSignificantActivity": 95,
      "nudgeMessage_bhojpuri": "Ramesh ji, aapke ₹20,000 so rahe hain. Yahan lagao toh khad-beej ke paise nikal aayenge."
    }
  ],
  "dataFetchedAt": "ISO-8601"
}
```

---

### 2.7 Notification Endpoints

#### `POST /api/v1/notifications/reminder`
**Description:** Schedule an FD maturity reminder.

**Request Body:**
```json
{
  "sessionId": "uuid",
  "bookingId": "book-uuid",
  "reminderDate": "2027-01-14",
  "channels": ["push", "whatsapp"],
  "languageCode": "bhojpuri",
  "phone": "+91XXXXXXXXXX"
}
```

**Response — 201 Created.**

---

### 2.8 Admin Endpoints

All admin endpoints require `Authorization: Bearer <JWT>` with `ROLE_ADMIN` claim.

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/admin/auth/login` | Admin login |
| `PUT` | `/api/v1/admin/fd-rates/{rateId}` | Update FD rate |
| `POST` | `/api/v1/admin/fd-rates` | Add new FD rate |
| `PUT` | `/api/v1/admin/rbi-stance` | Update RBI rate cycle flag |
| `GET` | `/api/v1/admin/analytics/overview` | Session and booking funnel stats |
| `GET` | `/api/v1/admin/analytics/drop-off` | Booking step drop-off analysis |
| `PUT` | `/api/v1/admin/analogy/{term}/{lang}` | Update analogy dictionary entry |
| `GET` | `/api/v1/admin/feature-flags` | List feature flags |
| `PUT` | `/api/v1/admin/feature-flags/{flag}` | Toggle feature flag |
| `GET` | `/api/v1/admin/sessions/active` | Count of active sessions |

---

### 2.9 Health Endpoint

#### `GET /health`

**Response — 200 OK:**
```json
{
  "status": "UP",
  "timestamp": "ISO-8601",
  "components": {
    "database": { "status": "UP", "latencyMs": 3 },
    "redis": { "status": "UP", "latencyMs": 1 },
    "aiProvider": { "status": "UP", "provider": "claude" },
    "bhashiniAPI": { "status": "UP" },
    "aasandbox": { "status": "UP" }
  }
}
```

---

## 3. Server-Sent Events (SSE) — Streaming API

### 3.1 Stream Endpoint

```
POST /api/v1/chat/message
Content-Type: application/json
Accept: text/event-stream
```

### 3.2 Event Types

| Event Name | Payload | Description |
|-----------|---------|-------------|
| `token` | `{ "token": "..." }` | One AI response token (streamed progressively) |
| `intent_detected` | `{ "intent": "BOOKING_INTENT", "confidence": 0.92 }` | Detected user intent |
| `card_trigger` | `{ "cardType": "DICGC_TRUST_BADGE" }` | Trigger a UI card |
| `audio_ready` | `{ "audioUrl": "https://cdn..." }` | TTS audio URL available |
| `senior_detected` | `{ "estimatedAge": 63 }` | Senior citizen flag triggered |
| `booking_trigger` | `{ "bankId": "suryoday-sfb" }` | Booking flow should initiate |
| `done` | `{ "fullResponse": "...", "turnId": "turn-001" }` | Stream complete |
| `error` | `{ "code": "AI_TIMEOUT", "fallback": "..." }` | Stream error with fallback |

### 3.3 Stream Example

```
event: token
data: {"token": "Ramesh"}

event: token
data: {"token": " ji,"}

event: token
data: {"token": " aapka paisa poora safe hai."}

event: intent_detected
data: {"intent": "SAFETY_CONCERN", "confidence": 0.95}

event: card_trigger
data: {"cardType": "DICGC_TRUST_BADGE"}

event: audio_ready
data: {"audioUrl": "https://cdn.gramindhan.in/audio/turn-001-bhojpuri.mp3"}

event: done
data: {"fullResponse": "Ramesh ji, aapka paisa poora safe hai.", "turnId": "turn-001"}
```

---

## 4. External API Integrations

### 4.1 Bhashini API (Speech)

**Provider:** MeitY / Bhashini (Government of India)
**Base URL:** `https://dhruva-api.bhashini.gov.in`

#### STT (Speech-to-Text)

```http
POST /services/inference/pipeline
Authorization: {BHASHINI_API_KEY}
Content-Type: application/json

{
  "pipelineTasks": [{
    "taskType": "asr",
    "config": {
      "language": { "sourceLanguage": "bho" },
      "serviceId": "{BHASHINI_ASR_SERVICE_ID}"
    }
  }],
  "inputData": {
    "audio": [{ "audioContent": "<base64-audio>" }]
  }
}
```

**Response:**
```json
{
  "pipelineResponse": [{
    "taskType": "asr",
    "output": [{ "source": "Bhauji ee FD sahi ba ka" }]
  }]
}
```

#### TTS (Text-to-Speech)

```http
POST /services/inference/pipeline
{
  "pipelineTasks": [{
    "taskType": "tts",
    "config": {
      "language": { "sourceLanguage": "hi" },
      "gender": "male",
      "serviceId": "{BHASHINI_TTS_SERVICE_ID}"
    }
  }],
  "inputData": {
    "input": [{ "source": "Namaste Ramesh ji" }]
  }
}
```

**Response:** Base64 audio in `audioContent` field.

**Language Code Mapping:**

| GraminDhan Language | Bhashini Code |
|--------------------|--------------|
| bhojpuri | `bho` |
| hindi | `hi` |
| bengali | `bn` |
| marathi | `mr` |
| english | `en` |

---

### 4.2 Claude AI API (Primary AI Provider)

**Base URL:** `https://api.anthropic.com/v1`

```http
POST /messages
x-api-key: {CLAUDE_API_KEY}
anthropic-version: 2023-06-01
Content-Type: application/json

{
  "model": "claude-sonnet-4-20250514",
  "max_tokens": 500,
  "stream": true,
  "system": "{dynamically constructed system prompt}",
  "messages": [
    { "role": "user", "content": "..." },
    { "role": "assistant", "content": "..." }
  ]
}
```

**Streaming:** Uses Anthropic's SSE streaming format. Backend translates to GraminDhan's SSE format.

---

### 4.3 Gemini API (Fallback AI + OCR)

**Base URL:** `https://generativelanguage.googleapis.com/v1beta`

```http
POST /models/gemini-2.0-flash:streamGenerateContent?key={GEMINI_API_KEY}
Content-Type: application/json

{
  "contents": [{ "parts": [{ "text": "..." }] }],
  "generationConfig": { "maxOutputTokens": 500, "temperature": 0.7 }
}
```

**Vision (OCR for KYC documents):**
```json
{
  "contents": [{
    "parts": [
      { "inlineData": { "mimeType": "image/jpeg", "data": "<base64-image>" } },
      { "text": "Extract: full name, date of birth, and ID number from this document. Respond only in JSON." }
    ]
  }]
}
```

---

### 4.4 ipapi.co (IP Geolocation)

```http
GET https://ipapi.co/{IP_ADDRESS}/json/?key={IPAPI_KEY}
```

**Response fields used:**
- `city` → City name for branch lookup
- `region` → State name for language mapping
- `country_code` → Ensure IN (India) only

**Fallback:** If ipapi.co fails, use `ip-api.com` as secondary.

---

### 4.5 Account Aggregator Sandbox (Finvu / OneMoney)

**Sandbox Base URL:** Provided on registration with AA operator.

**Key endpoints used:**

| Endpoint | Purpose |
|----------|---------|
| `POST /consent` | Create consent request |
| `GET /consent/{handle}` | Poll consent status |
| `POST /data-session` | Initiate data fetch after consent |
| `GET /data/{sessionId}` | Retrieve financial data |

**Data format:** AA framework standard (RBI-defined JSON schema, encrypted with JWE).

---

## 5. Authentication & Authorisation

### 5.1 Session Authentication (Public Endpoints)

- All public API calls MUST include `X-Session-Id: {sessionId}` header
- Session ID is validated against Redis on every request
- Invalid or expired session returns `401 Unauthorized`

### 5.2 Admin Authentication (JWT)

```http
POST /api/v1/admin/auth/login
{
  "username": "admin",
  "password": "..."
}

Response:
{
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "expiresIn": 28800,
  "tokenType": "Bearer"
}
```

Subsequent admin requests:
```http
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9...
```

---

## 6. Request & Response Standards

### 6.1 Request Headers (All Requests)

```
Content-Type: application/json
Accept: application/json
X-Session-Id: {sessionId}           (required for all non-session-init endpoints)
X-Request-Id: {uuid}                (optional — for request tracing)
X-App-Version: 1.0.0                (optional — for compatibility tracking)
```

### 6.2 Response Envelope

All successful responses follow this structure:
```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "requestId": "uuid",
    "timestamp": "ISO-8601",
    "version": "v1"
  }
}
```

### 6.3 Pagination (List Endpoints)

```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 20,
    "hasMore": true,
    "nextCursor": "cursor-token"
  }
}
```

---

## 7. Error Response Schema

```json
{
  "success": false,
  "error": {
    "code": "SESSION_NOT_FOUND",
    "message": "Aapka session expire ho gaya. Please reload karein.",
    "technicalDetail": "Session ID 550e84... not found in Redis",
    "timestamp": "ISO-8601"
  }
}
```

### Error Code Reference

| Code | HTTP Status | Description |
|------|-----------|-------------|
| `SESSION_NOT_FOUND` | 404 | Session expired or invalid |
| `SESSION_LIMIT_EXCEEDED` | 429 | Too many active sessions from IP |
| `INVALID_LANGUAGE_CODE` | 400 | Unsupported language code provided |
| `BOOKING_STEP_INVALID` | 400 | Step data missing or out of sequence |
| `BOOKING_NOT_FOUND` | 404 | Booking ID not found |
| `VOICE_UNAVAILABLE` | 503 | Bhashini API unreachable |
| `AI_PROVIDER_UNAVAILABLE` | 503 | Claude and Gemini both unreachable |
| `AI_PROVIDER_TIMEOUT` | 504 | AI response exceeded time limit |
| `AA_CONSENT_PENDING` | 202 | Consent not yet approved |
| `AA_CONSENT_REJECTED` | 403 | User rejected AA consent |
| `RATE_LIMIT_EXCEEDED` | 429 | Too many requests from this session |
| `VALIDATION_ERROR` | 422 | Request body failed validation |
| `INTERNAL_ERROR` | 500 | Unexpected server error |

---

## 8. Rate Limiting

| Endpoint Group | Limit | Window | Scope |
|---------------|-------|--------|-------|
| `/api/v1/chat/**` | 30 requests | 1 minute | Per session |
| `/api/v1/booking/**` | 10 requests | 1 hour | Per session |
| `/api/v1/session/init` | 5 requests | 1 minute | Per IP |
| `/api/v1/aa/**` | 10 requests | 1 hour | Per session |
| `/api/v1/admin/**` | 100 requests | 1 minute | Per IP |
| All other public endpoints | 100 requests | 1 minute | Per session |

Rate limit headers returned on every response:
```
X-RateLimit-Limit: 30
X-RateLimit-Remaining: 24
X-RateLimit-Reset: 1705312860
```

On rate limit breach, response is `429 Too Many Requests` with `Retry-After` header.

---

## 9. API Documentation

- **Swagger UI:** Available at `https://api.gramindhan.in/swagger-ui.html`
- **OpenAPI JSON:** `https://api.gramindhan.in/v3/api-docs`
- **Postman Collection:** Exported and committed to `/docs/postman/GraminDhan_API.postman_collection.json`

All endpoints are documented with:
- Request/response examples
- Required and optional fields
- Authentication requirements
- Possible error codes

---

*Document End — API Requirements v1.0*

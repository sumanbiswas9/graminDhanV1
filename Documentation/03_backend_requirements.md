# GraminDhan AI — Backend Requirements

**Project:** GraminDhan AI — Vernacular FD Advisor
**Version:** 1.0.0
**Classification:** Hackathon Blueprint · Internal Technical Document
**Owner:** Lead Engineer (Suman)
**Last Updated:** 2026

---

## Table of Contents

1. [Technology Stack](#1-technology-stack)
2. [Project Structure](#2-project-structure)
3. [Core Modules](#3-core-modules)
4. [AI Orchestration Layer](#4-ai-orchestration-layer)
5. [Language Detection Service](#5-language-detection-service)
6. [Account Aggregator Integration](#6-account-aggregator-integration)
7. [Security Architecture](#7-security-architecture)
8. [Caching Strategy](#8-caching-strategy)
9. [Error Handling](#9-error-handling)
10. [Configuration & Environment](#10-configuration--environment)
11. [Build & Deployment](#11-build--deployment)

---

## 1. Technology Stack

| Layer | Technology | Version | Justification |
|-------|-----------|---------|---------------|
| Runtime | Java | 17 LTS | LTS stability, Spring Boot ecosystem |
| Framework | Spring Boot | 3.2.x | Robust REST API, security, DI, auto-config |
| Build Tool | Maven | 3.9.x | Dependency management, reproducible builds |
| API Style | REST + SSE | — | REST for CRUD; SSE for AI response streaming |
| Auth | Spring Security + JWT | — | Stateless auth for API + admin panel |
| Cache | Redis | 7.x | Session cache, FD rate cache, AA token store |
| ORM | Spring Data JPA + Hibernate | — | PostgreSQL interaction |
| Primary DB | PostgreSQL | 15.x | Session, FD rate, user profile data |
| Document Store | MongoDB | 6.x | Conversation history, analogy dictionary |
| Encryption | AES-256 (Bouncy Castle) | — | Client-side PII encryption, ZK layer |
| Validation | Jakarta Bean Validation | 3.x | Input sanitisation |
| Docs | SpringDoc OpenAPI (Swagger UI) | 2.x | Auto-generated API documentation |
| Testing | JUnit 5 + Mockito + Testcontainers | — | Unit, integration, and container tests |
| Containerisation | Docker + Docker Compose | — | Consistent dev and deployment environments |

---

## 2. Project Structure

```
gramindhan-backend/
├── src/
│   ├── main/
│   │   ├── java/com/gramindhan/
│   │   │   ├── GraminDhanApplication.java          # Main entry point
│   │   │   ├── config/
│   │   │   │   ├── SecurityConfig.java              # Spring Security + CORS
│   │   │   │   ├── RedisConfig.java                 # Redis connection pool
│   │   │   │   ├── MongoConfig.java                 # MongoDB config
│   │   │   │   └── OpenApiConfig.java               # Swagger config
│   │   │   ├── controller/
│   │   │   │   ├── ChatController.java              # /api/v1/chat endpoints
│   │   │   │   ├── LanguageController.java          # /api/v1/language endpoints
│   │   │   │   ├── FDRateController.java            # /api/v1/fd-rates endpoints
│   │   │   │   ├── BookingController.java           # /api/v1/booking endpoints
│   │   │   │   ├── AAController.java                # /api/v1/aa endpoints
│   │   │   │   ├── AdminController.java             # /api/v1/admin endpoints
│   │   │   │   └── HealthController.java            # /health endpoint
│   │   │   ├── service/
│   │   │   │   ├── ChatService.java                 # AI orchestration
│   │   │   │   ├── LanguageDetectionService.java    # GPS/IP/Browser detection
│   │   │   │   ├── AnalogyEngineService.java        # Analogy dictionary lookup
│   │   │   │   ├── FDRateService.java               # Rate fetch + cache
│   │   │   │   ├── BookingService.java              # 5-step booking state machine
│   │   │   │   ├── AAService.java                   # Account Aggregator logic
│   │   │   │   ├── EncryptionService.java           # AES-256 PII encryption
│   │   │   │   ├── NotificationService.java         # Push + WhatsApp reminders
│   │   │   │   └── RBICycleService.java             # Rate timing advisor
│   │   │   ├── model/
│   │   │   │   ├── Session.java                     # PostgreSQL entity
│   │   │   │   ├── UserProfile.java                 # PostgreSQL entity
│   │   │   │   ├── FDRate.java                      # PostgreSQL entity
│   │   │   │   ├── Bank.java                        # PostgreSQL entity
│   │   │   │   ├── BranchLocation.java              # PostgreSQL entity
│   │   │   │   ├── BookingRecord.java               # PostgreSQL entity
│   │   │   │   ├── ConversationDocument.java        # MongoDB document
│   │   │   │   └── AnalogyEntry.java                # MongoDB document
│   │   │   ├── repository/
│   │   │   │   ├── SessionRepository.java
│   │   │   │   ├── UserProfileRepository.java
│   │   │   │   ├── FDRateRepository.java
│   │   │   │   ├── BankRepository.java
│   │   │   │   ├── BookingRepository.java
│   │   │   │   ├── ConversationRepository.java      # MongoDB
│   │   │   │   └── AnalogyRepository.java           # MongoDB
│   │   │   ├── dto/
│   │   │   │   ├── ChatRequestDTO.java
│   │   │   │   ├── ChatResponseDTO.java
│   │   │   │   ├── BookingRequestDTO.java
│   │   │   │   ├── FDRateResponseDTO.java
│   │   │   │   └── AAConsentRequestDTO.java
│   │   │   ├── security/
│   │   │   │   ├── JwtTokenProvider.java
│   │   │   │   ├── JwtAuthFilter.java
│   │   │   │   └── AdminUserDetailsService.java
│   │   │   ├── exception/
│   │   │   │   ├── GlobalExceptionHandler.java
│   │   │   │   ├── SessionNotFoundException.java
│   │   │   │   ├── AAConsentException.java
│   │   │   │   └── BhashiniAPIException.java
│   │   │   └── util/
│   │   │       ├── RegionLanguageMapper.java
│   │   │       ├── MaturityCalculator.java
│   │   │       └── SanitisationUtil.java
│   │   └── resources/
│   │       ├── application.yml
│   │       ├── application-dev.yml
│   │       ├── application-prod.yml
│   │       └── db/migration/                        # Flyway migration scripts
│   └── test/
│       └── java/com/gramindhan/
│           ├── service/                             # Unit tests
│           ├── controller/                          # Integration tests
│           └── integration/                         # Testcontainers tests
├── docker-compose.yml
├── Dockerfile
├── pom.xml
└── README.md
```

---

## 3. Core Modules

### 3.1 Session Management Module

**Responsibility:** Create, retrieve, and maintain user session state throughout the conversation.

```java
// Session lifecycle
POST   /api/v1/session/init      → Create new anonymous session → returns sessionId + detected language
GET    /api/v1/session/{id}      → Retrieve session state
PUT    /api/v1/session/{id}      → Update session attributes (language, profile flags)
DELETE /api/v1/session/{id}      → Invalidate session
```

**Session State Object:**
```json
{
  "sessionId": "uuid-v4",
  "createdAt": "ISO-8601",
  "expiresAt": "ISO-8601",
  "detectedLanguage": "bhojpuri",
  "languageSource": "gps|ip|browser|manual",
  "userProfile": {
    "isSeniorCitizen": false,
    "estimatedAge": null,
    "city": "Gorakhpur",
    "state": "Uttar Pradesh",
    "savingsAmount": null
  },
  "bookingState": {
    "currentStep": 0,
    "amount": null,
    "duration": null,
    "payoutPreference": null,
    "selectedBank": null
  },
  "conversationTurnCount": 0,
  "aaConsentGranted": false,
  "featureFlags": {
    "niraksharMode": false,
    "voiceMode": true
  }
}
```

**Session TTL:** 24 hours in Redis. Sessions older than 24 hours are archived to PostgreSQL (anonymised) and cleared from Redis.

---

### 3.2 Chat & AI Orchestration Module

**Responsibility:** Receive user messages, construct AI prompts with context, call the AI API, stream responses back, and update session state.

```java
POST /api/v1/chat/message          → Submit message, returns SSE stream of AI response
GET  /api/v1/chat/history/{id}     → Retrieve full conversation history for session
POST /api/v1/chat/intent-detect    → Standalone intent detection (used by booking trigger)
```

**Request Schema:**
```json
{
  "sessionId": "uuid",
  "message": "user input text",
  "messageType": "text|voice_transcript",
  "languageCode": "bhojpuri|hindi|bengali|marathi|english",
  "clientTimestamp": "ISO-8601"
}
```

**Response Schema (SSE stream):**
```
event: token
data: {"token": "Ramesh"}

event: token
data: {"token": " ji,"}

event: intent_detected
data: {"intent": "SAFETY_CONCERN", "confidence": 0.92}

event: card_trigger
data: {"cardType": "DICGC_TRUST_BADGE"}

event: done
data: {"fullResponse": "...", "audioUrl": "..."}
```

**System Prompt Construction (per session):**
The backend SHALL dynamically build the AI system prompt by injecting:
- Active language and dialect
- User profile attributes (senior citizen status, location, savings amount)
- Current booking step context
- Relevant analogy dictionary entries for the detected topic
- DICGC trust signal instruction
- Response length constraints (concise for 3G users)

---

### 3.3 FD Rate Module

**Responsibility:** Store, cache, and serve FD rates for all supported banks and tenors.

```java
GET  /api/v1/fd-rates                         → All rates (sorted by rate desc)
GET  /api/v1/fd-rates/city/{cityName}         → Rates for banks with branches in specified city
GET  /api/v1/fd-rates/bank/{bankId}           → All rates for a specific bank
GET  /api/v1/fd-rates/calculator              → Maturity calculation endpoint
PUT  /api/v1/admin/fd-rates/{rateId}          → Update a rate (admin only)
POST /api/v1/admin/fd-rates                   → Add new rate entry (admin only)
```

**Maturity Calculation Request:**
```json
{
  "principal": 50000,
  "ratePercent": 8.50,
  "tenorMonths": 12,
  "payoutType": "at_maturity|monthly|quarterly",
  "isSeniorCitizen": false,
  "applyTDS": true
}
```

**Maturity Calculation Response:**
```json
{
  "maturityAmount": 54250,
  "interestEarned": 4250,
  "tdsDeducted": 425,
  "netAmount": 53825,
  "equivalentRiceBags": 28,
  "seniorCitizenBonusApplied": false,
  "calculationBreakdown": [...]
}
```

---

### 3.4 Booking State Machine Module

**Responsibility:** Manage the 5-step FD booking flow as a server-side state machine.

```
States: IDLE → STEP_1_AMOUNT → STEP_2_DURATION → STEP_3_PAYOUT → STEP_4_KYC → STEP_5_CONFIRMATION → COMPLETED | ABANDONED
```

```java
POST /api/v1/booking/start                    → Initialise booking state machine for session
PUT  /api/v1/booking/{sessionId}/step/{step}  → Advance to next step with step data
GET  /api/v1/booking/{sessionId}/status       → Current booking state
POST /api/v1/booking/{sessionId}/confirm      → Finalise booking (handoff or direct API call)
POST /api/v1/booking/{sessionId}/abandon      → Mark as abandoned, log drop-off step
```

State transitions validate that required fields are present before advancing. Any step can return the user to a previous step without resetting downstream data.

---

### 3.5 Admin Module

**Responsibility:** Secure endpoints for content and configuration management.

```java
POST /api/v1/admin/auth/login                 → Admin login → returns JWT
PUT  /api/v1/admin/rbi-stance                 → Update RBI rate cycle flag
GET  /api/v1/admin/analytics/overview         → Session, booking, drop-off stats
PUT  /api/v1/admin/analogy/{term}/{lang}      → Update analogy dictionary entry
GET  /api/v1/admin/feature-flags              → List all feature flags
PUT  /api/v1/admin/feature-flags/{flag}       → Toggle feature flag
```

All `/api/v1/admin/**` endpoints SHALL require a valid JWT with `ROLE_ADMIN` claim.

---

## 4. AI Orchestration Layer

### 4.1 Prompt Engineering Architecture

The AI orchestration layer dynamically constructs prompts using a template system:

```
[SYSTEM PROMPT]
  └── Base persona: "GraminDhan AI financial guide"
  └── Language directive: "Respond ONLY in {language}, dialect: {dialect}"
  └── Tone directive: "Simple, warm, use analogies. Never use English jargon."
  └── Safety directive: "Always mention DICGC coverage when FD safety is discussed"
  └── Analogy library: [Injected relevant terms from MongoDB analogy collection]
  └── User context: "User is from {city}. Senior citizen: {flag}. Savings: ₹{amount}."
  └── Current step context: "User is on booking Step {N}. Collect: {field_name}."
  └── Response format: "Plain text only. No markdown. Max 3 sentences."

[CONVERSATION HISTORY]
  └── Last N turns (max 10 for context window efficiency)

[USER MESSAGE]
  └── Sanitised user input
```

### 4.2 Intent Classifier

Before sending to the main AI, messages SHALL pass through a lightweight intent classifier:

```java
public enum UserIntent {
    FD_INQUIRY, RATE_INQUIRY, BOOKING_INTENT, SAFETY_CONCERN,
    BANK_COMPARISON, TAX_QUERY, SENIOR_RATE, PREMATURE_EXIT,
    NOMINEE_QUERY, RBI_TIMING, GENERAL_CHAT, UNKNOWN
}
```

Intent classification SHALL use a combination of:
1. Keyword matching (fast, offline)
2. AI classification call (if keyword match confidence < 0.7)

Detected intent SHALL trigger the appropriate UI card on the frontend.

### 4.3 Streaming Response Handler

```java
@GetMapping(value = "/chat/message", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
public Flux<ServerSentEvent<String>> streamChatResponse(
    @RequestBody ChatRequestDTO request
) {
    return chatService.streamAIResponse(request)
        .map(token -> ServerSentEvent.<String>builder()
            .event("token")
            .data(token)
            .build());
}
```

The backend SHALL use Spring WebFlux for reactive SSE streaming to avoid blocking threads during long AI responses.

---

## 5. Language Detection Service

### 5.1 Detection Pipeline

```java
public DetectionResult detectLanguage(HttpServletRequest request, Double lat, Double lng) {
    // Priority 1: GPS
    if (lat != null && lng != null) {
        String city = reverseGeocode(lat, lng);
        String lang = regionLanguageMapper.getLanguage(city);
        if (lang != null) return new DetectionResult(lang, "gps", city);
    }

    // Priority 2: IP Geolocation
    String ip = extractClientIP(request);
    IpGeoResult geo = ipapiService.lookup(ip);
    if (geo != null) {
        String lang = regionLanguageMapper.getLanguage(geo.getCity(), geo.getState());
        if (lang != null) return new DetectionResult(lang, "ip", geo.getCity());
    }

    // Priority 3: Browser Accept-Language header
    String acceptLang = request.getHeader("Accept-Language");
    if (acceptLang != null) {
        String lang = parseBrowserLanguage(acceptLang);
        return new DetectionResult(lang, "browser", null);
    }

    // Default
    return new DetectionResult("hindi", "default", null);
}
```

### 5.2 Region-Language Mapping Table (Backend)

```java
// RegionLanguageMapper.java — maintained as a configurable map, updatable without redeployment
Map<String, String> CITY_LANGUAGE_MAP = Map.of(
    "gorakhpur", "bhojpuri",
    "varanasi", "bhojpuri",
    "balia", "bhojpuri",
    "patna", "bhojpuri",
    "kolkata", "bengali",
    "pune", "marathi",
    "mumbai", "marathi",
    "lucknow", "hindi"
    // ... extensible
);
```

---

## 6. Account Aggregator Integration

### 6.1 AA Sandbox Flow

```
User grants consent in app
         ↓
Backend calls AA sandbox: POST /consent (with user FIP details)
         ↓
AA returns consentHandle
         ↓
User approves on AA app (simulated in sandbox)
         ↓
Backend polls AA: GET /consent/{handle}/status
         ↓
Status = APPROVED → Backend calls: POST /data-session
         ↓
AA returns encrypted financial data (FIP: bank balance history)
         ↓
Backend decrypts using session keys
         ↓
AAService.analyseIdleMoney() → returns IdleMoneyInsight
         ↓
Insight dispatched to frontend via WebSocket push
```

### 6.2 Idle Money Analysis Logic

```java
public IdleMoneyInsight analyseIdleMoney(List<AccountTransaction> history) {
    // Find accounts where balance hasn't decreased significantly in 90+ days
    // Threshold: balance > ₹5,000 with < 5% variance over 90 days
    // Returns: { accountRef, estimatedIdleAmount, daysSinceActivity }
}
```

### 6.3 AA Environment Configuration

```yaml
aa:
  base-url: ${AA_SANDBOX_URL}          # Finvu or OneMoney sandbox
  client-id: ${AA_CLIENT_ID}
  client-secret: ${AA_CLIENT_SECRET}
  redirect-uri: ${APP_BASE_URL}/aa/callback
  consent-expiry-days: 180
  data-fetch-timeout-seconds: 30
```

---

## 7. Security Architecture

### 7.1 JWT Configuration

```yaml
jwt:
  secret: ${JWT_SECRET_KEY}           # Min 256-bit random secret
  expiry-ms: 28800000                 # 8 hours
  admin-expiry-ms: 28800000
  refresh-expiry-ms: 604800000        # 7 days
```

### 7.2 CORS Configuration

```java
@Bean
public CorsConfigurationSource corsConfigurationSource() {
    CorsConfiguration config = new CorsConfiguration();
    config.setAllowedOrigins(List.of(allowedOrigins));  // From env variable
    config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
    config.setAllowedHeaders(List.of("Authorization", "Content-Type", "X-Session-Id"));
    config.setAllowCredentials(true);
    config.setMaxAge(3600L);
    return source;
}
```

### 7.3 Rate Limiting

```java
// Per-session rate limiting using Redis token bucket
// Max 30 AI chat requests per session per minute
// Max 5 booking initiation attempts per session per hour
// Admin endpoints: max 100 requests per minute per IP
```

### 7.4 Input Sanitisation

All user inputs SHALL pass through:
1. HTML entity encoding (XSS prevention)
2. SQL parameterisation (injection prevention)
3. AI prompt injection mitigation: user input wrapped in `<user_message>` delimiters, never interpolated directly into system prompt

---

## 8. Caching Strategy

| Data | Cache Type | TTL | Invalidation |
|------|-----------|-----|-------------|
| Active sessions | Redis Hash | 24 hours | On session close or timeout |
| FD rates (all banks) | Redis String (JSON) | 6 hours | Admin rate update event |
| Branch locations per city | Redis Hash | 24 hours | Manual admin flush |
| Analogy dictionary | Redis Hash | 12 hours | Admin content update |
| AA consent tokens | Redis String | Per consent expiry | Consent revocation |
| Language detection results per IP | Redis String | 1 hour | TTL expiry |
| RBI stance flag | Redis String | Until manually changed | Admin update |

---

## 9. Error Handling

### 9.1 Global Exception Handler

```java
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(SessionNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleSessionNotFound(SessionNotFoundException ex) {
        return ResponseEntity.status(404)
            .body(new ErrorResponse("SESSION_NOT_FOUND", "Aapka session expire ho gaya. Please reload karein.", ex.getMessage()));
    }

    @ExceptionHandler(BhashiniAPIException.class)
    public ResponseEntity<ErrorResponse> handleBhashiniFailure(BhashiniAPIException ex) {
        return ResponseEntity.status(503)
            .body(new ErrorResponse("VOICE_UNAVAILABLE", "Abhi voice service available nahi hai. Text mein baat karein.", ex.getMessage()));
    }

    @ExceptionHandler(AIProviderException.class)
    public ResponseEntity<ErrorResponse> handleAIFailure(AIProviderException ex) {
        // Fall back to rule-based FAQ response
        String fallbackResponse = faqService.getBestMatch(ex.getLastUserMessage());
        return ResponseEntity.ok(new ChatResponseDTO(fallbackResponse, true, "rule_based_fallback"));
    }
}
```

### 9.2 Circuit Breaker Pattern

External API calls (Bhashini, Claude/Gemini, ipapi.co, AA sandbox) SHALL use Resilience4j circuit breakers:

```yaml
resilience4j:
  circuitbreaker:
    instances:
      bhashini-stt:
        failure-rate-threshold: 50
        wait-duration-in-open-state: 30s
        sliding-window-size: 10
      ai-provider:
        failure-rate-threshold: 40
        wait-duration-in-open-state: 60s
```

---

## 10. Configuration & Environment

### 10.1 Required Environment Variables

```env
# Database
POSTGRES_URL=jdbc:postgresql://localhost:5432/gramindhan
POSTGRES_USER=gramindhan_user
POSTGRES_PASSWORD=<secret>
MONGO_URI=mongodb://localhost:27017/gramindhan

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=<secret>

# AI Provider
CLAUDE_API_KEY=<secret>
GEMINI_API_KEY=<secret>
AI_PRIMARY_PROVIDER=claude          # claude | gemini

# Bhashini (Speech API)
BHASHINI_API_KEY=<secret>
BHASHINI_BASE_URL=https://dhruva-api.bhashini.gov.in

# IP Geolocation
IPAPI_KEY=<secret>
IPAPI_BASE_URL=https://ipapi.co

# Account Aggregator Sandbox
AA_SANDBOX_URL=<finvu-or-onemoney-sandbox-url>
AA_CLIENT_ID=<secret>
AA_CLIENT_SECRET=<secret>

# Security
JWT_SECRET_KEY=<min-256-bit-random-secret>
ALLOWED_ORIGINS=https://gramindhan.vercel.app,http://localhost:3000

# App
APP_BASE_URL=https://api.gramindhan.in
APP_PORT=8080
SPRING_PROFILES_ACTIVE=dev
```

---

## 11. Build & Deployment

### 11.1 Dockerfile

```dockerfile
FROM eclipse-temurin:17-jdk-alpine AS builder
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn clean package -DskipTests

FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY --from=builder /app/target/gramindhan-backend.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
```

### 11.2 Docker Compose (Development)

```yaml
version: '3.8'
services:
  app:
    build: .
    ports: ["8080:8080"]
    environment:
      SPRING_PROFILES_ACTIVE: dev
    depends_on: [postgres, mongodb, redis]

  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: gramindhan
      POSTGRES_USER: gramindhan_user
      POSTGRES_PASSWORD: devpassword
    volumes: [postgres_data:/var/lib/postgresql/data]

  mongodb:
    image: mongo:6
    volumes: [mongo_data:/data/db]

  redis:
    image: redis:7-alpine
    command: redis-server --requirepass devpassword

volumes:
  postgres_data:
  mongo_data:
```

### 11.3 Health Check Endpoint

```java
@GetMapping("/health")
public ResponseEntity<HealthStatus> health() {
    return ResponseEntity.ok(HealthStatus.builder()
        .status("UP")
        .database(postgresHealthCheck())
        .cache(redisHealthCheck())
        .aiProvider(aiProviderHealthCheck())
        .bhashiniAPI(bhashiniHealthCheck())
        .timestamp(Instant.now())
        .build());
}
```

---

*Document End — Backend Requirements v1.0*

# GraminDhan AI — Non-Functional Requirements

**Project:** GraminDhan AI — Vernacular FD Advisor
**Version:** 1.0.0
**Classification:** Hackathon Blueprint · Internal Technical Document
**Last Updated:** 2026

---

## Table of Contents

1. [Performance](#1-performance)
2. [Availability & Reliability](#2-availability--reliability)
3. [Scalability](#3-scalability)
4. [Security & Privacy](#4-security--privacy)
5. [Accessibility & Usability](#5-accessibility--usability)
6. [Connectivity & Offline Support](#6-connectivity--offline-support)
7. [Localisation & Internationalisation](#7-localisation--internationalisation)
8. [Maintainability](#8-maintainability)
9. [Compliance & Regulatory](#9-compliance--regulatory)
10. [Observability](#10-observability)

---

## 1. Performance

### NFR-PERF-01 — App Load Time
- The app SHALL load to interactive state in **≤ 3 seconds** on a 4G connection.
- The app SHALL load to interactive state in **≤ 6 seconds** on a 3G connection (typical rural connectivity).
- Total initial bundle size SHALL be **≤ 500KB** (compressed, gzipped).

### NFR-PERF-02 — AI Response Latency
- Text-based AI responses SHALL be delivered within **≤ 3 seconds** of user submission under normal load.
- Streaming responses SHALL begin token delivery within **≤ 1.5 seconds** of submission.
- Voice (STT → AI → TTS) round-trip SHALL complete within **≤ 5 seconds** on 4G.

### NFR-PERF-03 — Voice Processing Latency
- Bhashini STT transcription SHALL complete within **≤ 2 seconds** for utterances up to 15 seconds.
- TTS audio generation SHALL complete within **≤ 2 seconds** per response.

### NFR-PERF-04 — Calculator Responsiveness
- Earnings slider updates SHALL reflect recalculated values within **≤ 100ms** of slider movement (client-side computation, no API call required).

### NFR-PERF-05 — Image & Asset Delivery
- All images SHALL be served in WebP format with appropriate compression.
- Icon assets SHALL be SVG to eliminate resolution dependency.

---

## 2. Availability & Reliability

### NFR-AVAIL-01 — Uptime Target
- The backend API SHALL maintain **≥ 99.5% uptime** during the hackathon demo window.
- Downtime SHALL not exceed 2 hours in any 30-day period post-launch.

### NFR-AVAIL-02 — Graceful Degradation
- If the AI API (Claude/Gemini) is unavailable, the system SHALL fall back to a rule-based FAQ response mode covering the top 20 most common FD questions.
- If Bhashini API is unavailable, voice input/output SHALL be disabled and the user SHALL be notified with a text-mode fallback prompt.
- If the bank rate API is unavailable, the last cached rates SHALL be displayed with a "last updated" timestamp.

### NFR-AVAIL-03 — Session Resilience
- If the network drops mid-conversation, the system SHALL queue the user's message locally and retry submission when connectivity resumes.
- The UI SHALL indicate offline status via a banner: *"Internet nahi hai — thodi der mein dobara koshish karenge."*

---

## 3. Scalability

### NFR-SCALE-01 — Concurrent Users
- The backend SHALL support **≥ 500 concurrent users** during the hackathon demo without performance degradation.
- The system architecture SHALL be horizontally scalable (stateless API layer + load balancer ready).

### NFR-SCALE-02 — Database Scalability
- The database SHALL handle **≥ 100,000 session records** without query performance degradation.
- Read-heavy FD rate data SHALL be served from an in-memory cache (Redis) to avoid repeated DB queries.

### NFR-SCALE-03 — AI API Rate Limiting
- The backend SHALL implement a request queue for AI API calls to prevent exceeding provider rate limits.
- Queue depth SHALL be limited to 1,000 requests; overflow SHALL return a friendly wait message.

---

## 4. Security & Privacy

### NFR-SEC-01 — Transport Security
- All client-server communication SHALL use **HTTPS / TLS 1.3**.
- HTTP connections SHALL be automatically redirected to HTTPS.
- HSTS (HTTP Strict Transport Security) header SHALL be set with a minimum `max-age` of 31536000.

### NFR-SEC-02 — Data Minimisation
- The system SHALL not collect or store any Personally Identifiable Information (PII) beyond what is strictly required for the booking flow.
- PII fields (Aadhaar number, PAN, name, phone) SHALL never be stored in plain text.

### NFR-SEC-03 — Client-Side Encryption (ZK-Inspired Layer)
- Any PII submitted during the KYC step SHALL be encrypted client-side using AES-256 before transmission.
- The encryption key SHALL be derived from a session-specific secret and SHALL NOT be stored on the server.
- The bank partner SHALL receive only the encrypted payload; the GraminDhan backend SHALL not be able to decrypt it.

### NFR-SEC-04 — Authentication & Authorisation
- The admin panel SHALL require JWT-based authentication with role-based access control (RBAC).
- Admin tokens SHALL expire after 8 hours of inactivity.
- API endpoints SHALL validate session tokens on every request.

### NFR-SEC-05 — AA Consent Integrity
- AA consent tokens SHALL be stored with a TTL matching the user's selected consent duration.
- Consent revocation SHALL immediately invalidate all downstream data access.

### NFR-SEC-06 — Input Validation & Injection Prevention
- All user inputs SHALL be sanitised on both client and server sides.
- SQL injection, XSS, and prompt injection attacks SHALL be mitigated via parameterised queries, output encoding, and AI system prompt hardening.

### NFR-SEC-07 — Dependency Security
- All third-party dependencies SHALL be scanned for known CVEs using a tool such as `npm audit` or `OWASP Dependency Check` prior to deployment.
- No dependency with a CVSS score ≥ 7.0 (High) SHALL be used without documented mitigation.

---

## 5. Accessibility & Usability

### NFR-UX-01 — Mobile-First Design
- The UI SHALL be fully functional on screen widths from 320px (budget Android) to 1280px (desktop).
- Touch targets SHALL be a minimum of 48×48px to accommodate motor-impaired and elderly users.

### NFR-UX-02 — Font & Contrast
- Default body text SHALL be minimum 16px; Nirakshar mode SHALL use minimum 24px.
- All text-background colour combinations SHALL meet **WCAG 2.1 AA contrast ratio (4.5:1 minimum)**.

### NFR-UX-03 — Senior Citizen Accessibility
- When `senior_citizen: true`:
  - Font size SHALL increase to 20px minimum
  - Button sizes SHALL increase by 30%
  - Animation speeds SHALL reduce by 50%
  - Voice playback speed SHALL decrease by 20%

### NFR-UX-04 — Voice Accessibility
- All interactive elements SHALL have an `aria-label` in the active language.
- Screen readers SHALL be able to navigate the complete booking flow.

### NFR-UX-05 — Error Messaging
- All error messages SHALL be written in plain, non-technical language in the active dialect.
- Technical error codes SHALL never be exposed to end users.

---

## 6. Connectivity & Offline Support

### NFR-CONN-01 — Progressive Web App (PWA)
- The app SHALL be a fully compliant PWA with a registered service worker.
- The app manifest SHALL define app name, icons, theme colour, and display mode.

### NFR-CONN-02 — Offline Core Functions
The following features SHALL function without any internet connection:
- Display of locally cached FD rates (last-fetched)
- Earnings calculator (client-side calculation)
- Top 20 FAQ responses (served from local cache)
- Language UI rendering (all UI strings pre-bundled)

### NFR-CONN-03 — Asset Caching Strategy
- Static assets (JS, CSS, fonts, icons) SHALL be cached using a **Cache-First** strategy.
- Dynamic API data (FD rates, AI responses) SHALL use a **Network-First with stale fallback** strategy.
- Cache SHALL be invalidated on app version update.

### NFR-CONN-04 — Bandwidth Optimisation
- AI responses SHALL be streamed (chunked transfer) to avoid long white-screen waits on slow connections.
- Images SHALL use lazy loading with low-resolution placeholders.
- All API responses SHALL be gzip compressed.

---

## 7. Localisation & Internationalisation

### NFR-I18N-01 — UI String Externalisation
- All UI strings, labels, error messages, and AI prompt templates SHALL be stored in external language JSON files, not hardcoded.
- Adding a new language SHALL require only a new JSON file without code changes.

### NFR-I18N-02 — Date & Number Formatting
- All numbers SHALL use the Indian numbering system (lakhs, crores) in regional language modes.
- Dates SHALL be displayed in DD-MM-YYYY format throughout the application.
- Currency amounts SHALL always display the ₹ symbol.

### NFR-I18N-03 — Right-to-Left Support
- The current language set does not include RTL languages; however, the CSS layout SHALL use logical properties (`margin-inline-start`, `padding-block`) to support future RTL additions without refactoring.

---

## 8. Maintainability

### NFR-MAINT-01 — Code Quality
- Backend code SHALL maintain a minimum **80% unit test coverage** on service and controller layers.
- Frontend components SHALL have integration tests for all booking flow steps.
- Code SHALL follow agreed-upon style guides (Google Java Style for Spring Boot; Airbnb ESLint config for React).

### NFR-MAINT-02 — Environment Configuration
- All environment-specific values (API keys, DB URIs, feature flags) SHALL be stored in `.env` files and SHALL NOT be committed to version control.
- A `.env.example` file SHALL document all required variables.

### NFR-MAINT-03 — API Versioning
- All backend REST API endpoints SHALL be versioned (`/api/v1/...`).
- Breaking changes SHALL increment the major version; new endpoints SHALL increment the minor version.

### NFR-MAINT-04 — Documentation
- All API endpoints SHALL have Swagger/OpenAPI documentation auto-generated from annotations.
- README SHALL include: setup instructions, environment variable reference, and architecture diagram.

### NFR-MAINT-05 — Feature Flags
- Non-critical features (AA integration, voice input, Nirakshar mode) SHALL be togglable via feature flags.
- Feature flags SHALL allow instant rollback of a specific feature without redeployment.

---

## 9. Compliance & Regulatory

### NFR-COMP-01 — RBI Compliance
- The application SHALL not facilitate direct financial transactions in the hackathon version.
- AA integration SHALL use only the official RBI-approved sandbox and shall comply with the Account Aggregator framework guidelines.
- Consent management SHALL comply with the RBI Master Direction on Account Aggregator (2021).

### NFR-COMP-02 — Data Protection
- All user data handling SHALL comply with the **Digital Personal Data Protection Act, 2023 (DPDPA)**.
- Users SHALL be informed of what data is collected and why, in plain language in their dialect.
- Users SHALL have the right to request deletion of their session data.

### NFR-COMP-03 — Financial Advisory Disclaimer
- The application SHALL display a clear disclaimer that its recommendations are **informational only** and not regulated financial advice.
- The disclaimer SHALL appear at session start and on every bank comparison screen, in the active language.

### NFR-COMP-04 — DICGC Accuracy
- All references to DICGC ₹5 lakh insurance coverage SHALL be factually accurate and SHALL not imply coverage beyond the statutory limit.
- The system SHALL note that DICGC covers deposits per depositor per bank, not per account.

---

## 10. Observability

### NFR-OBS-01 — Logging
- All API requests and responses SHALL be logged with: timestamp, session ID, endpoint, response time, status code.
- PII SHALL be masked in logs (Aadhaar numbers, PAN, phone numbers SHALL be replaced with `***`).

### NFR-OBS-02 — Error Tracking
- All unhandled exceptions SHALL be captured and forwarded to an error tracking system (e.g., Sentry).
- Critical errors (booking failure, AA consent failure) SHALL trigger immediate alert notifications to the team.

### NFR-OBS-03 — Analytics
- The system SHALL track the following events anonymously for product improvement:
  - Language auto-detected vs manually changed
  - Sessions that reached Step 5 of booking flow vs dropped off
  - Features accessed per session (voice, slider, comparator, etc.)
  - Senior citizen mode activation rate

### NFR-OBS-04 — Health Check Endpoints
- The backend SHALL expose a `/health` endpoint returning system status, database connectivity, and external API reachability.
- The health endpoint SHALL be polled every 60 seconds by the deployment environment.

---

*Document End — Non-Functional Requirements v1.0*

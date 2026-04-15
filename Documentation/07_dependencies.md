# GraminDhan AI — Dependencies

**Project:** GraminDhan AI — Vernacular FD Advisor
**Version:** 1.0.0
**Classification:** Hackathon Blueprint · Internal Technical Document
**Last Updated:** 2026

---

## Table of Contents

1. [External Service Dependencies](#1-external-service-dependencies)
2. [Backend Dependencies (Java / Maven)](#2-backend-dependencies-java--maven)
3. [Frontend Dependencies (Node / npm)](#3-frontend-dependencies-node--npm)
4. [Infrastructure Dependencies](#4-infrastructure-dependencies)
5. [Development & Tooling Dependencies](#5-development--tooling-dependencies)
6. [Dependency Risk Matrix](#6-dependency-risk-matrix)
7. [Fallback & Resilience Strategy](#7-fallback--resilience-strategy)
8. [Licensing Summary](#8-licensing-summary)

---

## 1. External Service Dependencies

These are third-party external APIs and services the system depends on at runtime.

---

### 1.1 Bhashini API (Speech — STT/TTS)

| Attribute | Detail |
|-----------|--------|
| **Provider** | MeitY / Government of India |
| **Purpose** | Speech-to-Text and Text-to-Speech in Bhojpuri, Hindi, Bengali, Marathi |
| **Endpoint** | `https://dhruva-api.bhashini.gov.in` |
| **Auth** | API Key (ULCA-based) |
| **Registration** | Required at `bhashini.gov.in` — free for approved developers |
| **SLA** | No published SLA — government service |
| **Criticality** | HIGH — voice-first UX depends entirely on this |
| **Fallback** | Disable voice; fall back to text-only mode with user notification |
| **Hackathon Note** | Apply for API key early — approval may take 1–2 days |
| **Cost** | Free (government service) |

---

### 1.2 Claude API (Primary AI Provider)

| Attribute | Detail |
|-----------|--------|
| **Provider** | Anthropic |
| **Purpose** | Primary AI for multilingual chat, analogy generation, intent detection |
| **Model** | `claude-sonnet-4-20250514` |
| **Endpoint** | `https://api.anthropic.com/v1/messages` |
| **Auth** | API Key (Bearer token) |
| **Registration** | `console.anthropic.com` |
| **Rate Limits** | Tier-dependent; standard tier: 5 RPM / 25,000 TPM |
| **Criticality** | HIGH — core AI engine |
| **Fallback** | Gemini Flash API (see below) |
| **Cost** | Paid — estimate ₹5–15 per 1,000 messages at hackathon scale |

---

### 1.3 Gemini API (Secondary AI + Vision/OCR)

| Attribute | Detail |
|-----------|--------|
| **Provider** | Google DeepMind |
| **Purpose** | Fallback AI when Claude unavailable; Gemini Vision for KYC OCR |
| **Model** | `gemini-2.0-flash` (chat), `gemini-2.0-flash` (vision) |
| **Endpoint** | `https://generativelanguage.googleapis.com/v1beta` |
| **Auth** | API Key |
| **Registration** | `aistudio.google.com` |
| **Rate Limits** | Free tier: 15 RPM; generous for hackathon |
| **Criticality** | MEDIUM — fallback role + OCR |
| **Fallback** | Rule-based FAQ for chat; disable OCR for vision |
| **Cost** | Free tier sufficient for hackathon |

---

### 1.4 ipapi.co (IP Geolocation)

| Attribute | Detail |
|-----------|--------|
| **Provider** | ipapi.co |
| **Purpose** | Priority-2 language detection when GPS is unavailable |
| **Endpoint** | `https://ipapi.co/{ip}/json/` |
| **Auth** | API Key (free tier available) |
| **Rate Limits** | Free: 1,000 requests/day; paid: 100,000/day |
| **Criticality** | MEDIUM — fallback language detection |
| **Fallback** | Use browser `navigator.language` (Priority 3) |
| **Cost** | Free tier sufficient for hackathon |
| **Alternative** | `ip-api.com` — same data, free for non-commercial |

---

### 1.5 Account Aggregator Sandbox

| Attribute | Detail |
|-----------|--------|
| **Provider** | Finvu / OneMoney (RBI-licensed AA operators) |
| **Purpose** | Idle money detection from user's savings account |
| **Sandbox URL** | `https://sandbox.finvu.in` (Finvu) or `https://sandbox.onemoney.in` |
| **Auth** | Client ID + Client Secret (OAuth 2.0) |
| **Registration** | `finvu.in/contact` — free sandbox access |
| **Criticality** | MEDIUM — feature differentiator, but not core |
| **Fallback** | Simulate with mock data for demo if registration is delayed |
| **Hackathon Note** | Apply for sandbox access 48 hours before hack start |
| **Cost** | Free (sandbox) |

---

### 1.6 WhatsApp Share (Native)

| Attribute | Detail |
|-----------|--------|
| **Provider** | Meta / WhatsApp |
| **Purpose** | One-tap WhatsApp share of maturity calculation |
| **Method** | Native Web Share API + `wa.me` URL scheme |
| **Auth** | None required — uses device's installed WhatsApp |
| **Criticality** | LOW — enhances viral loop, not core flow |
| **Fallback** | Generic "Copy to clipboard" if Web Share API unavailable |
| **Cost** | Free |

---

## 2. Backend Dependencies (Java / Maven)

### 2.1 Core Spring Boot Stack

```xml
<!-- pom.xml — Key dependencies -->

<!-- Spring Boot Parent -->
<parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>3.2.3</version>
</parent>

<!-- Web + WebFlux (SSE streaming) -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-web</artifactId>
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-webflux</artifactId>
</dependency>

<!-- Security + JWT -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-security</artifactId>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-api</artifactId>
    <version>0.12.5</version>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-impl</artifactId>
    <version>0.12.5</version>
</dependency>

<!-- PostgreSQL + JPA -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-jpa</artifactId>
</dependency>
<dependency>
    <groupId>org.postgresql</groupId>
    <artifactId>postgresql</artifactId>
    <scope>runtime</scope>
</dependency>

<!-- MongoDB -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-mongodb</artifactId>
</dependency>

<!-- Redis -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-redis</artifactId>
</dependency>
<dependency>
    <groupId>io.lettuce</groupId>
    <artifactId>lettuce-core</artifactId>
</dependency>

<!-- Database Migration -->
<dependency>
    <groupId>org.flywaydb</groupId>
    <artifactId>flyway-core</artifactId>
</dependency>
<dependency>
    <groupId>org.flywaydb</groupId>
    <artifactId>flyway-database-postgresql</artifactId>
</dependency>

<!-- Validation -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-validation</artifactId>
</dependency>

<!-- HTTP Client (for external API calls) -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-webflux</artifactId>  <!-- WebClient -->
</dependency>

<!-- Resilience (Circuit Breaker) -->
<dependency>
    <groupId>io.github.resilience4j</groupId>
    <artifactId>resilience4j-spring-boot3</artifactId>
    <version>2.2.0</version>
</dependency>

<!-- Encryption -->
<dependency>
    <groupId>org.bouncycastle</groupId>
    <artifactId>bcprov-jdk18on</artifactId>
    <version>1.78</version>
</dependency>

<!-- API Documentation -->
<dependency>
    <groupId>org.springdoc</groupId>
    <artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>
    <version>2.4.0</version>
</dependency>

<!-- Utilities -->
<dependency>
    <groupId>org.projectlombok</groupId>
    <artifactId>lombok</artifactId>
    <optional>true</optional>
</dependency>
<dependency>
    <groupId>com.fasterxml.jackson.core</groupId>
    <artifactId>jackson-databind</artifactId>
</dependency>

<!-- Testing -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-test</artifactId>
    <scope>test</scope>
</dependency>
<dependency>
    <groupId>org.testcontainers</groupId>
    <artifactId>postgresql</artifactId>
    <scope>test</scope>
</dependency>
<dependency>
    <groupId>org.testcontainers</groupId>
    <artifactId>mongodb</artifactId>
    <scope>test</scope>
</dependency>
```

### 2.2 Backend Dependency Summary Table

| Dependency | Version | Purpose | License |
|-----------|---------|---------|---------|
| Spring Boot | 3.2.3 | Core framework | Apache 2.0 |
| Spring Security | 6.2.x | Auth + CORS | Apache 2.0 |
| JJWT | 0.12.5 | JWT generation/validation | Apache 2.0 |
| PostgreSQL JDBC | 42.7.x | DB driver | BSD-2 |
| Hibernate | 6.4.x | ORM | LGPL 2.1 |
| Spring Data MongoDB | 4.2.x | MongoDB ODM | Apache 2.0 |
| Spring Data Redis | 3.2.x | Redis integration | Apache 2.0 |
| Lettuce | 6.3.x | Redis client | Apache 2.0 |
| Flyway | 10.x | DB migration | Apache 2.0 |
| Resilience4j | 2.2.0 | Circuit breaker | Apache 2.0 |
| Bouncy Castle | 1.78 | Encryption | MIT |
| Lombok | 1.18.x | Boilerplate reduction | MIT |
| SpringDoc OpenAPI | 2.4.0 | Swagger UI | Apache 2.0 |
| Testcontainers | 1.19.x | Integration testing | MIT |
| Mockito | 5.x | Unit test mocking | MIT |

---

## 3. Frontend Dependencies (Node / npm)

### 3.1 package.json

```json
{
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-router-dom": "^6.22.0",
    "typescript": "^5.4.2",
    "zustand": "^4.5.2",
    "axios": "^1.6.7",
    "dexie": "^3.2.7",
    "react-i18next": "^14.1.0",
    "i18next": "^23.10.0",
    "framer-motion": "^11.0.8",
    "lucide-react": "^0.363.0",
    "tailwindcss": "^3.4.1"
  },
  "devDependencies": {
    "vite": "^5.2.2",
    "@vitejs/plugin-react": "^4.2.1",
    "vite-plugin-pwa": "^0.19.8",
    "workbox-window": "^7.1.0",
    "@types/react": "^18.2.66",
    "@types/react-dom": "^18.2.22",
    "vitest": "^1.4.0",
    "@testing-library/react": "^15.0.0",
    "@testing-library/jest-dom": "^6.4.2",
    "eslint": "^8.57.0",
    "@typescript-eslint/eslint-plugin": "^7.3.1",
    "prettier": "^3.2.5",
    "autoprefixer": "^10.4.18",
    "postcss": "^8.4.38"
  }
}
```

### 3.2 Frontend Dependency Summary Table

| Dependency | Version | Purpose | License |
|-----------|---------|---------|---------|
| React | 18.3.x | UI framework | MIT |
| React Router | 6.22.x | SPA navigation | MIT |
| TypeScript | 5.4.x | Type safety | Apache 2.0 |
| Zustand | 4.5.x | State management | MIT |
| Axios | 1.6.x | HTTP client | MIT |
| Dexie.js | 3.2.x | IndexedDB wrapper | Apache 2.0 |
| react-i18next | 14.x | Internationalisation | MIT |
| Framer Motion | 11.x | Animations | MIT |
| Lucide React | 0.363.x | Icon library | ISC |
| Tailwind CSS | 3.4.x | Utility CSS | MIT |
| Vite | 5.2.x | Build tool | MIT |
| vite-plugin-pwa | 0.19.x | PWA support | MIT |
| Workbox | 7.x | Service worker | Apache 2.0 |
| Vitest | 1.4.x | Testing framework | MIT |

---

## 4. Infrastructure Dependencies

### 4.1 Required Infrastructure Services

| Service | Version | Purpose | Deployment Option |
|---------|---------|---------|------------------|
| PostgreSQL | 15.x | Primary relational database | Docker / Railway / Supabase |
| MongoDB | 6.x | Document store | Docker / MongoDB Atlas (free tier) |
| Redis | 7.x | Cache + session store | Docker / Upstash (free tier) |
| Docker | 24.x | Containerisation | Local dev |
| Docker Compose | 2.x | Multi-container orchestration | Local dev |

### 4.2 Hosting Recommendations (Hackathon)

| Component | Recommended Platform | Free Tier Available |
|-----------|---------------------|---------------------|
| Frontend (React PWA) | Vercel | ✅ Yes |
| Backend (Spring Boot) | Railway / Render | ✅ Yes (limited) |
| PostgreSQL | Railway / Supabase | ✅ Yes (500MB) |
| MongoDB | MongoDB Atlas | ✅ Yes (512MB) |
| Redis | Upstash | ✅ Yes (10,000 req/day) |

### 4.3 Domain & SSL

- Domain: Available via Vercel subdomain (gramindhan.vercel.app) — free
- SSL: Auto-provisioned by Vercel/Railway via Let's Encrypt
- HTTPS enforcement: Configured at platform level

---

## 5. Development & Tooling Dependencies

### 5.1 Required Development Tools

| Tool | Version | Purpose |
|------|---------|---------|
| Java JDK | 17 LTS | Backend runtime |
| Node.js | 20 LTS | Frontend runtime |
| npm | 10.x | Frontend package manager |
| Maven | 3.9.x | Backend build tool |
| Docker Desktop | 4.x | Local containers |
| Git | 2.x | Version control |
| IntelliJ IDEA / VS Code | Latest | IDE |

### 5.2 Recommended VS Code Extensions

```
esbenp.prettier-vscode          — Code formatting
bradlc.vscode-tailwindcss       — Tailwind IntelliSense
ms-vscode.vscode-typescript     — TypeScript support
dbaeumer.vscode-eslint          — ESLint integration
ms-azuretools.vscode-docker     — Docker management
```

---

## 6. Dependency Risk Matrix

| Dependency | Risk Level | Risk Description | Mitigation |
|-----------|-----------|-----------------|-----------|
| Bhashini API | 🔴 HIGH | Government API — no SLA, can be unstable | Disable voice, text fallback. Apply for key early. |
| Claude API | 🟡 MEDIUM | Rate limits at hackathon scale; paid cost | Gemini fallback configured. Implement request queue. |
| AA Sandbox | 🟡 MEDIUM | Registration delay; sandbox uptime not guaranteed | Mock data fallback. Demo with simulated AA data. |
| ipapi.co | 🟢 LOW | Free tier limit (1,000/day) may be hit | Cache results per IP (1h TTL in Redis). ip-api.com as backup. |
| MongoDB Atlas | 🟢 LOW | 512MB free tier sufficient for hackathon | Local Docker fallback if Atlas fails. |
| Vercel Deployment | 🟢 LOW | Occasional deploy pipeline issues | Railway as backup deploy target. |
| Gemini API | 🟢 LOW | Free tier generous; Google reliability | Claude as primary; Gemini as fallback. |

---

## 7. Fallback & Resilience Strategy

### 7.1 AI Provider Fallback Chain

```
Primary: Claude API (claude-sonnet-4-20250514)
    ↓ (Circuit breaker trips at 40% failure rate)
Secondary: Gemini Flash API
    ↓ (Circuit breaker trips at 50% failure rate)
Tertiary: Rule-based FAQ engine (offline-capable)
    ↓ (Always available)
Last resort: Static response: "Thodi der baad dobara koshish karein."
```

### 7.2 Voice Fallback Chain

```
Bhashini STT → (fails) → Web Speech API (browser-native, Hindi only)
    ↓ (both fail)
Text-only mode with notification to user
```

### 7.3 FD Rate Fallback Chain

```
Live rates from PostgreSQL (served via Redis cache)
    ↓ (Redis miss / DB unavailable)
IndexedDB client cache (up to 6 hours stale)
    ↓ (client cache empty)
Hardcoded fallback rates in JS bundle (shown with "approximate" disclaimer)
```

### 7.4 AA Integration Fallback

```
Real AA Sandbox API
    ↓ (unavailable / registration pending)
Mock AA data (hardcoded demo data showing ₹20,000 idle)
    ↓ (demo mode)
Feature hidden if no mock or real data available
```

---

## 8. Licensing Summary

All selected dependencies use **permissive open-source licenses** (MIT, Apache 2.0, BSD, LGPL). No GPL-licensed dependencies are included, ensuring the codebase can be commercialised post-hackathon without license conflicts.

| License | Dependencies Count | Implications |
|---------|------------------|-------------|
| MIT | 12 | No restrictions on commercial use |
| Apache 2.0 | 14 | Patent grant included; attribution required |
| BSD-2 | 1 | Minimal restriction; attribution in binary |
| LGPL 2.1 | 1 (Hibernate) | Dynamic linking acceptable; no source disclosure required |
| ISC | 1 (Lucide) | Equivalent to MIT |

**No dependencies with GPL, AGPL, or SSPL licenses are used.**

---

## 9. Quick Setup Checklist (Hackathon Day 1 — Hours 0–4)

```
☐ Register Bhashini API key at bhashini.gov.in (do this FIRST — may take 24h approval)
☐ Create Anthropic account + API key at console.anthropic.com
☐ Create Google AI Studio account + Gemini API key at aistudio.google.com
☐ Sign up for ipapi.co (free tier)
☐ Register AA Sandbox access at finvu.in or onemoney.in
☐ Create MongoDB Atlas free cluster + get connection string
☐ Create Upstash Redis instance + get connection URL
☐ Clone repo + copy .env.example to .env + fill all variables
☐ Run: docker-compose up -d (starts PostgreSQL + MongoDB + Redis locally)
☐ Run: mvn spring-boot:run (verify Spring Boot starts clean)
☐ Run: npm install && npm run dev (verify React app loads)
☐ Confirm /health endpoint returns all components UP
```

---

*Document End — Dependencies v1.0*

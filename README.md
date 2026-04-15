<div align="center">

# 🌾 GraminDhan AI

### Vernacular FD Advisor for Bharat

**Voice-first · Multilingual · Rural-first**

*Empowering 500M+ rural Indians to grow their savings through Fixed Deposits — in their own language, at their own pace.*

[![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.2.3-6DB33F?style=flat&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-4169E1?style=flat&logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-6-47A248?style=flat&logo=mongodb&logoColor=white)](https://www.mongodb.com)
[![Redis](https://img.shields.io/badge/Redis-7-DC382D?style=flat&logo=redis&logoColor=white)](https://redis.io)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

</div>

---

## 📌 The Problem

India has **₹200+ lakh crore** in savings accounts earning near-zero interest.  
Most of this idle money belongs to rural and semi-urban households — people who:

- Speak regional dialects, not English
- Have never used a financial app
- Don't trust banks with their hard-earned savings
- Need guidance in simple, relatable terms — not corporate jargon

**GraminDhan AI** bridges this gap.

---

## 💡 What is GraminDhan AI?

GraminDhan AI is a **voice-first, multilingual, Progressive Web App** that guides users through the complete Fixed Deposit journey — from **discovery** to **comparison** to **booking** — entirely in their native dialect.

Imagine **Ramesh from Gorakhpur**, a 54-year-old farmer with ₹50,000 in a low-interest savings account. He opens GraminDhan, speaks in Bhojpuri, and the AI explains FDs using analogies he understands:

> *"FD matlab ek taala laga tijori — jaise aap beej bote ho aur fasal aati hai, waise hi aapka paisa badhta hai. ₹50,000 lagaavo, saal mein ₹4,250 ka faida — lagbhag 2 bori chawal ke barabar."*

No jargon. No confusion. Just trust and clarity.

---

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| 🗣️ **Voice-First Interface** | Speak in Bhojpuri, Hindi, Bengali, Marathi, or English — the AI listens and responds in the same dialect |
| 🌍 **Triple-Fallback Language Detection** | GPS → IP Geolocation → Browser → Default Hindi — automatically detects the right language |
| 🤖 **AI Analogy Engine** | Every banking term explained using agricultural and household analogies native to the user's region |
| 📊 **Padosi Bank Comparator** | Hyper-local — shows only banks with physical branches in the user's city |
| 📱 **5-Step Guided Booking** | Amount → Duration → Payout → KYC → Confirmation — completable entirely via voice |
| 🧮 **Interactive Maturity Calculator** | Real-time slider with earnings shown in ₹ and local equivalents (rice bags, fertiliser cost) |
| 👴 **Senior Citizen Auto-Detection** | Detects age ≥60 from conversation → activates larger UI, slower voice, and premium FD rates |
| 🔒 **DICGC Trust Signal** | Government insurance guarantee (₹5 lakh) prominently displayed at every decision point |
| 📈 **RBI Rate Timing Advisor** | "Sahi Waqt Hai?" — advises lock-in timing based on the current RBI rate cycle stance |
| 💰 **Account Aggregator Integration** | Detects idle money in savings accounts via RBI AA framework — nudges users in their dialect |
| 📤 **WhatsApp Viral Loop** | One-tap WhatsApp share with pre-populated message — drives organic adoption |
| 📖 **Nirakshar (Low-Literacy) Mode** | Icon-based, voice-only interface for users who can't read |
| 🔌 **Offline PWA Support** | Cached FD rates, calculator, and FAQ — works without internet |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (React PWA)                       │
│          Vite · TypeScript · Zustand · Tailwind CSS          │
│     Web Speech API (STT/TTS) · MyMemory (Translation)        │
└───────────────────────────┬─────────────────────────────────┘
                            │ REST + SSE
               ┌────────────▼────────────┐
               │    Spring Boot 3.2      │
               │    /api/v1/**           │
               │   JWT · WebFlux · CORS  │
               └──┬──┬──────┬──────┬─────┘
                  │  │      │      │
      ┌───────────┘  │      │      └──────────────┐
      │              │      │                     │
      ▼              ▼      ▼                     ▼
 Claude / Gemini  PostgreSQL  MongoDB           Redis
 AI Providers     (Relational)  (Conversations)   (Cache + Sessions)
```

### Polyglot Persistence

| Database | Purpose |
|----------|---------|
| **PostgreSQL 15** | Sessions, FD rates, banks, branches, bookings — ACID-compliant financial data |
| **MongoDB 6** | Conversation history, analogy dictionary, OCR results — flexible schema |
| **Redis 7** | Session cache, rate cache, AA tokens, rate limiting — sub-ms reads |
| **IndexedDB** | Client-side offline store — cached rates, FAQ, conversation history |

---

## 🗂️ Project Structure

```
HackathonV1/
├── Backend/
│   └── gramindhan-backend/
│       ├── src/main/java/com/gramindhan/
│       │   ├── config/          # Security, Redis, MongoDB, OpenAPI config
│       │   ├── controller/      # REST + SSE endpoints
│       │   ├── service/         # Business logic layer
│       │   ├── model/           # JPA entities + MongoDB documents
│       │   ├── repository/      # Data access layer
│       │   ├── dto/             # Request/Response DTOs
│       │   ├── security/        # JWT auth + filters
│       │   ├── exception/       # Global error handling
│       │   └── util/            # Maturity calculator, region mapper
│       └── src/main/resources/
│           ├── application.yml
│           └── db/migration/    # Flyway SQL migrations
│
├── Frontend/
│   └── gramindhan-frontend/
│       ├── src/
│       │   ├── components/      # UI components (chat, cards, voice, booking)
│       │   ├── pages/           # Route pages
│       │   ├── store/           # Zustand state (session, chat, booking)
│       │   ├── services/        # API client + translation + TTS
│       │   ├── hooks/           # Custom hooks (voice, offline, AA)
│       │   ├── i18n/            # Locale JSON files (5 languages)
│       │   ├── utils/           # Maturity calculator, formatters
│       │   └── types/           # TypeScript type definitions
│       └── public/              # PWA assets
│
└── Documentation/               # Full requirements & design docs
```

---

## 🚀 Getting Started

### Prerequisites

| Tool | Version |
|------|---------|
| Java JDK | 17+ |
| Node.js | 20 LTS |
| Maven | 3.9+ |
| PostgreSQL | 15+ |
| MongoDB | 6+ |
| Redis | 7+ |

### 1. Clone the Repository

```bash
git clone https://github.com/sumanbiswas9/graminDhan.git
cd graminDhan
```

### 2. Backend Setup

```bash
cd Backend/gramindhan-backend

# Copy environment template
cp .env.example .env
# Edit .env with your API keys and database credentials

# Run database migrations and start the server
mvn spring-boot:run
```

The backend will start on `http://localhost:8080`.

### 3. Frontend Setup

```bash
cd Frontend/gramindhan-frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will start on `http://localhost:5173`.

### 4. Environment Variables

Copy `.env.example` to `.env` and configure:

| Variable | Description | Required |
|----------|-------------|----------|
| `POSTGRES_URL` | PostgreSQL connection URL | ✅ |
| `POSTGRES_USER` | Database username | ✅ |
| `POSTGRES_PASSWORD` | Database password | ✅ |
| `MONGO_URI` | MongoDB connection string | ✅ |
| `CLAUDE_API_KEY` | Anthropic Claude API key | ✅ |
| `GEMINI_API_KEY` | Google Gemini API key | ✅ |
| `JWT_SECRET_KEY` | 256-bit secret for JWT tokens | ✅ |
| `IPAPI_KEY` | IP geolocation key (ipapi.co) | Optional |
| `AA_CLIENT_ID` | Account Aggregator sandbox ID | Optional |
| `AA_CLIENT_SECRET` | AA sandbox secret | Optional |

---

## 🌐 API Overview

All endpoints are prefixed with `/api/v1`. Full OpenAPI docs available at `/swagger-ui.html`.

### Core Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/session/init` | Create anonymous session with language auto-detection |
| `POST` | `/chat/message` | Send message → receive AI response via SSE stream |
| `GET` | `/fd-rates` | Fetch FD rates (filterable by city, tenor) |
| `POST` | `/fd-rates/calculate` | Calculate maturity amount |
| `POST` | `/booking/start` | Initiate 5-step booking flow |
| `PUT` | `/booking/{id}/step` | Advance booking to next step |
| `POST` | `/aa/consent/initiate` | Start Account Aggregator consent |
| `GET` | `/health` | System health check |

### SSE Stream Events

| Event | Payload | Purpose |
|-------|---------|---------|
| `token` | `{ "token": "..." }` | Progressive AI response tokens |
| `intent_detected` | `{ "intent": "...", "confidence": 0.92 }` | Classified user intent |
| `card_trigger` | `{ "cardType": "..." }` | Trigger contextual UI card |
| `done` | `{ "fullResponse": "...", "turnId": "..." }` | Stream complete |

---

## 🗣️ Supported Languages

| Language | Script | Region | Voice I/O |
|----------|--------|--------|-----------|
| **भोजपुरी** (Bhojpuri) | Devanagari | Gorakhpur, Varanasi, Bihar | ✅ |
| **हिंदी** (Hindi) | Devanagari | Uttar Pradesh, North India | ✅ |
| **বাংলা** (Bengali) | Bengali | West Bengal | ✅ |
| **मराठी** (Marathi) | Devanagari | Maharashtra | ✅ |
| **English** | Latin | Pan-India fallback | ✅ |

Language is auto-detected using a triple-fallback strategy:  
**GPS reverse geocoding → IP geolocation → Browser locale → Default: Hindi**

---

## 🛡️ Security & Privacy

- **Zero registration** — anonymous sessions, no mandatory account creation
- **Client-side PII encryption** — AES-256 for KYC data before transmission
- **Data minimisation** — no PII stored beyond session scope (OCR results: 1-hour TTL)
- **DPDPA compliant** — Digital Personal Data Protection Act, 2023
- **RBI AA framework** — consent-based, revocable, time-bound data access
- **Prompt injection hardened** — user inputs wrapped in delimiters, never interpolated
- **JWT + RBAC** — admin panel secured with role-based access control

---

## 📊 FD Data (Pre-seeded)

| Bank | Type | 12M Rate | Senior Rate | Min Deposit |
|------|------|----------|-------------|-------------|
| Suryoday SFB | Small Finance | 8.50% | 9.00% | ₹1,000 |
| Jana SFB | Small Finance | 8.25% | 8.75% | ₹1,000 |
| AU SFB | Small Finance | 8.00% | 8.50% | ₹1,000 |
| HDFC Bank | Scheduled Commercial | 7.10% | 7.60% | ₹5,000 |
| SBI | Scheduled Commercial | 6.80% | 7.30% | ₹1,000 |

*All rates are pre-seeded for demo. Admin panel allows real-time rate updates.*

---

## 🧰 Tech Stack

### Backend
| Component | Technology |
|-----------|-----------|
| Framework | Spring Boot 3.2 (Java 17) |
| API Style | REST + Server-Sent Events (SSE) |
| Auth | Spring Security + JWT (JJWT 0.12.5) |
| ORM | Spring Data JPA + Hibernate |
| Database | PostgreSQL 15 + MongoDB 6 |
| Cache | Redis 7 (Lettuce) |
| Migration | Flyway |
| Resilience | Resilience4j (circuit breakers) |
| AI | Claude (primary) + Gemini (fallback) |
| Docs | SpringDoc OpenAPI 2.4 (Swagger UI) |
| Build | Maven 3.9 |

### Frontend
| Component | Technology |
|-----------|-----------|
| Framework | React 18 + TypeScript 5.4 |
| Build | Vite 5 |
| Styling | Tailwind CSS 3 |
| State | Zustand 4.5 |
| Routing | React Router 6 |
| i18n | react-i18next 14 |
| Icons | Lucide React |
| Voice (STT) | Web Speech API |
| Voice (TTS) | Web Speech Synthesis API |
| Translation | MyMemory API (free, no key) |
| Offline DB | Dexie.js (IndexedDB) |
| SSE Client | @microsoft/fetch-event-source |

---

## 📂 Documentation

Comprehensive design documents are available in the [`/Documentation`](Documentation/) directory:

| Document | Contents |
|----------|----------|
| [01_functional_requirements.md](Documentation/01_functional_requirements.md) | 14 feature modules with detailed acceptance criteria |
| [02_non_functional_requirements.md](Documentation/02_non_functional_requirements.md) | Performance, security, accessibility, compliance targets |
| [03_backend_requirements.md](Documentation/03_backend_requirements.md) | Spring Boot architecture, AI orchestration, security design |
| [04_frontend_requirements.md](Documentation/04_frontend_requirements.md) | React component hierarchy, PWA config, state management |
| [05_api_requirements.md](Documentation/05_api_requirements.md) | Full REST + SSE endpoint reference with schemas |
| [06_database_requirements.md](Documentation/06_database_requirements.md) | PostgreSQL, MongoDB, Redis, IndexedDB schemas |
| [07_dependencies.md](Documentation/07_dependencies.md) | Dependency matrix, risk analysis, fallback strategies |
| [GraminDhan_AI_Project_Breakdown.md](Documentation/GraminDhan_AI_Project_Breakdown.md) | Complete module breakdown with edge cases and data flows |

---

## 🔄 Resilience & Fallback Strategy

```
AI Provider Chain:
  Claude API → Gemini Flash → Rule-based FAQ → Static response

Voice Chain:
  Web Speech API (browser-native) → Text-only mode

FD Rate Chain:
  PostgreSQL → Redis cache → IndexedDB cache → Hardcoded fallback rates

Language Detection:
  GPS → IP geolocation → Browser locale → Default: Hindi
```

---

## 🏆 Hackathon Highlights

- **16 integrated features** spanning AI, voice, payments, and accessibility
- **Zero cost voice** — Web Speech API + MyMemory translation (no API keys needed)
- **Production-grade architecture** — polyglot persistence, circuit breakers, graceful degradation
- **Rural-first design** — Nirakshar mode, agricultural analogies, DICGC trust signals
- **5 language** support with dialect-aware responses
- **Offline-capable PWA** — works on 3G networks and budget Android devices
- **End-to-end booking flow** — from discovery to WhatsApp share in under 60 seconds

---

## 👥 Team

**Lead Engineer:** Suman Biswas

---

## ⚖️ Disclaimer

GraminDhan AI provides **informational guidance only** and does not constitute regulated financial advice. FD rates shown are for demonstration purposes and may not reflect current market rates. All investment decisions should be made after consulting with a qualified financial advisor.

DICGC coverage is ₹5,00,000 per depositor per bank (not per account), as per the [Deposit Insurance and Credit Guarantee Corporation Act](https://www.dicgc.org.in/).

---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

<div align="center">
  <strong>🌾 "Har kisan ka paisa, apne aap badhega." 🌾</strong>
  <br/>
  <em>Every farmer's money will grow on its own.</em>
</div>
# graminDhanV1

# GraminDhan AI — Hackathon Demo Guide 🌾

## System Status
| Component | Status |
|-----------|--------|
| Frontend Dev Server | ✅ Running at http://localhost:5173 |
| Backend | ⚠️ Not required (demo mode active) |
| Demo Mode AI | ✅ Enabled (no backend needed) |

---

## What Was Built & Enhanced for Demo

### 1. Demo Mode AI Engine (`src/utils/demoResponses.ts`) ✅
Full keyword-matching AI that fires streaming word-by-word responses for:
- `FD kya hota hai?` → Detailed Hindi FD explanation + Calculator card
- `Kaunsa bank sahi hai?` → Bank comparison + DICGC badge
- `Kitna milega?` → FD Calculator with sliders
- `Buzurg/Senior citizen?` → Senior citizen 0.50% bonus card
- `Tax bachao / 80C?` → Tax Saver FD card
- `Kya paisa safe hai?` → DICGC trust badge
- `FD karna chahta hoon` → Full Booking Flow card
- `Quiz karo` → FD Quiz card (3 questions)
- Any unknown query → Friendly greeting with quick guide

### 2. Chat Store with Graceful Fallback (`src/store/chatStore.ts`) ✅
- Tries real backend SSE (3-second timeout)
- Falls back to demo streaming automatically
- Smooth word-by-word token streaming

### 3. Full Card Rendering in MessageBubble ✅
All 8+ card types now render based on demo AI intents:
- `MaturityCalculatorCard` — FD calculator with sliders
- `BankComparatorCard` — Bank rate comparison
- `BookingFlowCard` — 5-step FD booking
- `FDQuizCard` — 3-question advisory quiz
- `SeniorCitizenCard` — Senior extra rate
- `DICGCTrustBadge` — Government guarantee badge
- `TaxSaverFDCard` — 80C tax savings
- `RBITimingCard` — Rate cycle advisor

---

## 🎬 Recording Script (For Manual Demo)

Open Chrome → `http://localhost:5173`

### Module 1: App Launch (10s)
> GraminDhan AI homepage with green theme, Hindi greeting

### Module 2: Language Detection (10s)  
> Click "Baat Shuru Karein" → Chat opens with wheat emoji 🌾 welcome
> Quick chips visible: "FD kya hota hai?", "Kaunsa bank?", etc.

### Module 3: AI Chat — FD Explainer (25s)
> Type: `FD kya hota hai?`
> Response streams word-by-word in Hindi
> Shows: FD Calculator card + DICGC badge below
> Highlight: **"₹50,000 at 8.5% = ₹54,250 in 1 year"**

### Module 4: Bank Comparison (20s)
> Type: `Kaunsa bank sahi hai?`
> Shows Padosi Bank Comparator card
> Banks: Suryoday SFB 8.5% | Jana SFB 8.25% | SBI 6.8%
> Click on Suryoday row → expands with details + "Chunein" button

### Module 5: FD Calculator (20s)
> Type: `Kitna milega agar 50000 lagau?`
> Calculator card with Amount slider + Duration buttons
> Toggle "Buzurg (60+)" → rate jumps to 9.0%, maturity amount changes
> Shows: "🌾 ~2 bori chaawal ke barabar byaaj"

### Module 6: Senior Citizen (15s)
> Type: `Senior citizen ke liye kya benefit hai?`
> Shows golden SeniorCitizenCard: "+0.50% extra byaaj"
> Calculator card with senior toggle pre-enabled

### Module 7: FD Booking Flow (40s)
> Type: `FD karna chahta hoon`
> BookingFlowCard appears inline in chat
> Step 0: Click ₹50,000
> Step 1: Click "1 Saal (Sabse Zyada Faida)"
> Step 2: Click "Sab Ek Saath (At Maturity)"  
> Step 3: Click "Haan, Ready hai (Proceed to e-KYC)"
> **FINAL: "Badhai Ho! 🎉 ₹54,250 milega after 12 months"**
> WhatsApp Share button + Bell Reminder button

### Module 8: FD Quiz (20s)
> Type: `Kaunsi FD mujhe leni chahiye?`
> 3-question quiz appears
> Answer → get personalized recommendation

### Module 9: Trust & Safety (10s)
> Type: `Kya paisa safe hai?`
> Blue DICGC shield card: "₹5 lakh tak guaranteed — Sarkar ki guarantee"

### Module 10: Voice Feature (10s)
> Show mic 🎤 in ChatInput
> (Chrome only) Click mic → speak in Hindi
> Response plays back via browser TTS

---

## 🏗️ Full Architecture Summary

```
USER (Mobile Browser)
    |
    ↓
Frontend (React + Vite + Zustand)
    • sessionStore → language detection + IP geolocation
    • chatStore → SSE streaming → demo fallback
    • bookingStore → 5-step booking flow (local + API)
    • featureStore → voice mode, nirakshar mode
    |
    ↓ (via Axios + SSE)
Backend (Spring Boot 3 + Java 21)
    • SessionController → /api/v1/session/init
    • ChatController → /api/v1/chat/message (SSE streaming)
    • BookingController → /api/v1/booking/start
    • FDRateController → /api/v1/fd-rates
    • LanguageController → /api/v1/language/detect
    |
    ↓
Services
    • ChatService → Claude Sonnet / Gemini 2.0 Flash
    • LanguageDetectionService → GPS + IP + Browser lang
    • FDRateService → 7 banks, 8 tenors, senior rates
    • BookingService → 5-step flow + KYC + confirmation
    • AnalogyEngineService → Rice bags, LPG cylinders
    |
    ↓
Databases
    • PostgreSQL → Users, Sessions, Bookings, FD Rates
    • MongoDB → Chat history, Audit logs
    • Redis → Session cache, Rate limiting
```

---

## 🎯 Key Differentiators to Highlight

1. **🌾 Local Analogies** — Interest shown as "2 bori chaawal" not just ₹4,250
2. **🗣️ Vernacular-First** — Hindi, Bhojpuri, Bengali, Marathi support
3. **🎤 Voice Input** — Speak in Hindi, get Hindi response (Web Speech API)
4. **👴 Senior Detection** — Auto +0.50% rate for 60+ citizens
5. **⚡ Streaming AI** — Word-by-word response like ChatGPT
6. **📱 Offline-Ready** — PWA with service worker, FD rates cached
7. **🏦 DICGC Trust** — Always shows ₹5L government guarantee
8. **📊 FD Quiz** — Smart 3-question recommendation engine
9. **📲 WhatsApp Share** — FD summary image shared via WhatsApp
10. **🔒 Zero Data Leakage** — No PII in logs, DPDPA compliant

---

> **Frontend URL:** http://localhost:5173
> **Demo takes:** ~3-4 minutes for full walkthrough
> **Best browser:** Chrome (for voice STT + TTS)

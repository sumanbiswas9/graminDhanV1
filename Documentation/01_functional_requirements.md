# GraminDhan AI — Functional Requirements

**Project:** GraminDhan AI — Vernacular FD Advisor
**Version:** 1.0.0
**Classification:** Hackathon Blueprint · Internal Technical Document
**Last Updated:** 2026

---

## Table of Contents

1. [Overview](#1-overview)
2. [User Management](#2-user-management)
3. [Language & Localisation](#3-language--localisation)
4. [Conversational AI Engine](#4-conversational-ai-engine)
5. [Voice Interface](#5-voice-interface)
6. [FD Advisory Features](#6-fd-advisory-features)
7. [FD Booking Flow](#7-fd-booking-flow)
8. [Bank Comparator](#8-bank-comparator)
9. [Account Aggregator Integration](#9-account-aggregator-integration)
10. [Notifications & Reminders](#10-notifications--reminders)
11. [Sharing & Viral Loop](#11-sharing--viral-loop)
12. [Low-Literacy Mode](#12-low-literacy-mode)
13. [Tax & Regulatory Features](#13-tax--regulatory-features)
14. [Administrative Functions](#14-administrative-functions)

---

## 1. Overview

GraminDhan AI is a voice-first, multilingual fixed deposit advisory platform designed for rural and semi-urban India. The system must guide users through FD discovery, comparison, and booking in their native dialect — with zero prior digital-financial literacy assumed.

### 1.1 Core User Journey

```
User Opens App
     ↓
Language Auto-Detected (GPS / IP / Browser)
     ↓
Greeting in Native Dialect
     ↓
Voice or Text Input Accepted
     ↓
AI Advisory + Analogy Engine Response
     ↓
Bank Comparison Shown (Location-Aware)
     ↓
Booking Flow Initiated (5 Steps)
     ↓
FD Confirmed → WhatsApp Share + Nominee Reminder
```

---

## 2. User Management

### FR-UM-01 — Anonymous Session Initiation
- The system SHALL allow users to start a session without registration or login.
- A temporary session token SHALL be generated on app load.
- No mandatory account creation SHALL be enforced before exploration.

### FR-UM-02 — Soft Profile Creation
- The system SHALL collect user context progressively through conversation (age, location, savings amount, language preference).
- Collected data SHALL be stored as a lightweight session profile.
- Profile SHALL persist across the session using localStorage and optionally synced to backend on booking intent.

### FR-UM-03 — Senior Citizen Auto-Detection
- If the user states or implies age ≥ 60 in any supported language, the system SHALL:
  - Automatically flag the profile as `senior_citizen: true`
  - Switch to larger font size (minimum 18px body text)
  - Reduce voice playback speed by 20%
  - Display senior citizen FD rates (standard rate + 0.25% to 0.50% premium)
  - Show message: *"Aapko extra faida milega kyunki aap senior citizen hain"* (in the active dialect)

### FR-UM-04 — Session Continuity
- The system SHALL restore the last conversation state if the user reopens the app within 24 hours on the same device.
- Conversation history SHALL be stored client-side (IndexedDB) with a 7-day TTL.

---

## 3. Language & Localisation

### FR-LANG-01 — Auto Language Detection (Triple Fallback)
The system SHALL detect the user's preferred language automatically using the following priority chain:

| Priority | Method | Fallback Trigger |
|----------|--------|-----------------|
| 1 | GPS reverse geocoding → city → language map | GPS permission denied |
| 2 | IP geolocation (ipapi.co) → state → language map | IP lookup fails |
| 3 | Browser `navigator.language` API | Network unavailable |
| Default | Hindi | All methods fail |

### FR-LANG-02 — Supported Languages
The system SHALL support the following languages at launch:

| Language | Region | Script | Voice Support |
|----------|--------|--------|---------------|
| Bhojpuri | Gorakhpur, Varanasi, Balia (UP), Bihar | Devanagari / Roman | Yes |
| Hindi | Uttar Pradesh, North India | Devanagari | Yes |
| Bengali | West Bengal | Bengali | Yes |
| Marathi | Maharashtra | Devanagari | Yes |
| English | Pan-India fallback | Latin | Yes |

### FR-LANG-03 — Language Region Mapping
```
Gorakhpur / Varanasi / Balia (UP)  → Bhojpuri
Bihar (general)                    → Bhojpuri
Uttar Pradesh (other districts)   → Hindi
West Bengal                        → Bengali
Maharashtra                        → Marathi
Default / Unknown                  → Hindi (fallback) → English
```

### FR-LANG-04 — Manual Language Override
- A language selector SHALL be accessible via a settings icon at all times.
- Changing language mid-conversation SHALL re-render the last AI response in the newly selected language.
- Language preference set manually SHALL override auto-detection for the remainder of the session.

### FR-LANG-05 — Analogy Engine Localisation
- All banking jargon explanations SHALL be delivered using locally relevant analogies.
- Analogies SHALL be dialect-specific (agricultural metaphors for Bhojpuri/Hindi; household metaphors for Bengali/Marathi).
- The system SHALL maintain a localised analogy dictionary keyed by `[term][language][region]`.

---

## 4. Conversational AI Engine

### FR-AI-01 — Multi-Turn Contextual Conversation
- The AI engine SHALL maintain full conversation context for up to 50 turns per session.
- Context SHALL include: detected language, user profile attributes, last discussed FD product, current booking step.

### FR-AI-02 — Intent Detection
The system SHALL detect and respond to the following user intents:

| Intent | Example Utterance (Bhojpuri/Hindi) | System Action |
|--------|-------------------------------------|---------------|
| `FD_INQUIRY` | "FD ka matlab kya hota hai?" | Explain FD with analogy |
| `RATE_INQUIRY` | "Kitna byaaj milega?" | Show rate table |
| `BOOKING_INTENT` | "Main FD karna chahta hoon" | Trigger 5-step booking flow |
| `SAFETY_CONCERN` | "Kya mera paisa dub jayega?" | DICGC explanation |
| `BANK_COMPARISON` | "Kaunsa bank sahi hai?" | Launch Padosi Bank Comparator |
| `TAX_QUERY` | "Tax kitna katega?" | Tax Saver FD + TDS explanation |
| `SENIOR_RATE` | "Main 62 saal ka hoon, kya extra milega?" | Senior citizen rate card |
| `PREMATURE_EXIT` | "Zaroorat pade toh pehle nikaalna ho?" | Premature withdrawal explanation |
| `NOMINEE_QUERY` | "Nominee kya hota hai?" | Nominee importance explanation |
| `RBI_TIMING` | "Abhi FD karna sahi rahega?" | RBI rate cycle advisor |

### FR-AI-03 — Analogy Engine
- The AI SHALL explain every FD-specific term using pre-defined analogies before using formal terminology.
- Analogy dictionary SHALL cover at minimum:

| Term | Hindi/Bhojpuri Analogy |
|------|------------------------|
| 8.50% p.a. | ₹100 lagaavo, saal mein ₹8.50 alag milega — jaise khet mein beej se fasal |
| 12M Tenor | Ek harvest season — 12 mahine baad pura paisa wapas + faida |
| Fixed Deposit | Ek taala laga tijori — seedha badhta rahe |
| DICGC Insurance | Sarkar ki guarantee — ₹5 lakh tak seedha sarkar degi |
| Senior Rate | Buzurgon ke liye special — thoda aur zyada milega |
| Premature Withdrawal | Kacha fasal kaatna — thoda nuksaan |
| Nomination | Apne ghar wale ka naam — kuch ho jaye toh seedha unhe milega |

### FR-AI-04 — DICGC Trust Signal
- The system SHALL display the DICGC ₹5 lakh coverage information at every stage of the booking flow.
- The coverage message SHALL be rendered in the active dialect.

### FR-AI-05 — Earnings Display
- Whenever interest or maturity is discussed, the system SHALL display:
  - Maturity amount in ₹
  - Equivalent in locally meaningful units (e.g., "X bags of rice", "X months of khad-beej cost")
  - TDS deduction clearly labelled

---

## 5. Voice Interface

### FR-VOICE-01 — Speech-to-Text Input
- The system SHALL provide a microphone button in the chat interface.
- On tap, the system SHALL capture audio and send to Bhashini STT API.
- Supported input dialects: Bhojpuri, Hindi, Bengali, Marathi, English.
- Transcribed text SHALL appear in the chat input field before being submitted.
- The user SHALL be able to edit the transcribed text before sending.

### FR-VOICE-02 — Text-to-Speech Output
- All AI responses SHALL have a corresponding audio version generated via Bhashini TTS API.
- Audio SHALL auto-play on response delivery (with user opt-out setting).
- TTS voice SHALL match the active language and dialect.
- Playback speed SHALL reduce by 20% when `senior_citizen: true`.

### FR-VOICE-03 — Voice-First Flow
- The complete 5-step FD booking flow SHALL be completable using voice input alone.
- Each booking step SHALL have a voice prompt that reads the question aloud.

### FR-VOICE-04 — Low-Bandwidth Audio
- Audio files SHALL be compressed to ≤64kbps for 3G compatibility.
- The system SHALL fall back to text-only if audio loading exceeds 5 seconds.

---

## 6. FD Advisory Features

### FR-ADV-01 — Interactive Earnings Slider
- A visual calculator SHALL allow drag-adjustment of:
  - Principal amount: ₹1,000 to ₹10,00,000
  - Duration: 3M, 6M, 12M, 24M, 36M
- On slider change, the system SHALL recalculate and display:
  - Maturity amount
  - Total interest earned
  - TDS deduction (if applicable)
  - Equivalent in local goods (rice bags, fertiliser cost)
- Senior citizen toggle SHALL add 0.50% to the displayed rate automatically.

### FR-ADV-02 — RBI Rate Cycle Advisor ("Sahi Waqt Hai?")
- The system SHALL maintain a configurable RBI rate stance flag: `rising | falling | neutral`.
- Based on this flag, the system SHALL advise:
  - **Rising:** "Thoda ruko — agli meeting mein rate aur badh sakti hai. Short tenor better hai."
  - **Falling:** "Abhi lock karna samajhdari hai — baad mein rate kam ho sakti hai. Long tenor lo."
  - **Neutral:** "Rate stable hai — abhi ya thodi der baad, dono theek hai."

### FR-ADV-03 — "Kya FD Sahi Hai?" Quiz
- A 3-question quiz SHALL help users identify the right FD type based on:
  - Liquidity need (can you lock for 12+ months?)
  - Tax bracket (do you pay income tax?)
  - Age (are you 60 or above?)
- Quiz output SHALL recommend: Standard FD / Senior FD / Tax Saver FD / Liquid Alternative.

---

## 7. FD Booking Flow

### FR-BOOK-01 — 5-Step Guided Booking

**Step 1 — Amount Selection**
- System SHALL prompt: "Aap kitna paisa lagana chahte ho?"
- Quick-select chips SHALL offer: ₹10,000 / ₹25,000 / ₹50,000 / ₹1,00,000
- Custom amount input SHALL also be supported.
- On selection, system SHALL show maturity calculation inline.

**Step 2 — Duration Selection**
- Options SHALL include: 3M / 6M / 12M / 24M / 36M
- Each option SHALL display an agricultural time analogy label.
- System SHALL highlight the option with the highest rate.

**Step 3 — Interest Payout Preference**
- Options: Monthly / Quarterly / At Maturity
- System SHALL explain each in plain language:
  - Monthly: "Har mahine thoda-thoda"
  - At Maturity: "Ek saath sab kuch"

**Step 4 — KYC Confirmation**
- System SHALL display a checklist of required documents:
  - Aadhaar Card
  - PAN Card
  - Passport-size photo
- System SHALL explain why each document is needed, in dialect.
- OCR option: user can photograph Aadhaar/PAN — VLM extracts name, DOB, number for pre-fill.

**Step 5 — Booking Confirmation**
- System SHALL display booking summary card with all parameters.
- DICGC badge SHALL appear on confirmation screen.
- WhatsApp share button SHALL appear.
- Nominee reminder prompt SHALL appear.
- Maturity date reminder option SHALL be offered.

### FR-BOOK-02 — Booking Handoff (Hackathon Mode)
- In the absence of live bank APIs, Step 5 SHALL generate a "Visit Branch / Open Bank App" CTA with:
  - Bank name, branch address (from GPS-detected city)
  - Nearest branch map link
  - Summary PDF downloadable for branch visit

---

## 8. Bank Comparator

### FR-COMP-01 — Padosi Bank Comparator
- The system SHALL display only banks with verified physical branches in the user's detected city.
- Displayed fields per bank:
  - Bank name
  - 12M FD rate (%)
  - Minimum deposit amount
  - Branch availability in user's city (Yes / No + count)
  - Best-for tag (e.g., "Highest rate", "Maximum trust")

### FR-COMP-02 — Rate Data
- FD rates SHALL be stored in the backend database and refreshable by admin.
- Rate last-updated timestamp SHALL be displayed to users.
- For hackathon demo, rates SHALL be pre-seeded with current market data.

### FR-COMP-03 — Local Language Comparison Summary
- After showing the table, AI SHALL generate a 2-sentence comparison summary in the active dialect.
- Example: *"Suryoday sabse zyada deta hai lekin SBI government jaisi safety ke saath aata hai."*

---

## 9. Account Aggregator Integration

### FR-AA-01 — Idle Money Detection
- With explicit user consent, the system SHALL use the RBI AA framework to:
  - Fetch savings account balance history (last 3 months)
  - Detect accounts with balance stagnant above ₹5,000 for 90+ days
  - Trigger a voice nudge: "Ramesh ji, aapke ₹X so rahe hain. Yahan lagao toh faida hoga."

### FR-AA-02 — Consent Flow
- The AA consent flow SHALL be presented in the user's active language.
- Consent SHALL be explicit, revocable, and time-bound (default: 6 months).
- The system SHALL use the AA sandbox environment for hackathon demonstration.

### FR-AA-03 — Data Handling
- No raw bank account data SHALL be stored beyond the active session.
- Only derived insights (e.g., "idle balance detected: ₹20,000") SHALL be persisted.

---

## 10. Notifications & Reminders

### FR-NOTIF-01 — FD Maturity Reminder
- At booking completion, the system SHALL offer to set a maturity date reminder.
- Reminder SHALL be delivered via: Browser push notification / WhatsApp message.
- Reminder content: "Ramesh ji, aapki FD kal mature ho rahi hai. Apna ₹54,250 lene ke liye bank jaayein."

### FR-NOTIF-02 — Nominee Reminder
- At Step 5 of the booking flow, the system SHALL display a nominee reminder card.
- The reminder SHALL explain the importance in dialect and provide a "Nominee kaise add karein" guide.

### FR-NOTIF-03 — Idle Money Nudge (AA-triggered)
- When idle money is detected via AA, a push notification SHALL be sent (with user permission).
- Notification text SHALL be in the user's detected language.

---

## 11. Sharing & Viral Loop

### FR-SHARE-01 — WhatsApp Share
- A one-tap WhatsApp share button SHALL appear after maturity calculation and after FD confirmation.
- Share message template (Bhojpuri/Hindi):
  > *"Maine [Bank] mein ₹[Amount] lagaye — [Duration] mein ₹[Maturity] milenge! Tumhara paisa bhi kaam karo. 🌾 [App Link]"*
- The message SHALL be pre-populated in WhatsApp native share sheet.
- Share SHALL include a deep link back to the app with the same calculation pre-loaded.

### FR-SHARE-02 — Maturity Summary Card
- A visually formatted summary card (PNG) SHALL be generated for sharing.
- Card SHALL contain: bank name, amount, duration, maturity value, and GraminDhan branding.

---

## 12. Low-Literacy Mode (Nirakshar Mode)

### FR-NIRAKSHAR-01 — Icon-Based Interface
- A single-tap toggle SHALL switch the UI to Nirakshar (low-literacy) mode.
- In this mode:
  - All text labels SHALL be replaced with large iconographic representations.
  - Wheat bag icon = Savings / Principal
  - Calendar icon = Tenure / Duration
  - Piggy bank icon = Maturity / Returns
  - Shield icon = Safety / DICGC
- Icons SHALL speak their label aloud on hover/tap.

### FR-NIRAKSHAR-02 — Voice-In Voice-Out
- In Nirakshar mode, ALL interaction SHALL be voice-driven.
- Text input SHALL be hidden.
- Only essential numbers SHALL appear on screen in minimum 24px font.

### FR-NIRAKSHAR-03 — Auto-Activation
- If the user's message contains 3 or more spelling errors or unrecognised characters, the system SHALL gently offer: *"Kya aap icon wale mode mein jaana chahte hain? Main aapki madad kar sakta hoon."*

---

## 13. Tax & Regulatory Features

### FR-TAX-01 — Tax Saver FD Detector
- If the user mentions any of the following, the system SHALL activate the Tax Saver FD flow:
  - "tax bachana", "80C", "income tax", "kitna tax lagega", "tax save"
- Tax Saver FD flow SHALL explain:
  - Section 80C deduction up to ₹1.5 lakh
  - 5-year lock-in period in simple terms
  - Comparison with PPF and NSC in plain language

### FR-TAX-02 — TDS Disclosure
- For FD amounts above ₹40,000 per year interest (₹50,000 for senior citizens), the system SHALL display a TDS deduction estimate.
- TDS SHALL be shown separately in the earnings calculator.
- System SHALL note: *"Agar PAN denge toh 10% TDS, nahi denge toh 20%."*

---

## 14. Administrative Functions

### FR-ADMIN-01 — Rate Management Dashboard
- Admin panel SHALL allow authorised users to update FD rates per bank per tenor.
- Rate changes SHALL take effect immediately on the frontend.

### FR-ADMIN-02 — RBI Rate Stance Update
- Admin SHALL be able to update the RBI rate cycle flag (`rising | falling | neutral`) manually.
- This flag SHALL be consumed by the Rate Timing Advisor (FR-ADV-02).

### FR-ADMIN-03 — Language Content Management
- Admin SHALL be able to update analogy dictionary entries per language without a code deployment.
- Changes SHALL be fetched by the frontend on next session init.

---

*Document End — Functional Requirements v1.0*

# DoseBridge — Neuro-Symbolic Medication Safety & 24-Hour Schedule Copilot

> **Built for SLAY HACKS 2026** · *Build Bold. Think Beyond. Create with AI.*  
> **Live Demo (Zero Login)**: [https://dosebridge.vercel.app](https://dosebridge.vercel.app) · **YouTube Demo (1080p)**: [https://youtu.be/nsywHcUkSLA](https://youtu.be/nsywHcUkSLA) · **Pitch Deck PDF**: [DoseBridge_SLAY_HACKS_2026_Pitch_Deck.pdf](submission_assets/DoseBridge_SLAY_HACKS_2026_Pitch_Deck.pdf)

![DoseBridge Cover](submission_assets/00_cover_thumbnail.png)

**DoseBridge** is a neuro-symbolic medication safety and daily scheduling assistant for patients, older adults, and family caregivers. Instead of trusting a standalone LLM to guess clinical drug interactions (which risks dangerous hallucinations), DoseBridge pairs **Gemini 3.5 Flash Lite Multimodal Vision & Extraction** with **live deterministic verification against NIH RxNorm (`rxnav.nlm.nih.gov`) and OpenFDA Official Drug Labels (`api.fda.gov`)** plus a **constraint-solving 24-hour circadian dosing scheduler**.

---

## The Problem

Over **1.3 million emergency department visits** occur every year in the US from preventable adverse drug events—most commonly during hospital-to-home transitions when older adults and family caregivers juggle new prescriptions alongside over-the-counter (OTC) pain relievers, cold syrups, and mineral supplements:

- Taking **OTC Ibuprofen** alongside prescribed **Warfarin** (3–6× major GI bleeding risk)
- Taking **Calcium or Iron** alongside morning **Levothyroxine** (blocks up to 40% of thyroid hormone absorption)
- Unknowingly stacking **duplicate active ingredients** (e.g., **Acetaminophen** inside both *Tylenol* and *Excedrin Extra Strength*)
- Mixing **SSRI antidepressants** with **OTC Dextromethorphan ("DM") cough syrups** (Serotonin Syndrome risk)

---

## 4-Stage Neuro-Symbolic Architecture

```text
[Pill Bottle Photo / Discharge Text / Manual Regimen]
                         │
                         ▼
  Stage 1: AI Multimodal Extraction (Gemini 3.5 Flash Lite)
           • Structured JSON + per-field legibility confidence scores
           • Zero-friction deterministic parser fallback when offline/no key
                         │
                         ▼
  Stage 2: Live NIH RxNorm Grounding (rxnav.nlm.nih.gov)
           • Resolves official RxCUI identifiers & normalizes active ingredients
           • Detects hidden multi-ingredient OTC duplicates (e.g. Excedrin + Tylenol)
                         │
                         ▼
  Stage 3: Live OpenFDA Label Verification (api.fda.gov/drug/label.json)
           • Fetches official Boxed Warnings, Drug Interactions & DailyMed URLs
           • Runs deterministic clinical rules + verbatim OpenFDA cross-mention scanner
           • Attaches inline provenance badges (OpenFDA Label vs. AI Extraction)
                         │
                         ▼
  Stage 4: Deterministic 24-Hour Circadian Constraint Solver
           • Maps doses across Wake, Breakfast, Lunch, Dinner, and Bedtime
           • Automatically shifts flexible doses to enforce ≥ 4h separation gaps
           • Renders interactive 2D lane-packed SVG Dosing Arc + Printable Fridge Sheet
```

---

## Product Tour

| Interactive 24-Hour Circadian Dosing Arc | Responsible AI & Clinical Guardrail Drawer |
| :---: | :---: |
| ![24-Hour Circadian Timeline](submission_assets/02_circadian_24h_timeline.png) | ![Responsible AI Guardrail Drawer](submission_assets/04_responsible_ai_guardrail.png) |

### Highlights
- **Zero-Friction Instant Demo**: Opens straight into 3 realistic, live-verified clinical scenarios with **zero login** and live NIH RxNorm + OpenFDA + Gemini 3.5 Flash Lite verification.
- **Multimodal Pill Bottle & Discharge Scanner**: Upload or snap a photo of pill bottles or paste discharge text for structured JSON extraction with per-field confidence meters.
- **Arbitrary FDA Drug Verification**: Add *any* FDA-approved drug pair (e.g., `Clopidogrel` + `Omeprazole`) to trigger live OpenFDA `drug_interactions` label scanning.
- **Interactive 24-Hour Circadian Dosing Arc**: Custom 2D lane-packed SVG timeline with visual **Separation Bridges** (`✓ 6h gap · ≥ 4h safe`). Customize Wake, Breakfast, Lunch, Dinner, or Bedtime and watch the constraint solver re-solve instantaneously.
- **Full 3-Language Caregiver Support (`English`, `繁體中文`, `Español`)**: Large-print prescription bottle cards, locale-accurate time selectors, tear-off pharmacist consultation slip, and a **1-page print-ready fridge sheet**.
- **Built-in Responsible AI & Clinical Guardrail Tester**: Deterministically blocks unsafe requests (stopping prescriptions, changing doses, emergency triage) *before* any LLM call executes.

---

## Repository Structure

```text
.
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── analyze/route.ts          # 4-stage neuro-symbolic verification endpoint
│   │   │   ├── extract-image/route.ts    # Gemini 3.5 Flash Lite multimodal vision endpoint
│   │   │   └── guardrail-check/route.ts  # Deterministic pre-LLM clinical safety gate
│   │   ├── globals.css                   # Swiss Apothecary × Rx Dossier design tokens & print CSS
│   │   ├── layout.tsx                    # Newsreader + Plus Jakarta Sans + Noto Sans TC
│   │   └── page.tsx                      # Asymmetric 2-column Clinical Dossier workbench
│   ├── components/                       # Modular UI components (Circadian SVG, Bottle Cards, Audit Drawer)
│   ├── lib/                              # Core engine (rxnav-openfda, scheduler, guardrails, gemini, i18n)
│   └── __tests__/engine.test.ts          # Vitest unit test suite
├── submission_assets/                    # 1080p cover, 4 HD screenshots & Pitch Deck PDF
├── docs/                                 # Hackathon submission copy & workspace brief
├── LICENSE                               # MIT License
└── README.md
```

---

## Responsible AI & Limitations Disclosure

1. **Deterministic Clinical Gate Before Generative AI**: Interaction warnings and separation windows are grounded in NIH RxNorm, verbatim OpenFDA drug label excerpts, and deterministic clinical rules—never ungrounded LLM guessing.
2. **Hard Clinical Refusal Guardrails**: Requests to stop/alter prescribed doses, diagnose conditions, or triage emergency symptoms (`chest pain`, `black stools`, `overdose`) are deterministically intercepted before any LLM call and escalated to a licensed pharmacist, prescriber, or emergency services (911/119).
3. **Zero-Storage Privacy**: Medication lists and uploaded pill-bottle photos are processed strictly in-memory and never persisted to a database. Optional BYOK Gemini API keys remain exclusively in browser `sessionStorage`.
4. **Known Limitations**: DoseBridge is an educational medication-safety and scheduling assistant, not a medical device. Individual factors such as renal function (eGFR), hepatic impairment, pregnancy, allergies, and lab values (e.g., INR) require licensed clinician review.

---

## Quick Start (Local Development)

```bash
# 1. Clone the repository
git clone https://github.com/eiekfw/dosebridge.git
cd dosebridge

# 2. Install dependencies
npm install

# 3. Optional: Add a free Google Gemini API key for live photo scanning
cp .env.example .env.local
# Edit .env.local -> GEMINI_API_KEY=your_key_here

# 4. Run unit tests (Constraint Solver, Duplicate Detector, Clinical Guardrails)
npm test

# 5. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Tech Stack

- **Framework**: Next.js 15 (App Router) + React 19 + TypeScript + Tailwind CSS v4
- **AI / Multimodal**: Google Gemini 3.5 Flash Lite (`@google/genai`) with structured JSON schema output
- **Live Clinical Data APIs**: NIH NLM RxNorm REST API (`rxnav.nlm.nih.gov`) & FDA OpenFDA Drug Labeling API (`api.fda.gov`)
- **Validation & Testing**: Zod + Vitest
- **Design & Accessibility**: Swiss Apothecary × Rx Dossier visual system (`Newsreader` + `Plus Jakarta Sans` + `Noto Sans TC`), WCAG AA/AAA contrast, keyboard focus rings, reduced-motion support, and `@media print` care plan.

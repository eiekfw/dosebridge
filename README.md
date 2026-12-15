# DoseBridge — Neuro-Symbolic Medication Safety & 24-Hour Schedule Copilot

> **Built for SLAY HACKS 2026** · *Build Bold. Think Beyond. Create with AI.*
> **Live Demo (Zero Login)**: [https://dosebridge.vercel.app](https://dosebridge.vercel.app) · **GitHub**: [https://github.com/eiekfw/dosebridge](https://github.com/eiekfw/dosebridge)

**DoseBridge** is a neuro-symbolic medication safety and daily scheduling assistant for patients, older adults, and family caregivers. Instead of trusting a standalone LLM to guess clinical drug interactions (which risks dangerous hallucinations), DoseBridge pairs **Gemini 2.5 Flash Multimodal Vision & Extraction** with **live deterministic verification against NIH RxNorm (`rxnav.nlm.nih.gov`) and OpenFDA Official Drug Labels (`api.fda.gov`)** and a **constraint-solving 24-hour circadian dosing scheduler**.

---

## The Problem

Over **1.3 million emergency department visits** occur every year in the US from preventable adverse drug events—most commonly during hospital-to-home transitions when older adults and family caregivers juggle new prescriptions alongside over-the-counter (OTC) pain relievers, cold syrups, and mineral supplements:

- Taking **OTC Ibuprofen** alongside prescribed **Warfarin** (3–6× major GI bleeding risk)
- Taking **Calcium or Iron** alongside morning **Levothyroxine** (blocks up to 40% of thyroid hormone absorption)
- Unknowingly stacking **duplicate active ingredients** (e.g., **Acetaminophen** inside both *Tylenol* and *Excedrin Extra Strength*)
- Mixing **SSRI antidepressants** with **OTC Dextromethorphan ("DM") cough syrups** (Serotonin Syndrome risk)

---

## How DoseBridge Works (4-Stage Neuro-Symbolic Architecture)

```text
[Pill Bottle Photo / Discharge Text / Manual Regimen]
                         │
                         ▼
  Stage 1: AI Multimodal Extraction (Gemini 2.5 Flash)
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
           • Renders interactive SVG Circadian Dosing Arc + 1-Page Printable Fridge Sheet
```

---

## Key Features

- **Zero-Friction Instant Demo**: Opens straight into 3 realistic, live-verified clinical scenarios with **zero login** and **zero required API keys** (NIH RxNorm + OpenFDA run live automatically).
- **Multimodal Pill Bottle & Discharge Scanner**: Upload or snap a photo of pill bottles or discharge instructions using **Gemini 2.5 Flash Vision** (via server `GEMINI_API_KEY` or browser-only BYOK session key).
- **Arbitrary Drug Verification**: Add *any* FDA-approved medication (e.g., `Clopidogrel` + `Omeprazole`) and DoseBridge queries live OpenFDA drug labels in real time.
- **Interactive 24-Hour Circadian Dosing Arc**: Custom SVG timeline with visual **Separation Bridges** (`✓ 6.0h gap · ≥ 4h safe`). Adjust Wake, Breakfast, Lunch, Dinner, or Bedtime and watch the constraint solver re-compute the entire day instantaneously.
- **Multilingual Large-Print Caregiver Cards (`English`, `繁體中文`, `Español`)**: Plain-language "What it's for / How to take / Watch out for" cards + tailored **"Questions for Your Doctor or Pharmacist"** checklist.
- **1-Page Print-Ready Fridge Sheet**: Built-in `@media print` stylesheet turns the verified schedule, alerts, and pharmacist questions into a crisp refrigerator printout.
- **Responsible AI & Provenance Audit Drawer**: Live session provenance ledger + an interactive **Clinical Guardrail Tester** demonstrating deterministic refusal of unsafe requests (stopping prescriptions, changing doses, emergency triage).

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
- **AI / Multimodal**: Google Gemini 2.5 Flash (`@google/genai`) with structured JSON schema output
- **Live Clinical Data APIs**: NIH NLM RxNorm REST API (`rxnav.nlm.nih.gov`) & FDA OpenFDA Drug Labeling API (`api.fda.gov`)
- **Validation & Testing**: Zod + Vitest
- **Design & Accessibility**: WCAG AA/AAA high-contrast clinical daylight palette, Figtree + Noto Sans + Noto Sans TC typography, keyboard focus rings, reduced-motion support, and `@media print` care plan.

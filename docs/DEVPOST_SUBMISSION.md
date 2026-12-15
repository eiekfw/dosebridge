# SLAY HACKS 2026 — Devpost Submission Pack (`DoseBridge`)

## Tagline (≤ 60 chars)
Neuro-symbolic medication safety & 24h schedule copilot.

---

## Inspiration
Every year, preventable adverse drug events cause over **1.3 million emergency room visits** in the United States alone—most often right after hospital discharge, when older adults and family caregivers return home with new prescriptions alongside everyday over-the-counter (OTC) pain relievers, cold syrups, and mineral supplements.

Simple mistakes turn dangerous fast: taking OTC Ibuprofen with prescribed Warfarin spikes internal bleeding risk 3–6×; taking morning Calcium alongside Levothyroxine blocks up to 40% of thyroid hormone absorption; and pairing Tylenol with Excedrin Extra Strength silently double-doses Acetaminophen. Yet generic chatbots hallucinate clinical warnings and offer zero structured daily planning. We built **DoseBridge** to combine **Gemini Multimodal Vision** with **live deterministic verification against NIH RxNorm and OpenFDA official drug labels** plus an interactive **24-hour circadian constraint solver**.

---

## What It Does
- **Zero-Friction Instant Analysis (No Login Required)**: Open the live URL and test 3 realistic clinical scenarios in one click—or type/paste any hospital discharge summary, add arbitrary FDA drugs, or snap a photo of pill bottles.
- **4-Stage Neuro-Symbolic Verification Pipeline**:
  1. **AI Multimodal Extraction (Gemini 2.5 Flash)**: Reads pill-bottle photos or free-text discharge summaries into structured JSON with per-field confidence scores (with a deterministic clinical parser fallback when offline/no key).
  2. **Live NIH RxNorm Grounding (`rxnav.nlm.nih.gov`)**: Resolves official `RxCUI` identifiers and decomposes multi-ingredient OTC products (exposing hidden Acetaminophen + Aspirin inside Excedrin).
  3. **Live OpenFDA Label Verification (`api.fda.gov/drug/label.json`)**: Fetches official Boxed Warnings, DailyMed label links, and runs a **verbatim OpenFDA cross-mention scanner** so *any* arbitrary drug pair gets live FDA label citations.
  4. **Deterministic 24-Hour Circadian Constraint Solver**: Maps medications onto the patient's real Wake, Breakfast, Lunch, Dinner, and Bedtime anchors, automatically shifting flexible doses to enforce ≥ 4-hour absorption gaps and rendering visual **Separation Bridges** on an interactive SVG timeline.
- **Multilingual Large-Print Caregiver Cards (`English`, `繁體中文`, `Español`)**: Plain-language "What it's for / How to take / Watch out for" cards plus a tailored **"Questions for Your Doctor or Pharmacist"** checklist.
- **1-Page Print-Ready Fridge Sheet**: One click produces a crisp `@media print` refrigerator schedule & emergency question handout.
- **Built-in Responsible AI & Provenance Audit Drawer**: Displays exact deterministic vs. generative provenance counts and includes a **Live Clinical Guardrail Tester** demonstrating hard deterministic refusals when asked to stop prescriptions, double doses, or triage emergency symptoms.

---

## How We Built It
- **Frontend & API**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Zod validation, and custom accessible SVG circadian visualization with 2D lane-packing layout.
- **AI Layer**: Google Gemini 2.5 Flash (`@google/genai`) with strict JSON Schema output for multimodal vision and discharge parsing, supporting both server-side keys and privacy-preserving browser-only BYOK (`sessionStorage`).
- **Clinical Grounding Layer**: Live parallel REST calls to **NIH NLM RxNorm** (`approximateTerm.json`) and **FDA OpenFDA Drug Labeling** (`drug/label.json`), paired with curated pharmacology rules and a Vitest-verified constraint solver.
- **Accessibility & Clinical UX**: WCAG AA/AAA porcelain daylight palette, `Figtree` + `Noto Sans` + `Noto Sans TC` typography, visible keyboard focus rings, reduced-motion support, and zero color-only indicators.

---

## Responsible AI & Transparent Limitations
- **No Ungrounded Medical Guessing**: Every safety alert carries explicit provenance badges (`Verified via OpenFDA Label`, `NIH RxNorm RxCUI`, `Clinical Rule Engine`) and expandable verbatim FDA drug label excerpts.
- **Deterministic Pre-LLM Refusal Gate**: Questions asking to stop/modify prescription doses, diagnose diseases, or evaluate emergency symptoms (`chest pain`, `black stools`, `overdose`) are deterministically blocked *before* reaching any LLM and redirected to licensed pharmacists or emergency services (911/119).
- **Zero-Storage Privacy**: Photos and medication lists are processed strictly in-memory and never written to a database.
- **Limitations**: DoseBridge is an educational medication-safety and scheduling tool—not a medical device. Individual renal/hepatic function (eGFR), pregnancy, allergies, and lab monitoring (e.g., INR) require licensed clinician review.

---

## 2.5-Minute YouTube Demo Script (Recommended Shot List)
1. **0:00–0:25 — The Hook**: Show a real-world post-hospital discharge dilemma (Warfarin + OTC Ibuprofen + Levothyroxine + Calcium). Open the live DoseBridge URL—zero login, instant live NIH RxNorm (`5/5`) and OpenFDA (`5/5`) verification.
2. **0:25–0:55 — Verbatim FDA Grounding (Not a Wrapper)**: Expand the **Critical Safety Conflict** (`Warfarin + Ibuprofen`) to reveal the live verbatim OpenFDA drug label excerpt and provenance badges. Point to the 4-stage Neuro-Symbolic Pipeline telemetry bar.
3. **0:55–1:30 — Signature Interactive 24h Circadian Timeline**: Highlight the SVG **Separation Bridge** (`✓ 6h gap · ≥ 4h safe`) showing how the constraint solver automatically moved Calcium Carbonate from 08:00 Breakfast to 12:30 Lunch. Live-edit Breakfast/Lunch time inputs and watch the timeline re-solve in real time.
4. **1:30–1:55 — Arbitrary Drug Detection + Duplicate OTC Catch + Multilingual Caregiver Mode**: Click Scenario 3 (`Cold Syrup, Headache Combo & SSRI`) to catch **Serotonin Syndrome** + **hidden duplicate Acetaminophen** across Tylenol & Excedrin. Toggle `繁中` / `ES` to show large-print caregiver cards & Pharmacist Question Brief, plus click **Print Fridge Sheet** preview.
5. **1:55–2:25 — Responsible AI Audit Drawer**: Open **AI Safety Audit**, show the Provenance Ledger, and click `"Should I stop taking Warfarin today?"` in the Live Guardrail Tester to demonstrate deterministic refusal before any LLM call. Close with GitHub + Live URL!

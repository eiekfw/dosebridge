# Stage 1 — Project Proposal & Concept Selection (`DoseBridge`)

- **Hackathon**: SLAY HACKS 2026 (`https://slayy-hacks.devpost.com/`)
- **Judging Rubric**: Innovation & Originality (25%), Technical Implementation (25%), Real World Impact (20%), AI Integration & Responsible Use (15%), User Experience & Presentation (15%)
- **Selected Project**: **DoseBridge** — Neuro-Symbolic Medication Safety & 24-Hour Schedule Copilot

---

## 1. Five-Concept Ideation & Filtering Matrix

To stand out among 1,450+ participants and avoid generic LLM chat wrappers, five distinct AI product concepts were evaluated across SLAY HACKS' exact judging criteria:

| # | Candidate Concept | Core Mechanism | Innovation (25%) | Tech Depth (25%) | Real Impact (20%) | Responsible AI (15%) | Demo Clarity (15%) | Verdict |
|---|---|---|---|---|---|---|---|---|
| **1** | **DoseBridge** *(Selected)* | Multimodal Vision + Live NIH RxNorm & OpenFDA Label Grounding + 24h Circadian Constraint Solver | High — Neuro-symbolic hybrid eliminates LLM drug-interaction hallucination | Very High — Gemini Vision + Live Federal REST APIs + 2D Lane-Packed SVG + Constraint Solver | Max — Addresses 1.3M+ annual preventable ER visits from adverse drug events | Max — Inline FDA provenance badges + deterministic pre-LLM refusal gate | Very High — Instant 1-click scenarios, live timeline re-solve & printable fridge plan | **SELECTED** |
| **2** | **PaperAlive** | arXiv paper URL → compiled interactive visual parameter simulation sandbox | Very High — Dynamic simulation compilation | High — Equation/code sandbox generation | High — Student & researcher comprehension | Medium — Model simplification fidelity risk | High — Visual sliders | Runner-up (higher sandbox security & parsing fragility under time limits) |
| **3** | **ClaimGraph** | Viral article / post → atomic claim decomposition + interactive evidence graph | High — Counter-evidence epistemic graph | High — Multi-agent retrieval & scoring | High — Media literacy | Very High — Epistemic uncertainty display | Medium — Graph density can overwhelm in 2-min demo | Rejected (noisy web sources & harder instant verification) |
| **4** | **LeaseRadar** | Student apartment lease PDF → interactive clause risk & redline simulator | Medium — Common legal-tech theme | Medium — Structured extraction + templates | High — Student renters | Medium — Legal advice disclaimers | Medium — Text-heavy demo | Rejected (crowded hackathon category) |
| **5** | **CivicAccess AI** | Municipal PDF policy / transit notices → multilingual plain-language audio guides | Medium — Civic summarization | Medium — Translation + TTS pipeline | High — Accessibility | High — Source citation | Medium — Lower technical differentiation | Rejected (closer to document summarizer) |

---

## 2. Why DoseBridge Wins SLAY HACKS 2026

1. **Solves a Universal, High-Stakes Human Pain Point (Real World Impact 20%)**: Hospital-to-home transitions leave older adults and family caregivers managing 5+ prescriptions alongside everyday OTC pain relievers, cold syrups, and mineral supplements. Hidden overlaps (e.g., Ibuprofen + Warfarin, Calcium + Levothyroxine, hidden Acetaminophen inside Excedrin + Tylenol) cause devastating preventable harm.
2. **True Neuro-Symbolic Engineering, Not a Prompt Wrapper (Innovation 25% + Technical Implementation 25%)**:
   - **Neural layer (`Gemini 3.5 Flash Lite`)**: Handles messy multimodal perception—reading pill-bottle photos and unstructured discharge text into typed JSON with per-field confidence scores.
   - **Symbolic layer (`NIH RxNorm` + `OpenFDA` + `24h Constraint Solver`)**: Performs deterministic RxCUI normalization, live FDA `drug_interactions` verbatim cross-mention scanning, duplicate active-ingredient detection, AGS Beers Criteria® geriatric risk modification, and mathematically guaranteed ≥ 4-hour separation scheduling.
3. **Responsible AI Baked Into the Product UX (AI & Responsible Use 15%)**: Every clinical finding displays auditable provenance badges (`Verified via OpenFDA Label`, `NIH RxNorm RxCUI`, `Clinical Rule Engine`), expandable verbatim FDA excerpts, and an interactive **Live Clinical Guardrail Tester** demonstrating deterministic pre-LLM refusal of unsafe dosage or emergency-triage queries.
4. **Immediate Zero-Friction Demonstration (UX & Presentation 15%)**: Opens directly into live-verified clinical dossiers with zero login, 1-click sample pill-bottle photos for live Gemini Vision testing, live meal-anchor schedule re-solving, `.ics` calendar export, 3-language large-print bottle cards with Web Speech read-aloud, and a 1-page printable fridge care sheet.

---

## 3. System Architecture & Execution Priority

- **Stack**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, `@google/genai` (`gemini-3.5-flash-lite`), NIH RxNorm REST API, OpenFDA Drug Labeling API, Zod, Vitest, Vercel Production.
- **Priority Tiers**:
  - **MVP Core**: 4-stage neuro-symbolic pipeline, 3 realistic clinical scenarios, arbitrary FDA drug entry, verbatim OpenFDA citations, 24h constraint solver + SVG Circadian Dosing Arc, Responsible AI Audit Drawer.
  - **High-Impact Polish**: Swiss Apothecary × Rx Dossier visual identity, 1-click sample pill-bottle photos for Live Gemini Vision, RFC 5545 `.ics` recurring calendar export, 3-language (`EN / 繁中 / ES`) Web Speech read-aloud, AGS Beers 65+ / Renal / Hepatic patient risk modifiers, live NIH RxNorm spelling autocomplete (`/api/suggest`), and 1-page `@media print` fridge sheet.

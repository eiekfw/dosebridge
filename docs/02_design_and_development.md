# Stage 2 — Design System, Architecture & Engineering Verification (`DoseBridge`)

- **Live Production URL**: [https://dosebridge.vercel.app](https://dosebridge.vercel.app)
- **Repository**: [https://github.com/eiekfw/dosebridge](https://github.com/eiekfw/dosebridge)

---

## 1. Visual Identity — Swiss Apothecary × Rx Dossier

Instead of default AI SaaS card grids or purple gradients, **DoseBridge** draws its materiality from real clinical pharmacy artifacts: **amber prescription bottles, archival cotton prescription slips, Swiss medical monographs, and modern hospital discharge dossiers**.

### Color Token System (`src/app/globals.css`, WCAG AA/AAA Verified)
| Token | Hex | Role |
|---|---|---|
| `--spruce-deep` | `#0E3538` | Full-bleed clinical dossier masthead & prescription (`Rx`) bottle caps |
| `--rx-amber` | `#C46819` | Amber pill-bottle accent, Medicine Cabinet header strip, OTC caps & auto-spaced dose indicators |
| `--paper-ground` | `#F5F3EE` | Calm archival pharmaceutical cotton-bond canvas (zero eye strain) |
| `--paper-sheet` | `#FFFFFF` | Optical white prescription sheets & alert monographs |
| `--rule-hairline` | `#D8D4C9` | Crisp Swiss structural rules replacing generic drop-shadow clutter |
| `--ink-obsidian` | `#101E20` | Primary clinical ink (>15:1 contrast on white) |
| `--signal-crimson` | `#B82334` | Critical drug interaction & contraindication signal (always paired with icon + text) |
| `--verified-sage` | `#186A4B` | Verified NIH RxNorm & OpenFDA clinical provenance and satisfied separation arcs |

### Typography Pairing (`src/app/layout.tsx`)
- **Display & Clinical Titles**: `Newsreader` (humanist medical-journal serif, optical sizing)
- **UI & Multilingual Caregiver Body**: `Plus Jakarta Sans` + `Noto Sans TC` (`tabular-nums` for `06:30`, `50 mcg`, `RxCUI 11289`)

---

## 2. Page Architecture & Signature Interactions

1. **Full-Bleed Deep Spruce Masthead (`DossierMasthead.tsx`)**: Editorial headline, hairline-divided 4-metric Clinical Dossier Stamp Ledger (`Critical conflicts`, `OpenFDA labels`, `NIH RxNorm live`, `Safe gaps solved`), and 3 tactile 1-click **Prescription Case Slips**.
2. **Asymmetric 2-Column Clinical Workbench (`page.tsx`)**:
   - **Left Sticky Rail (4 cols)**: Amber-capped **Medicine Cabinet Slip** (`InputBench.tsx`) supporting Cabinet management, 1-click **"Can I add this OTC?"** quick-check pills, live **NIH RxNorm spelling autocomplete** (`/api/suggest`), Diet & Patient Clinical Risk modifiers (**65+ AGS Beers**, **Kidney eGFR**, **Liver Caution**), Paste Rx, and **Scan Photo** (including **2 built-in 1-click sample clinical photos** for live Gemini 3.5 Flash Lite Vision testing!), plus the vertical **4-Stage Verification Trail** (`PipelineTelemetry.tsx`).
   - **Right Editorial Canvas (8 cols)**:
     - **Clinical Safety Monograph Alerts (`SafetyAlertsPanel.tsx`)** with inline provenance stamps and expandable verbatim OpenFDA excerpts.
     - **Signature 24-Hour Circadian Dosing Instrument (`CircadianTimeline.tsx`)**: Custom 2D lane-packed collision-free SVG timeline with emerald **Separation Bridge Arcs**, locale-controlled meal/sleep time selectors, 5-period daily checklist, and **1-click RFC 5545 `.ics` Calendar Export**.
     - **Large-Print Prescription Bottle Caregiver Cards & Perforated Tear-Off Pharmacist Slip (`CaregiverCards.tsx`)**: Color-coded Rx/OTC bottle caps, live `RxCUI` + DailyMed FDA Label links, **3-language Web Speech API Read-Aloud**, and a printable 1-page `@media print` Refrigerator Care Plan (`PrintFridgeSheet.tsx`).
     - **Responsible AI & Provenance Audit Drawer (`ResponsibleAIDrawer.tsx`)**: Auditable deterministic vs. generative breakdown + interactive **Live Clinical Guardrail Tester**.

---

## 3. Real-Browser Verification & Engineering Bug-Fix Log

| Verification Pass | Issues Discovered via Live Inspection | Fix Implemented & Re-Verified |
|---|---|---|
| **Pass 1 — SVG Circadian Timeline** | Fixed 40-min vertical bucketing caused horizontal overlap between `Levothyroxine (06:30)` and `Lisinopril (08:00)` and badge collision with stacked `Ibuprofen`. | Engineered a **true 2D lane-packing layout algorithm** (`CircadianTimeline.tsx`) with dedicated top sky-band placement for separation bridges → verified `0 rectOverlaps`, `0 textOverlaps`, `0 rectTextCollisions`. |
| **Pass 2 — Visual Differentiation Audit** | Initial pale-blue rounded-card layout felt too close to a standard SaaS dashboard. | Rebuilt full aesthetic into **Swiss Apothecary × Rx Dossier** (Deep Spruce masthead, archival cotton paper, Amber Rx header, bottle-cap caregiver cards, perforated tear-off slip). |
| **Pass 3 — Live Gemini Model Compatibility** | `gemini-2.5-flash` returned HTTP 404 on Dec 2026 endpoint. | Verified live SDK response and upgraded pipeline + Vercel env to **`gemini-3.5-flash-lite`**, confirmed live extraction on `https://dosebridge.vercel.app`. |
| **Pass 4 — OS Locale Time Leakage & Complete i18n** | Native `<input type="time">` displayed Windows OS `上午/下午` even in English mode; secondary labels remained English in `繁中` mode. | Replaced with locale-controlled `<select>` (`formatDisplayTime` → `6:30 AM` in EN, `上午 06:30` in `繁中`, `06:30 h` in ES) and completed 100% 3-language coverage across all components. |
| **Pass 5 — Unit Tests & Production Build** | Verified core pharmacology, `.ics` export, time formatting, and bilingual guardrails. | Expanded Vitest suite (`src/__tests__/engine.test.ts`) to 12 automated test specs; `npm test` and `npm run build` pass with zero errors. |

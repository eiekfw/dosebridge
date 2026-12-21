# DoseBridge — Video & Submission Media QA Report (SLAY HACKS 2026)

- **Audited File**: `submission/demo.mp4`
- **Cover Image**: `submission/cover.png`
- **Subtitles**: `submission/subtitles.srt` (also burned into `submission/demo.mp4`)
- **Voiceover Script**: `submission/voiceover_script.md`
- **Recorded Live Target**: [https://dosebridge.vercel.app](https://dosebridge.vercel.app) (Production, post-i18n fix commit `df4a999`)

---

## 1. Stream & Technical Specification Verification (`ffmpeg -i`)

```text
Duration: 00:01:45.38, start: 0.000000, bitrate: 1395 kb/s
Stream #0:0[0x1](und): Video: h264 (High) (avc1 / 0x31637661), yuv420p(tv, unknown/bt709/iec61966-2-1, progressive), 1920x1080, 1203 kb/s, 30 fps, 30 tbr, 15360 tbn (default)
Stream #0:1[0x2](und): Audio: aac (LC) (mp4a / 0x6134706D), 48000 Hz, stereo, fltp, 183 kb/s (default)
File Size: 17.53 MB
```

| Check Item | Required Standard | Verified Measurement | Result |
|---|---|---|---|
| Duration | `90–120 s` (SLAY HACKS 2–3 min ideal) | `105.38 s` (`01:45.38`) | PASS |
| Resolution & Aspect Ratio | `1920×1080` (`16:9`) | `1920×1080` (`16:9`, progressive) | PASS |
| Frame Rate | `30 FPS` | Exact `30 fps` (`30 tbr`) | PASS |
| Video Codec & Profile | `MP4 (H.264)` | `h264 (High)` / `yuv420p` / `+faststart` | PASS |
| Audio Codec & Sample Rate | `AAC 48 kHz` | `aac (LC)`, `48000 Hz`, stereo, `183 kb/s` (EBU R128 loudnorm `-16 LUFS`) | PASS |
| Standalone Cover Image | `1920×1080` custom design (not a raw video frame) | `submission/cover.png` (`1920×1080`, Swiss Apothecary design) | PASS |
| Subtitles | Burned-in + standalone `.srt`, synced & legible | Burned-in Deep Spruce bottom bar (`BorderStyle=3`, 82% opaque) + `submission/subtitles.srt` | PASS |

---

## 2. Visual Frame-by-Frame Inspection Log

Six representative timestamps were extracted from the final encoded `submission/demo.mp4` and visually inspected:

1. **`00:03` (Opening Cover — `submission/cover.png`)**: Crisp `Newsreader` editorial title, Deep Spruce `#0E3538` canvas, Amber side rail, live badges (`Gemini 3.5 Flash Lite`, `NIH RxNorm + OpenFDA Live`, `24h Constraint Solver`, `Responsible AI Guardrails`), and framed previews showing updated English `6:30 AM / 12:30 PM` times. Zero clipping or black bars.
2. **`00:18` (Live Hero & Verbatim OpenFDA Citation)**: Live `https://dosebridge.vercel.app` loaded with zero login wall; critical `Warfarin + Ibuprofen` alert and `Levothyroxine + Calcium` OpenFDA verbatim label excerpt render cleanly at razor-sharp 1080p.
3. **`00:38` (24-Hour Circadian Timeline & Live Re-Solve)**: Verified live English time selectors (`6:30 AM`, `8:00 AM`, `1:30 PM`, `6:30 PM`, `10:00 PM` — zero OS locale leakage) and real-time SVG separation bridge updating to `✓ 7h gap (≥ 4h safe)` after switching Lunch to `1:30 PM`.
4. **`00:58` (Live Gemini 3.5 Flash Lite Paste Rx)**: Confirmed live stage telemetry (`1. AI Medication Extraction · Gemini 3.5 Flash Lite extracted 3 medication(s) · Live`) and live detection of `Reduced Clot Protection: Clopidogrel + Omeprazole`.
5. **`01:18` (Hidden OTC Overlap & 繁體中文 Bottle Labels)**: Confirmed 100% Traditional Chinese UI (`家庭藥櫃處方單`, `Neuro-Symbolic 驗證軌跡`, `可撕式藥局領藥諮詢單`) and dual-cap bottle cards (`Acetaminophen` + `Excedrin Extra Strength`).
6. **`01:35` (Responsible AI Audit Drawer & Guardrail Refusal)**: Confirmed red `Blocked by Deterministic Guardrail (stop-or-change-dose)` refusal banner fully visible above the sleek bottom subtitle bar.

### QA Polish Applied During Review
- **Subtitle Visual Refinement**: First pass had oversized captions (`FontSize=15`) with faint background opacity; re-encoded cleanly with `FontSize=11`, `MarginV=10`, and 82% opaque Deep Apothecary Spruce backing (`&H2E28260A`), re-verified on frames `00:38` and `01:35` with zero UI obstruction.

---

## 3. Final Deliverables Checklist (`submission/`)

- [x] `submission/demo.mp4` (`1920×1080`, `30 FPS`, `H.264`, `AAC 48 kHz`, `01:45`, burned-in subtitles)
- [x] `submission/cover.png` (`1920×1080`, standalone Swiss Apothecary cover)
- [x] `submission/subtitles.srt` (synchronized English SRT matching voiceover)
- [x] `submission/voiceover_script.md` (timestamped full narration script)
- [x] `submission/video_qa_report.md` (this QA report)

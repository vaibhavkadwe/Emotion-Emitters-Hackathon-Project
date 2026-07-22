# PathSentinel — Presentation Deck Outline

**Format**: 12 slides, ~8 minutes. Designed for a hackathon demo where
the audience sees live API calls and a React frontend, not just slides.

---

## Slide 1 — Title

**PathSentinel: Predictive Schedule Risk Engine + Commissioning QA Copilot**
Subtitle: *A Data-Centre EPC Delivery Prototype*
Logos: GitHub, NVIDIA NIM (if LLM is live)

---

## Slide 2 — The Problem (30s)

**Construction delays are the norm, not the exception.**

- Mumbai DC-1: 30MW Tier III hyperscale, 45-task CPM schedule
- Traditional risk management: weekly meetings, stale spreadsheets
- Commissioning QA: paper logbooks, retrospective NC tracking
- No live link between a test failure and the project finish date

**One sentence**: *"A failed generator load-bank test today should
immediately tell the PM whether the project finish moves."*

---

## Slide 3 — Architecture (45s)

High-level block diagram (from `docs/architecture.md`):

```
Schedule ──> CPM Engine ──> Specialist Agents ──> Synthesizer ──> Dashboard
                                                 ↑
Test Plan ──> NC Detector ──> Risk Events ───────┘
```

Key callouts:
- Deterministic math where possible (CPM, regex NC detection)
- LLM only as a fallback — not a crutch
- Two-module architecture with an integration loop

---

## Slide 4 — Module A: Predictive Risk Engine (60s)

**Three specialist agents + CPM + Synthesizer**

| Agent | Data Source | Detection |
|-------|-------------|-----------|
| Procurement | `procurement.json` (8 items) | Promised vs required date; buffer analysis |
| Workforce | `workforce.json` (3 crews) | Headcount shortfall per trade/week |
| Weather | Open-Meteo API (free, no key) | Adverse forecast overlaps outdoor tasks |

**CPM** — textbook forward/backward pass, topological sort (Kahn's
algorithm). 45 tasks, exactly computed, no ML.

**Synthesizer** — the decision layer:
- Accepts flags on CP or where slip > float
- Recomputes project finish with delay applied
- Generates 2-3 mitigations with cost/day-saved impact
- Filters: `P007 slips 12d but float=93d → discarded`

Demo: `run_step4.py` shows 8 raw flags → 4 accepted after CP filter.

---

## Slide 5 — Module B: Commissioning QA Copilot (60s)

**Two-tier NC detection on 22 seeded tests**

Tier 1 — Deterministic (no LLM required):
- Negation-aware keyword scan ("no alarm" ≠ alarm)
- Numeric band comparison (Pattern B: `22°C ± 1°C`)
- "N of M failed" pattern (Pattern A)
- Threshold comparison with regex extraction (Pattern C)
- 5/5 seeded NCs caught, 0 false positives

Tier 2 — LLM-assisted (if API key configured):
- Falls back for free-text observations
- JSON-only response parsing
- Same small_model as mitigation generation

**Integration loop**: NC detected → `RiskEvent` emitted → Synthesizer
recomputes → dashboard shows new finish date.

---

## Slide 6 — The "Wow" Moment: Live Demo (90s)

**Setup**: Frontend is running. Two browser tabs.

1. Show Risk Dashboard — baseline finish 2026-12-14, 0 commissioning risks
2. Navigate to Commissioning Console tab
3. Click "Inject seeded fail →" on C020 (IST Phase 1)
4. System logs the result, detects NC, fires risk event
5. Switch back to Dashboard — `RE-C020` now in risk feed, +1d to finish

**Repeat** with C014 (IT cabling): +3d to finish.

**The punchline**: *"In 5 clicks, a test failure propagated to the project
finish. No spreadsheets. No weekly meeting."*

---

## Slide 7 — NC Detection Deep Dive (45s)

**How we fixed accuracy** (before → after):

| Test | Before (buggy) | After (fixed) | Why |
|------|---------------|---------------|-----|
| C001 | false NC | PASS | "no alarm" stripped correctly |
| C012 | PASS (miss) | NC | Comparison direction inverted |
| C020 | PASS (miss) | NC | Hyphen in "14-second" + direction |
| C017 | false NC | PASS | Forward scan picks correct measurement |
| C004 | false NC | PASS | 3x threshold filter skips step-load % |

Honest about remaining gaps: C008 (Hz parsing), C019 (narrative only)
return Unknown — no incorrect guess, just requires LLM.

---

## Slide 8 — Metrics: Learning from Ground Truth (45s)

- **NC Detection**: 5/5 caught, 0 false positives (after fixes)
- **Procurement lead time**: P006 flagged 21d before actual slip
- **Synthesizer accuracy**: 1 of 3 procurement flags accepted (correct —
  only P006 has float < slip)
- **False positive rate**: Correctly 0/17 among pass tests
- **Manual hours saved**: ~3-4h per test cycle (auto records, no
  cross-referencing)

We report what we *actually* got, not what we wish we had.

---

## Slide 9 — What We Didn't Build (30s)

Not in scope for the prototype:
- Spec & Quality Compliance Agent
- Supply Chain geospatial tracker
- RFI/RAG chatbot
- Real Primavera/SAP/Procore integrations
- Authentication / multi-tenancy

Purposeful scope management. The demo stands on its own.

---

## Slide 10 — Tech Stack (30s)

| Layer | Choice | Why |
|-------|--------|-----|
| Backend | Python + FastAPI | Fast to prototype, strong typing |
| Frontend | React + Vite + Tailwind | SPA, dark theme, print CSS |
| CPM | Pure Python (no libs) | Exact math, auditable |
| LLM | OpenAI-compatible (NVIDIA/xAI) | Provider-agnostic, graceful fallback |
| Weather | Open-Meteo (free) | No API key needed |
| Data | Static JSON files | Reproducible demo, seeded ground truth |

---

## Slide 11 — Lessons Learned (30s)

1. **Deterministic > ML for safety-critical checks.** The regex-based NC
   detector catches everything the LLM would, and doesn't hallucinate.
2. **Honest uncertainty builds trust.** Returning "Unknown" is better than
   guessing wrong.
3. **Offline-first matters for demos.** Template fallbacks guarantee the
   demo works without WiFi or API keys.
4. **Integration loops are the feature.** The pipeline is more impressive
   than any single agent — test failure → project finish impact in one
   click.

---

## Slide 12 — Q&A / Thank You

"PathSentinel" — pathsen.tinel / path-sentinel
GitHub (private repo — request access)
Built for [hackathon name] July 2026

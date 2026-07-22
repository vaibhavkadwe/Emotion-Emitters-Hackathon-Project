# PathSentinel — Demo Video Script

**Target**: 4-minute walkthrough. Screen recording with voiceover.
**Setup**: Backend running (`uvicorn main:app`), frontend served, no LLM
key required (offline fallback). Browser window at 1280×800.

---

## Scene 1: Landing on the Dashboard (0:00–0:40)

**Visual**: Browser opens at `localhost:8123`. Risk Dashboard tab active.

**VO**: *"This is PathSentinel — a predictive schedule risk engine for
data-centre EPC delivery. We're looking at Mumbai DC-1, a 30-megawatt
Tier III hyperscale build with a 45-task CPM schedule."*

**Cursor** hovers over header metrics:
- Baseline finish: 2026-12-14
- Projected finish: 2026-12-14 (no delay yet)
- CP Tasks: 23 on the critical path chain
- Active Risks: 4 (procurement, workforce, weather flags)

**VO**: *"The dashboard shows four active risks — three from our specialist
agents and one weather flag. All have been through the Critical Path
Synthesizer, which only accepts risks that actually matter — things on the
critical path, or whose slip exceeds the task's float."*

**Cursor** clicks a risk row to expand mitigations.

**VO**: *"Each risk has 2-3 mitigation options with cost and day-saved
impact, computed by re-running CPM. But today we're going to focus on the
other half of the system — the Commissioning QA Copilot."*

---

## Scene 2: The Commissioning Console (0:40–1:20)

**Visual**: Click the "Commissioning Console" tab. The test plan loads
with 22 tests grouped by phase (Power, Cooling, IT, Commissioning).

**VO**: *"22 commissioning tests from TIA-942, Uptime Tier III, and other
standards. Each test has its acceptance criteria, standard reference, and
linked task in the CPM schedule."*

**Cursor** scrolls through tests. Highlights the "Generator Load Bank Test"
(C006) with the "Inject seeded fail →" button visible.

**VO**: *"For the demo, we've pre-seeded five tests with real failure
scenarios. The engineer can type any result, or click one button to inject
a seeded failure. Let's start with the IST — Integrated Systems Test,
Phase 1."*

---

## Scene 3: Injecting a Failure — The Wow Moment (1:20–2:30)

**Visual**: Click on C020 (IST Phase 1) in the test list. The log panel
shows acceptance criteria: "Loss-of-utility simulation: load transfers to
generators within 10s…"

**Cursor** clicks "Inject seeded fail →". The text area fills with:
"14-second transfer to generator, exceeded 10s limit."

**VO**: *"The engineer observed a 14-second transfer. The criteria says
10 seconds. Click 'Log test result'."*

**Visual**: Click "Log test result". Brief loading spinner. The
Integration Banner appears:

> Non-conformance detected — Measured 14.0 second exceeds limit 10.0
> 1 risk event injected into the Critical Path Synthesizer.
> Projected finish: 2026-12-14 → 2026-12-15 (red text)

**VO**: *"In real time, the NC Detector parsed '14-second' against the
'within 10s' criteria, flagged the non-conformance, and emitted a risk
event. The Synthesizer recomputed CPM and pushed the project finish by
one day."*

**Visual**: Switch back to the Risk Dashboard tab. The risk feed now
shows RE-C020 at position 3, with source "commissioning", +1d added.

**VO**: *"The commissioning risk event appears in the dashboard alongside
the procurement, workforce, and weather risks. One click, end to end."*

---

## Scene 4: A Second Failure — IT Cabling (2:30–3:10)

**Visual**: Switch back to Commissioning Console. Find C014 (Structured
Cabling Cat6A). Click "Inject seeded fail →".

**VO**: *"Let's run one more — IT cabling certification. The criteria says
100% of links must pass. The engineer observed 6 of 384 links failed."*

**Visual**: Click "Log test result". Banner shows NC detected,
3 risk events injected, finish moves from 2026-12-15 to 2026-12-18
(+3 days for IT recabling).

**VO**: *"Three more days added. The NC Detector's Pattern A — '6 of 384
links failed' — triggered the numeric tier instantly. And because this
task is on the critical path, the delay propagates directly."*

**Visual**: Dashboard shows both RE-C014 and RE-C020 in the risk feed.

---

## Scene 5: The Metrics Panel (3:10–3:40)

**Visual**: Stay on the Dashboard. Cursor moves to the right column,
highlighting the Demo Metrics panel.

**VO**: *"Every session generates honest metrics. We show exactly which
seeded non-conformances were caught, which are still pending, and any
false positives. Right now we've caught 2 of 5 executed seeded NCs — with
zero false positives."*

**Cursor** scrolls through: Procurement lead time (P006 flagged 21 days
before actual slip), test automation coverage, manual hours saved.

**VO**: *"The procurement agent flagged the cooling tower delivery 21 days
before it actually slipped. That's real predictive lead time — the engine
doesn't just react, it anticipates."*

---

## Scene 6: Closing (3:40–4:00)

**Visual**: Switch to the As-Commissioned Report tab. Scroll through the
test status table showing PASS/FAIL/NOT RUN.

**VO**: *"The As-Commissioned Report is generated live — timestamped,
linked to the CPM schedule, and ready for export. No manual documentation.
No spreadsheet reconciliation."*

**Fade to black**. Text overlay:

> *"PathSentinel: Predictive Schedule Risk Engine + Commissioning QA
> Copilot. Built for [hackathon name], July 2026."*

**VO**: *"Thank you. Questions?"*

---

## Appendix: Recording Notes

- Screen resolution: 1280×800 or 1920×1080
- Font size: browser default (16px)
- No cursor highlight effects (natural cursor movement)
- Audio: -16dB LUFS, no background music
- No cuts within scenes — real-time screen capture
- If the LLM key is available, briefly show the Unknown tests
  (C008, C019) transitioning to LLM-assisted verdicts.
- If network is unreliable, pre-record the API responses.

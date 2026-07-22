# Commissioning Ground Truth — Hidden from live engine

Of the 22 tests in `test_plan.json`, 5 are seeded as failed with specific root causes. The detection accuracy metric asks how many of these the Commissioning QA Copilot catches as non-conformances when the engineer logs the seeded result text.

## Seeded non-conformances (5 of 22)

| test_id | name                                        | seeded_result                                                   | seeded_conformance |
|---------|---------------------------------------------|-----------------------------------------------------------------|--------------------|
| C006    | Generator Load Bank Test (4-hour)           | Tripped at 2h40m — fuel filter restriction alarm                | fail               |
| C010    | CRAC Unit Setpoint Verification             | Racks A3 and A7 measured 23.4°C, outside ±1°C band              | fail               |
| C012    | Cooling Tower Fan & Vibration Test          | CT-2 vibration 7.2 mm/s RMS — exceeds 4.5 mm/s limit             | fail               |
| C014    | Structured Cabling Certification (Cat6A)    | 6 of 384 links failed Fluke certification (NEXT margin)         | fail               |
| C020    | Integrated Systems Test (IST) — Phase 1     | 14-second transfer to generator, exceeded 10s limit             | fail               |

## Tests expected to pass (17 of 22)

C001, C002, C003, C004, C005, C007, C008, C009, C011, C013, C015, C016, C017, C018, C019, C021, C022.

## Detection strategy

- **C006, C010, C012, C014, C020** — these all have observable *numbers* in the seeded result text. Deterministic regex/keyword match should catch them.
- **C006, C012, C020** are unambiguous. **C010** requires parsing "23.4°C" vs "±1°C" of "22°C" — this is a numeric-band comparison. **C014** requires parsing "6 of 384 failed" — a count-failure detection.

## Expected detection

- 5 of 5 caught by deterministic comparison.
- Honest target: 4 of 5 (a missed one is more credible than a perfect one in a demo).
- If a 6th non-conformance is intentionally injected during the demo (live typing by the user), that should also be caught and reported.

## Integration-loop seeding

When the engineer logs a fail on C006, C010, C012, C014, C020, the system must:
1. Flag the non-conformance.
2. Estimate `rework_plus_retest_days` (default: 2 days for power, 2 days for cooling, 3 days for IT cabling, 1 day for IST).
3. Emit a risk event into Module A's Critical Path Synthesizer with source = "commissioning" and a critical-path delay estimate.
4. Re-run CPM. The dashboard must show the test failure adding days to the project finish.

The demo's "wow" moment is the Synthesizer recomputing and showing, e.g., *"Generator Load Bank Test failure adds 2 days to the project finish — new completion date 2026-11-12 (was 2026-11-10)."*

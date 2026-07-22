# Workforce Ground Truth — Hidden from live engine

Workforce Risk Agent compares `headcount_planned` against `headcount_required` per crew-trade, per week.

## Seeded understaffed weeks

| trade      | weeks (1-indexed) | planned | required | shortfall | linked task(s) | on critical path?       |
|------------|-------------------|---------|----------|-----------|----------------|-------------------------|
| electrical | week 4            | 14      | varies   | n/a       | T010, T012, T015 (float=75+) | NO |
| electrical | week 5            | 12      | varies   | n/a       | T010, T012, T015 (float=75+) | NO |
| electrical | week 6            | 17      | varies   | n/a       | T010, T012, T015 (float=75+) | NO |

The understaffed weeks 4-6 overlap with T010, T012, T015, T011, T013, T016 — all of which have float ≥ 75 days. The understaffing will not affect the project finish.

The understaffing does NOT overlap with any critical-path task: T007 finishes 2026-08-19 (end of week 7), T030 starts 2026-08-20 (week 8). The structural crew weeks 4-6 are off-CP.

## Expected detection

- Workforce Agent flags raised: 1 (electrical crew short-staffed across weeks 4-6)
- Synthesizer accepts: 0 (the understaffing maps to off-CP tasks with ample float)
- **This is the third "correctly ignoring" demo**: agents raise raw signals, but only signals touching the CP make it to the PM's ranked list.

## Why seed it then?

Without the seed, we'd have no workforce flag at all in the demo. With this seed, we can show: "Yes, we detected the understaffing. No, the project doesn't care." That's the value proposition of the Synthesizer — the agents are sensors, the Synthesizer is the brain.

## Demo narrative

> "The Workforce Agent detected electrical crew shortfalls in weeks 4-6 — three electricians pulled to a sister site. But the understaffed weeks only overlap with off-critical-path tasks (switchgear, generator, UPS install, all of which have 75+ days of float). The Synthesizer drops the flag from the ranked risk list because the project finish is unaffected. The raw signal is preserved in the agent's log for audit, but the PM's morning dashboard is not cluttered by it."

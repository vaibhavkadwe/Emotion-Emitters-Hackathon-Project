# Procurement Ground Truth — Hidden from live engine

The Procurement Risk Agent compares `promised_delivery_date` against the task's `required_by_date`. For the demo, we also know what will *actually* happen — `seeded_actual_delivery_date`. Withholding these from the live engine, we score: how many days before the actual slip did our system raise the flag, and which flags survive the Critical Path Synthesizer's filter.

## Seeded procurement slips (3 of 8)

| item_id | equipment                       | promised_delivery | required_by | linked_task | actual_delivery | slip (days) | task on critical path? |
|---------|---------------------------------|-------------------|-------------|-------------|-----------------|-------------|------------------------|
| P007    | 10MVA Diesel Generator (Unit 3) | 2026-07-30        | 2026-08-10  | T012        | 2026-08-11      | 12          | NO (float=93d on T012) |
| P004    | 1500kVA UPS System A            | 2026-08-05        | 2026-08-12  | T015        | 2026-08-19      | 14          | NO (float=75d on T015) |
| P006    | Induced-draft Cooling Tower (x4)| 2026-07-30        | 2026-08-01  | T020        | 2026-08-09      | 10          | NO (float=5d on T020)  |

## Items delivered on time (5 of 8)

| item_id | equipment                       | promised_delivery | actual_delivery |
|---------|---------------------------------|-------------------|-----------------|
| P001    | 10MVA Diesel Generator (Unit 1) | 2026-07-22        | 2026-07-22      |
| P002    | 10MVA Diesel Generator (Unit 2) | 2026-07-25        | 2026-07-24      |
| P003    | 33kV MV Switchgear panel lineup | 2026-08-01        | 2026-08-01      |
| P005    | 1500kVA UPS System B            | 2026-08-08        | 2026-08-08      |
| P008    | 500TR Water-cooled Chiller (x3) | 2026-08-04        | 2026-08-04      |

## What the Synthesizer must do

This is the **second** of the "correctly ignoring a delay that doesn't matter" tests.

- **P007** (Gen Unit 3, 12-day slip): T012 has 93 days of float. T012 ends 2026-08-01; project finishes 2026-11-13. A 12-day slip on T012 pushes T012 to 2026-08-13 — still within float. The Synthesizer must discard this flag.
- **P004** (UPS A, 14-day slip): T015 has 75 days of float. Discard.
- **P006** (Cooling Tower, 10-day slip): T020 has 5 days of float. **PARTIAL** — slip exceeds float, so T020 delays by 5 days, which cascades to T021, T024, T040, and ultimately the project finish. Synthesizer should accept this one and quantify the impact.

## Detection target

- Procurement Agent flags raised: 3 of 3 (P007, P004, P006 all detected as at-risk on promised date)
- Synthesizer accepts: 1 of 3 (only P006 — the only one where float < slip)
- Lead-time calculation is still meaningful: P006 flagged on 2026-07-19 (today), actual slip 2026-08-09 → **21 days lead time**

## Demo narrative

> "The Procurement Agent flagged all three delayed items based on their promised-vs-required dates. But the Critical Path Synthesizer asks the next question: does it matter? P007 slips 12 days but its linked task has 93 days of float — that slip costs the project nothing. P006 slips 10 days, but the linked task has only 5 days of float — the 5 excess days cascade to the project finish. The dashboard shows one real procurement risk, not three false alarms."

## Note on T014 and P007

T014 also lists P007 as linked. T014 is `Generator Unit 3 — set, align & terminate`, off-CP with float=93. Procurement Agent must dedupe: raise one flag per equipment item, anchored to the upstream delivery task (T012), not also T014.

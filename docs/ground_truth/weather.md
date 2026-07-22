# Weather Ground Truth — Hidden from live engine

Mumbai 19.0760°N, 72.8777°E. Monsoon window 2026-06-15 → 2026-09-30. Heavy-rain forecast: 50mm+ in 24h triggers outdoor work stop.

## Seeded adverse-weather windows

The system calls Open-Meteo live for `forecast_days=14` from `data_today = 2026-07-19`. Seeded ground truth here reflects what that call *will* return in the demo: a multi-day heavy-rain window 2026-07-23 → 2026-07-26 (4 consecutive days, peak 86 mm on 24-Jul).

## Weather-sensitive tasks in that window

| task_id | name                          | scheduled window          | weather-sensitive | on critical path? |
|---------|-------------------------------|---------------------------|-------------------|-------------------|
| T004    | Foundation pour & curing      | 2026-06-29 → 2026-07-19   | yes               | yes (structural)  |
| T007    | Roof & wall cladding          | 2026-08-08 → 2026-08-25   | yes               | NO (float > 0)    |
| T018    | Earthing & lightning          | 2026-08-08 → 2026-08-15   | yes               | NO                |

T004 ends 2026-07-19 (today), so rain 2026-07-23 → 2026-07-26 does NOT impact it. **Critically, the system should fire NO weather flag for any current critical-path task** — because the seeded rain window sits after the only relevant weather-sensitive critical-path task ends.

## Expected detection

- 0 of 1 false positives on the critical path.
- This is the visible "correctly ignoring a delay that doesn't matter" test: the Weather Agent must not raise an alarm for T007 (off the critical path) just because it's outdoor and rain is in the forecast.

## Demo narrative use

If the Weather Agent fires 0 flags, narrate: *"The weather forecast shows a 4-day heavy-rain window 23-26 July, but the only weather-sensitive task currently on the critical path, T004 foundation pour, finishes today. The system correctly distinguishes 'adverse weather in the forecast' from 'adverse weather threatening the schedule'."*

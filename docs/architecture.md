# PathSentinel Architecture

## System Overview

```
┌──────────────────────────────────────────────────────────────────────────┐
│                          FRONTEND (React + Vite)                         │
│  ┌────────────────┐  ┌──────────────────┐  ┌─────────────────────────┐  │
│  │ Risk Dashboard  │  │ Commissioning QA  │  │ As-Commissioned Report │  │
│  │ (Module A view) │  │ Copilot (Module B)│  │ (documentation pkg)    │  │
│  └────────┬───────┘  └────────┬─────────┘  └──────────────┬──────────┘  │
│           │                   │                            │             │
│           └───────────────────┴────────────────────────────┘             │
│                              │ fetch /api/*                              │
└──────────────────────────────┼──────────────────────────────────────────┘
                               │
┌──────────────────────────────┼──────────────────────────────────────────┐
│                 BACKEND (FastAPI — uvicorn)                              │
│                               │                                          │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │  main.py — API routes + orchestrator                              │   │
│  │  /api/dashboard  /api/test-plan  /api/test-plan/execute/{id}      │   │
│  │  /api/report     /api/ground-truth/metrics                        │   │
│  └───────────────────────────┬──────────────────────────────────────┘   │
│                               │                                          │
│  ┌───────────────────────────┼──────────────────────────────────────┐   │
│  │  Module A — Predictive Schedule Risk Engine                       │   │
│  │                               │                                    │   │
│  │  ┌──────────────────┐ ┌──────────────┐ ┌────────────────────┐    │   │
│  │  │ Procurement      │ │ Workforce      │ │ Weather            │    │   │
│  │  │ Risk Agent       │ │ Risk Agent     │ │ Risk Agent         │    │   │
│  │  │ procurement.py   │ │ workforce.py   │ │ weather.py         │    │   │
│  │  │                  │ │                │ │ (Open-Meteo API)   │    │   │
│  │  └────────┬─────────┘ └──────┬─────────┘ └─────────┬──────────┘    │   │
│  │           │                  │                      │               │   │
│  │           └──────────────────┴──────────────────────┘               │   │
│  │                              │                                      │   │
│  │  ┌───────────────────────────▼──────────────────────────────────┐   │   │
│  │  │  Critical Path Synthesizer (synthesizer.py)                   │   │   │
│  │  │  • Filters flags: on-CP or slip > float → accept; else drop   │   │   │
│  │  │  • Reruns CPM with delay to compute new finish                │   │   │
│  │  │  • Generates mitigations (LLM or template fallback)           │   │   │
│  │  │  • Ingests Module B risk events as first-class flags          │   │   │
│  │  └──────────────────────┬────────────────────────────────────────┘   │   │
│  │                         │                                            │   │
│  │  ┌──────────────────────▼────────────────────────────────────────┐   │   │
│  │  │  Critical Path Method Engine (cpm.py)                         │   │   │
│  │  │  • Textbook forward/backward pass                             │   │   │
│  │  │  • Topological sort (Kahn's algorithm)                       │   │   │
│  │  │  • ES/EF/LS/LF/total_float for every task                    │   │   │
│  │  └──────────────────────────────────────────────────────────────┘   │   │
│  └───────────────────────────────────────────────────────────────────┘   │
│                                                                           │
│  ┌───────────────────────────────────────────────────────────────────┐   │
│  │  Module B — Commissioning QA Copilot                               │   │
│  │                                                                     │   │
│  │  ┌──────────────────────────────────────────────────────────────┐  │   │
│  │  │  NC Detector (nc_detect.py)                                   │  │   │
│  │  │  Tier 1: Deterministic                                         │  │   │
│  │  │    ├─ Keyword (negation-aware pass/fail keyword scan)          │  │   │
│  │  │    ├─ Numeric (band/LT/GT comparison with regex extraction)    │  │   │
│  │  │    └─ Pattern A "N of M failed"                               │  │   │
│  │  │  Tier 2: LLM (if API key configured)                           │  │   │
│  │  │  Fallback: Unknown (honest — never guesses)                    │  │   │
│  │  └──────────────────────────┬───────────────────────────────────┘  │   │
│  │                             │                                       │   │
│  │  ┌──────────────────────────▼───────────────────────────────────┐  │   │
│  │  │  Integration Loop: on NC → emit RiskEvent → Synthesizer      │  │   │
│  │  │  Dashboard shows commissioning-sourced risks alongside agents│  │   │
│  │  └──────────────────────────────────────────────────────────────┘  │   │
│  └───────────────────────────────────────────────────────────────────┘   │
│                                                                           │
│  ┌───────────────────────────────────────────────────────────────────┐   │
│  │  LLM Client (llm.py)                                               │   │
│  │  • OpenAI-compatible (NVIDIA NIM / xAI Grok)                      │   │
│  │  • small_model for NC / mitigations, big_model optional           │   │
│  │  • Graceful degradation: template fallback when no API key        │   │
│  └───────────────────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────────────────┘
```

## Data Flow — Critical Path

```
┌────────────┐   ┌────────────┐   ┌────────────┐   ┌──────────────────┐
│ schedule   │──>│ CPM Engine │──>│ Agents     │──>│ Synthesizer      │
│ .json      │   │ (cpm.py)   │   │ (proc/wf/  │   │ (filter + rank)  │
│            │   │            │   │  wx)       │   │                  │
│ tasks[]    │   │ ES/EF/LS   │   │            │   │ on-CP or         │
│ durations  │   │ LF/float   │   │ Flag[]     │   │ slip > float?    │
│ preds[]    │   │ CP chain   │   │ predicted_ │   │  → accept + CPM  │
└────────────┘   └────────────┘   └────────────┘   │  recompute        │
                                                    │  → mitigations    │
┌────────────┐   ┌────────────┐                     └────────┬─────────┘
│ test_plan  │──>│ NC Detect  │                              │
│ .json      │   │ (keyword / │   RiskEvent[]                 │
│            │   │  numeric / │──────────────────────────────>│
│ test[]     │   │  LLM)      │                              │
│ results    │   │            │  on NC → {event_id,           │
└────────────┘   └────────────┘  linked_task_id,              │
                                  estimated_delay_days,       │
                                  summary}                    │
                                                              ▼
                                                    ┌──────────────────┐
                                                    │ Dashboard JSON   │
                                                    │ ranked_risks[]   │
                                                    │ (agent + comm.)  │
                                                    │ baseline_finish  │
                                                    │ projected_finish │
                                                    └──────────────────┘
```

## Component Inventory

| Path | Purpose |
|------|---------|
| `backend/main.py` | FastAPI app, routes, in-memory state, integration loop |
| `backend/cpm.py` | Deterministic CPM — forward/backward pass, topo sort |
| `backend/synthesizer.py` | Filter, rank, mitigate; re-runs CPM per risk |
| `backend/nc_detect.py` | Two-tier NC detection (deterministic + LLM fallback) |
| `backend/llm.py` | OpenAI-compatible LLM client (provider-agnostic) |
| `backend/models.py` | Flag, RiskEvent dataclasses |
| `backend/agents/procurement.py` | Promised-vs-required delivery date analysis |
| `backend/agents/workforce.py` | Headcount shortfall detection per trade/week |
| `backend/agents/weather.py` | Open-Meteo forecast, weather-sensitive task overlap |
| `backend/run_step4.py` | CLI smoke test for the agent → CPM → Synthesizer pipeline |
| `frontend/src/App.jsx` | Tab container (Dashboard, Commissioning, Report) |
| `frontend/src/components/Dashboard.jsx` | Risk feed + CP chain + metrics panel |
| `frontend/src/components/Commissioning.jsx` | Test console with seeded fail injection |
| `frontend/src/components/Report.jsx` | As-commissioned documentation package |
| `data/schedule.json` | 45-task CPM schedule for Mumbai DC-1 |
| `data/test_plan.json` | 22 commissioning tests with acceptance criteria |
| `data/procurement.json` | 8 procurement items (3 late-seeded) |
| `data/workforce.json` | Crew headcount + staffing needs |
| `docs/ground_truth/*.md` | Seed data hidden from the live engine |

## Key Design Decisions

1. **Honest uncertainty**: NC detector returns `is_nc=null` (Unknown) when
   neither deterministic nor LLM tier can decide. Never guesses.

2. **Offline-first**: All agents work without external APIs. Weather agent
   calls Open-Meteo (free, no key). LLM branches fall back to templates.

3. **State in process**: Demo uses in-memory dict (`app.state`). Swap for
   Redis/Postgres when state needs to survive restarts.

4. **Module integration**: Commissioning risk events enter the Synthesizer
   at the same priority as agent flags. No special treatment — same
   on-CP/float filter, same CPM recompute, same mitigation generation.

5. **Provider-agnostic LLM**: `.env` switches between NVIDIA NIM, xAI Grok,
   or any OpenAI-compatible endpoint without touching agent code.

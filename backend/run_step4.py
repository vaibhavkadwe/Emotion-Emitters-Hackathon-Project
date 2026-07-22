"""Step 4 smoke test.

Runs the three specialist agents against the seeded data, passes their
flags + a synthesized Module-B commissioning risk event into the Critical
Path Synthesizer, and prints the ranked risk feed you'd see in the
PM dashboard.

Offline-first: works without an API key by using the Synthesizer's
template fallback for mitigation generation. Designed for the demo.

Usage:
    python run_step4.py
"""
from __future__ import annotations

import json
from datetime import date
from pathlib import Path

from cpm import compute_cpm
from agents.procurement import run as procurement_run
from agents.workforce import run as workforce_run
from agents.weather import fetch_forecast, run as weather_run
from synthesizer import synthesize
from models import RiskEvent, date_from

ROOT = Path(__file__).parent
DATA = ROOT.parent / "data"

# Load all seeded data
schedule_doc = json.loads((DATA / "schedule.json").read_text())
proj = schedule_doc["project"]
schedule = schedule_doc["tasks"]
today = date_from(proj["data_today"])
project_start = date_from(proj["start_date"])

procurement = json.loads((DATA / "procurement.json").read_text())
workforce = json.loads((DATA / "workforce.json").read_text())


def banner(title: str) -> None:
    print("\n" + "=" * 78)
    print(f"  {title}")
    print("=" * 78)


# ---- Step 2: CPM ----
banner("STEP 2 — Critical-path math (deterministic, exact CPM)")
cpm, project_end_days = compute_cpm(schedule)
cp_tasks = [c["task_id"] for c in cpm if c["on_critical_path"]]
print(f"Project duration: {project_end_days} days from {project_start} -> "
      f"{date.fromordinal(project_start.toordinal() + project_end_days)}")
print(f"Critical path tasks ({len(cp_tasks)}): {cp_tasks}")
cpm_by_id = {c["task_id"]: c for c in cpm}

# ---- Step 3: specialist agents ----
banner("STEP 3 — Specialist agents raise flags")

proc_flags = procurement_run(
    procurement["items"], schedule, today, procurement.get("risk_model")
)
print(f"[procurement]  {len(proc_flags)} flag(s) raised")
for f in proc_flags:
    short = f.summary
    if len(short) > 90:
        short = short[:87] + "..."
    print(f"   {f.flag_id:14} {f.severity:9} -> {f.linked_task_id} | {short}")

wf_flags = workforce_run(
    workforce["crews"], workforce["staffing_needs"], schedule, project_start, today
)
print(f"[workforce]    {len(wf_flags)} flag(s) raised")
for f in wf_flags:
    short = f.summary
    if len(short) > 90:
        short = short[:87] + "..."
    print(f"   {f.flag_id:14} {f.severity:9} -> {f.linked_task_id} | {short}")

forecast = fetch_forecast(proj["latitude"], proj["longitude"], days=14)
if "_error" in forecast:
    print(f"[weather]      forecast unavailable ({forecast['_error']}); skipping")
    wx_flags: list = []
else:
    wx_flags = weather_run(schedule, cpm_by_id, proj, today, forecast=forecast)
    print(f"[weather]      {len(wx_flags)} flag(s) raised")
    for f in wx_flags:
        short = f.summary
        if len(short) > 90:
            short = short[:87] + "..."
        print(f"   {f.flag_id:14} {f.severity:9} -> {f.linked_task_id} | {short}")

raw_flags = proc_flags + wf_flags + wx_flags

# ---- Step 7 (preview): module-B event injected into the feed ----
# We simulate that the PM has logged a failed commissioning test (C006 in
# the plan) — the integration loop from Module B. Synthesizer treats it
# like any other risk event.
banner("STEP 4 + 7 — Critical Path Synthesizer (live integration preview)")
import json as _json
test_plan = _json.loads((DATA / "test_plan.json").read_text())
c006 = next(t for t in test_plan["tests"] if t["test_id"] == "C006")
risk_events = [
    RiskEvent(
        event_id="RE-C006",
        source_test_id="C006",
        linked_task_id=c006["linked_task_id"],
        estimated_delay_days=2,  # default for a power test rework + retest
        summary=f"Failed test: {c006['name']}",
        detail=(
            "Generator Load Bank Test tripped at 2h40m — fuel filter "
            "restriction alarm. 2-day rework + retest cycle emitted to "
            "the critical-path synthesizer."
        ),
        raised_at=today.isoformat(),
    )
]

ranked, stats = synthesize(raw_flags, schedule, cpm, project_start, risk_events)
print(f"Baseline finish: {stats['baseline_finish']}")
print(f"Flags accepted (on-CP or slip>float): {stats['accepted']}")
print(f"Flags discarded (off-CP, slip<=float): {stats['discarded']}")
print()
if not ranked:
    print("(no qualifying critical-path risks)")
for i, f in enumerate(ranked, 1):
    print(f"#{i} [{f['severity'].upper():8}] {f['source']:13} {f['flag_id']}")
    print(f"   Task:      {f['linked_task_id']} {f['linked_task_name']}")
    print(f"   On CP:     {f['on_critical_path']}    Float: {f['task_total_float']}d")
    print(f"   Reason:    {f['accepted_reason']}")
    print(f"   Baseline:  {f['baseline_finish']}")
    print(f"   Projected: {f['projected_finish']}    +{f['days_added_to_finish']}d to finish")
    print(f"   Summary:   {f['summary']}")
    if f['mitigations']:
        for j, m in enumerate(f['mitigations'], 1):
            print(f"   Mitigation #{j} [{m['label']}]")
            print(f"      {m['description']}")
            print(f"      saves {m['estimated_days_saved']}d  cost ${m['estimated_cost_usd']:,}  | {m['tradeoff']}")
    print()

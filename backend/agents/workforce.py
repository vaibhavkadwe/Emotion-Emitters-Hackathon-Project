"""Workforce Risk Agent.

Compares `headcount_planned` (per trade, per week) against the
`headcount_required` of any staffing-need entry that overlaps that week.

If a shortfall exists AND any task in the affected trade's week window is on
the CP, raise a flag. (CP-awareness is done in the Synthesizer, but the agent
records which task windows it touched so the Synthesizer can correlate.)
"""
from __future__ import annotations

from datetime import date
from typing import Iterable

from models import Flag


def _week_of(project_start: date, week_index_1based: int) -> tuple[date, date]:
    """Return (start, end) date for project-week N (week 1 starts at project_start)."""
    start = date.fromordinal(project_start.toordinal() + (week_index_1based - 1) * 7)
    end = date.fromordinal(start.toordinal() + 6)
    return start, end


def run(crews: dict, staffing_needs: list[dict], schedule: list[dict], project_start: date, today: date) -> list[Flag]:
    by_task = {t["id"]: t for t in schedule}
    # Bucket staffing needs by trade, indexed by project-week.
    # For each week with a shortfall, find the highest-priority (longest remaining) task
    # and flag it. We don't filter for CP here — Synthesizer does that.
    flags: list[Flag] = []

    # group staffing needs by (trade, week)
    by_tw: dict[tuple[str, int], list[dict]] = {}
    for need in staffing_needs:
        if need["task_id"] not in by_task:
            continue
        for w in need.get("window_weeks", []):
            by_tw.setdefault((need["trade"], w), []).append(need)

    for (trade, week), needs in by_tw.items():
        planned = crews.get(trade, {}).get("headcount_planned", [])
        if week < 1 or week > len(planned):
            continue
        headcount = planned[week - 1]
        max_required = max(n["headcount_required"] for n in needs)
        shortfall = max_required - headcount
        if shortfall <= 0:
            continue
        # Pick the task with the most remaining duration in the window — heuristic
        # for "this is the task at risk if we don't backfill."
        victim = max(needs, key=lambda n: by_task[n["task_id"]]["duration_days"])
        task = by_task[victim["task_id"]]
        week_start, week_end = _week_of(project_start, week)
        flags.append(Flag(
            flag_id=f"F-WORK-{trade[:3].upper()}-W{week:02d}",
            source="workforce",
            severity="high" if shortfall >= 5 else "medium",
            linked_task_id=task["id"],
            summary=f"{trade} crew short by {shortfall} in week {week} ({week_start}..{week_end})",
            detail=(
                f"Planned {headcount} {trade}s vs {max_required} required. "
                f"Linked to {task['id']} {task['name']} (and "
                f"{len(needs)-1} other task(s) in same week). "
                f"Synthesizer will determine whether the shortfall touches the critical path."
            ),
            predicted_slip_days=max(1, shortfall // 4),
            predicted_lead_time_days=max(0, (week_start - today).days),
            raised_at=today.isoformat(),
            evidence={
                "trade": trade,
                "week": week,
                "headcount_planned": headcount,
                "headcount_required": max_required,
                "shortfall": shortfall,
                "tasks_affected": [n["task_id"] for n in needs],
            },
        ))
    return flags



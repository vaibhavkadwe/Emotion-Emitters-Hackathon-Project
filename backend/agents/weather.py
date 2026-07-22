"""Weather Risk Agent.

Pulls a real forecast from Open-Meteo (free, no key) for the project
location. Flags weather-sensitive outdoor tasks whose scheduled window
overlaps an adverse-forecast day.

Adverse threshold: precipitation ≥ 10 mm in a day, OR wind gusts ≥ 50 km/h.
This is a city-level weather risk, not a hyperlocal microclimate.
"""
from __future__ import annotations

from datetime import date, timedelta
from typing import Iterable

import httpx

from models import Flag


OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast"

# We compute a project's calendar by laying out tasks from start_date.
# This duplicates CPM date math but keeps the agent decoupled.
def _task_date_window(task: dict, start_date: date, es: int) -> tuple[date, date]:
    s = date.fromordinal(start_date.toordinal() + es)
    e = date.fromordinal(s.toordinal() + task["duration_days"] - 1)
    return s, e


def fetch_forecast(lat: float, lon: float, days: int = 14) -> dict[str, dict]:
    """Call Open-Meteo. Returns {iso_date: {precip_mm, wind_gust_kmh, ...}}."""
    params = {
        "latitude": lat,
        "longitude": lon,
        "daily": "precipitation_sum,wind_gusts_10m_max",
        "forecast_days": days,
        "timezone": "Asia/Kolkata",
    }
    try:
        r = httpx.get(OPEN_METEO_URL, params=params, timeout=10.0)
        r.raise_for_status()
    except Exception as e:
        # On network failure, return a safe empty forecast — agents should not crash on it.
        return {"_error": str(e)}
    data = r.json()
    out: dict[str, dict] = {}
    days_list = data.get("daily", {}).get("time", [])
    precip = data.get("daily", {}).get("precipitation_sum", [])
    wind = data.get("daily", {}).get("wind_gusts_10m_max", [])
    for i, d in enumerate(days_list):
        out[d] = {
            "precip_mm": precip[i] if i < len(precip) else 0,
            "wind_gust_kmh": wind[i] if i < len(wind) else 0,
        }
    return out


ADVERSE_PRECIP_MM = 10.0
ADVERSE_WIND_KMH = 50.0


def run(
    schedule: list[dict],
    cpm_by_task: dict[str, dict],
    project: dict,
    today: date,
    forecast: dict[str, dict] | None = None,
) -> list[Flag]:
    lat, lon = project["latitude"], project["longitude"]
    start = date.fromisoformat(project["start_date"])
    if forecast is None:
        forecast = fetch_forecast(lat, lon, days=14)
    if "_error" in forecast:
        return []

    flags: list[Flag] = []
    by_id = {t["id"]: t for t in schedule}
    for task in schedule:
        if not task.get("weather_sensitive") or not task.get("outdoor"):
            continue
        cpm = cpm_by_task.get(task["id"])
        if not cpm:
            continue
        es, ef = cpm["es"], cpm["ef"]
        win_start, win_end = _task_date_window(task, start, es)
        # check forecast days in window (cap to forecast horizon)
        horizon_end = today + timedelta(days=14)
        adverse_days: list[str] = []
        max_precip = 0.0
        max_wind = 0.0
        d = max(win_start, today)
        while d <= min(win_end, horizon_end):
            dstr = d.isoformat()
            if dstr in forecast:
                p = forecast[dstr]["precip_mm"]
                w = forecast[dstr]["wind_gust_kmh"]
                if p >= ADVERSE_PRECIP_MM or w >= ADVERSE_WIND_KMH:
                    adverse_days.append(dstr)
                max_precip = max(max_precip, p or 0)
                max_wind = max(max_wind, w or 0)
            d = date.fromordinal(d.toordinal() + 1)
        if not adverse_days:
            continue
        flags.append(Flag(
            flag_id=f"F-WX-{task['id']}",
            source="weather",
            severity="high" if max_precip >= 25 or max_wind >= 70 else "medium",
            linked_task_id=task["id"],
            summary=(
                f"Adverse forecast ({len(adverse_days)}d) overlaps {task['name']} "
                f"({win_start}..{win_end})"
            ),
            detail=(
                f"Forecast precip peak {max_precip:.1f}mm, wind gust peak {max_wind:.0f}km/h. "
                f"Adverse days: {', '.join(adverse_days)}. "
                f"Outdoor weather-sensitive task. Synthesizer will check critical path impact."
            ),
            predicted_slip_days=max(1, len(adverse_days) // 2),
            predicted_lead_time_days=max(0, (win_start - today).days),
            raised_at=today.isoformat(),
            evidence={
                "adverse_days": adverse_days,
                "max_precip_mm": max_precip,
                "max_wind_kmh": max_wind,
                "task_window": [win_start.isoformat(), win_end.isoformat()],
            },
        ))
    return flags

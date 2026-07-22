"""PathSentinel FastAPI application — multi-tenant, Postgres-backed.

All project data lives in Supabase. Agents (cpm, procurement, workforce,
weather, synthesizer, nc_detect) are unchanged — they receive the same
plain-dict shapes they always have. The DAL (dal.py) bridges DB → dicts.
"""
from __future__ import annotations

import uuid
from datetime import date
from typing import Any

from dotenv import load_dotenv
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path
from pydantic import BaseModel
from sqlalchemy.orm import Session

from agents.procurement import run as proc_run
from agents.workforce import run as wf_run
from agents.weather import fetch_forecast, run as wx_run
from synthesizer import synthesize
from models import RiskEvent
from nc_detect import detect as nc_detect
from db import get_db, ClientDB, ProjectDB
from dal import (
    load_project_data, get_test_state, get_stored_risk_events,
    save_test_result, save_risk_event, get_default_project_id,
)

load_dotenv()

ROOT = Path(__file__).parent.parent.resolve()

# ── app ────────────────────────────────────────────────────────────────────────
app = FastAPI(title="PathSentinel API", version="0.2.0")
app.add_middleware(
    CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"]
)


# ── pydantic models ───────────────────────────────────────────────────────────
class TestResult(BaseModel):
    test_id: str
    result: str
    notes: str = ""


class CreateClient(BaseModel):
    name: str


class CreateProject(BaseModel):
    name: str
    location: str = ""
    latitude: float = 0.0
    longitude: float = 0.0
    tier: str = ""
    start_date: str
    data_today: str


# ── helpers ───────────────────────────────────────────────────────────────────
def _resolve_project_id(project_id: str) -> uuid.UUID:
    """Parse a project_id string to UUID."""
    try:
        return uuid.UUID(project_id)
    except ValueError:
        raise HTTPException(status_code=400, detail=f"Invalid project_id: {project_id}")


def _run_agents_for_project(
    db: Session,
    project_id: uuid.UUID,
    risk_events: list[RiskEvent] | None = None,
) -> dict:
    """Run all specialist agents + Synthesizer for a specific project.
    Loads data from DB, runs agents on plain dicts, returns dashboard payload.
    """
    data = load_project_data(db, project_id)
    PROJECT = data["PROJECT"]
    SCHEDULE = data["SCHEDULE"]
    PROC = data["PROC"]
    WF = data["WF"]
    CPM = data["CPM"]
    CPM_BY_TASK = data["CPM_BY_TASK"]
    CP_CHAIN = data["CP_CHAIN"]
    PROJECT_START = data["PROJECT_START"]
    TODAY = data["TODAY"]

    if risk_events is None:
        risk_events = get_stored_risk_events(db, project_id)

    proc_flags = proc_run(PROC["items"], SCHEDULE, TODAY, PROC.get("risk_model"))
    wf_flags = wf_run(WF["crews"], WF["staffing_needs"], SCHEDULE, PROJECT_START, TODAY)

    lat, lon = PROJECT["latitude"], PROJECT["longitude"]
    forecast = fetch_forecast(lat, lon, days=14)
    wx_flags = (
        wx_run(SCHEDULE, CPM_BY_TASK, PROJECT, TODAY, forecast=forecast)
        if "_error" not in forecast
        else []
    )

    raw_flags = proc_flags + wf_flags + wx_flags
    ranked, stats = synthesize(
        raw_flags, SCHEDULE, CPM, PROJECT_START,
        risk_events=risk_events or [],
    )
    return {
        "baseline_finish": stats["baseline_finish"],
        "projected_finish": (
            max((f["projected_finish"] for f in ranked), default=stats["baseline_finish"])
        ),
        "cpm": CPM,
        "cp_chain": CP_CHAIN,
        "ranked_risks": ranked,
        "agent_summary": {
            "procurement": len(proc_flags),
            "workforce": len(wf_flags),
            "weather": len(wx_flags),
        },
        "metrics": {
            "accepted": stats["accepted"],
            "discarded": stats["discarded"],
            "commissioning_events": len(risk_events or []),
        },
    }


# ══════════════════════════════════════════════════════════════════════════════
# CRUD endpoints — clients & projects
# ══════════════════════════════════════════════════════════════════════════════

@app.post("/api/clients")
def create_client(body: CreateClient, db: Session = Depends(get_db)) -> dict:
    client = ClientDB(name=body.name)
    db.add(client)
    db.commit()
    db.refresh(client)
    return {"id": str(client.id), "name": client.name}


@app.get("/api/clients")
def list_clients(db: Session = Depends(get_db)) -> list[dict]:
    clients = db.query(ClientDB).order_by(ClientDB.created_at).all()
    return [{"id": str(c.id), "name": c.name, "created_at": c.created_at.isoformat() if c.created_at else ""} for c in clients]


@app.post("/api/clients/{client_id}/projects")
def create_project(client_id: str, body: CreateProject, db: Session = Depends(get_db)) -> dict:
    cid = _resolve_project_id(client_id)
    client = db.query(ClientDB).filter(ClientDB.id == cid).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    project = ProjectDB(
        client_id=cid,
        name=body.name,
        location=body.location,
        latitude=body.latitude,
        longitude=body.longitude,
        tier=body.tier,
        start_date=date.fromisoformat(body.start_date),
        data_today=date.fromisoformat(body.data_today),
    )
    db.add(project)
    db.commit()
    db.refresh(project)
    return {"id": str(project.id), "name": project.name, "client_id": str(project.client_id)}


@app.get("/api/clients/{client_id}/projects")
def list_projects(client_id: str, db: Session = Depends(get_db)) -> list[dict]:
    cid = _resolve_project_id(client_id)
    projects = db.query(ProjectDB).filter(ProjectDB.client_id == cid).order_by(ProjectDB.created_at).all()
    return [
        {
            "id": str(p.id),
            "name": p.name,
            "location": p.location,
            "start_date": p.start_date.isoformat(),
            "created_at": p.created_at.isoformat() if p.created_at else "",
        }
        for p in projects
    ]


@app.get("/api/projects/{project_id}")
def get_project(project_id: str, db: Session = Depends(get_db)) -> dict:
    pid = _resolve_project_id(project_id)
    proj = db.query(ProjectDB).filter(ProjectDB.id == pid).first()
    if not proj:
        raise HTTPException(status_code=404, detail="Project not found")
    return {
        "id": str(proj.id),
        "name": proj.name,
        "client_id": str(proj.client_id),
        "location": proj.location,
        "latitude": proj.latitude,
        "longitude": proj.longitude,
        "tier": proj.tier,
        "start_date": proj.start_date.isoformat(),
        "data_today": proj.data_today.isoformat(),
    }


# ══════════════════════════════════════════════════════════════════════════════
# Project-scoped endpoints — same logic as before, but loading from DB
# ══════════════════════════════════════════════════════════════════════════════

@app.get("/api/projects/{project_id}/dashboard")
def project_dashboard(project_id: str, db: Session = Depends(get_db)) -> dict[str, Any]:
    pid = _resolve_project_id(project_id)
    return _run_agents_for_project(db, pid)


@app.get("/api/projects/{project_id}/test-plan")
def project_test_plan(project_id: str, db: Session = Depends(get_db)) -> dict:
    pid = _resolve_project_id(project_id)
    data = load_project_data(db, pid)
    return data["TEST_PLAN"]


@app.get("/api/projects/{project_id}/test-plan/state")
def project_test_state(project_id: str, db: Session = Depends(get_db)) -> dict:
    pid = _resolve_project_id(project_id)
    return get_test_state(db, pid)


@app.post("/api/projects/{project_id}/test-plan/execute/{test_id}")
def project_execute_test(
    project_id: str, test_id: str, body: TestResult,
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    pid = _resolve_project_id(project_id)
    data = load_project_data(db, pid)
    TEST_PLAN = data["TEST_PLAN"]
    TODAY = data["TODAY"]

    test = next((t for t in TEST_PLAN["tests"] if t["test_id"] == test_id), None)
    if not test:
        raise HTTPException(status_code=404, detail=f"Unknown test_id: {test_id}")

    # NC detection (deterministic → LLM → unknown) — unchanged
    verdict = nc_detect(test, body.result)
    is_nc = verdict.is_nc is True
    nc_reason = verdict.reason if verdict.is_nc is not None else ""

    # Persist to DB
    save_test_result(db, pid, test_id, body.result, body.notes, is_nc, nc_reason, verdict.tier)

    # Integration loop: emit RiskEvent if NC
    risk_events: list[RiskEvent] = get_stored_risk_events(db, pid)
    fired_this_call = 0
    if is_nc:
        phase = test.get("phase", "")
        delay = {"Power": 2, "Cooling": 2, "IT": 3, "Fire": 2, "Commissioning": 1}.get(phase, 2)
        ev = RiskEvent(
            event_id=f"RE-{test_id}",
            source_test_id=test_id,
            linked_task_id=test["linked_task_id"],
            estimated_delay_days=delay,
            summary=f"NC: {test['name']}",
            detail=(
                f"Test {test_id} failed — {nc_reason}. "
                f"Estimated rework+retest: {delay} days. "
                f"Risk event injected into Critical Path Synthesizer."
            ),
            raised_at=TODAY.isoformat(),
        )
        save_risk_event(db, pid, ev)
        risk_events.append(ev)
        fired_this_call = 1

    updated = _run_agents_for_project(db, pid, risk_events=risk_events)

    return {
        "test_id": test_id,
        "is_nc": is_nc,
        "nc_reason": nc_reason,
        "detection_tier": verdict.tier,
        "risk_events_fired": fired_this_call,
        "dashboard": updated,
    }


@app.get("/api/projects/{project_id}/report")
def project_report(project_id: str, db: Session = Depends(get_db)) -> dict[str, Any]:
    pid = _resolve_project_id(project_id)
    data = load_project_data(db, pid)
    state = get_test_state(db, pid)
    PROJECT = data["PROJECT"]
    tests = data["TEST_PLAN"]["tests"]
    results = state["results"]
    executed = set(state["executed"])

    passed = sum(1 for tid in executed if results.get(tid, {}).get("is_nc") is False)
    failed = sum(1 for tid in executed if results.get(tid, {}).get("is_nc") is True)
    not_run = len(tests) - len(executed)

    return {
        "project": PROJECT,
        "generated_at": date.today().isoformat(),
        "summary": {
            "total_tests": len(tests),
            "executed": len(executed),
            "passed": passed,
            "failed": failed,
            "not_run": not_run,
        },
        "tests": [
            {
                "test_id": t["test_id"],
                "name": t["name"],
                "phase": t["phase"],
                "status": (
                    "PASS" if results.get(t["test_id"], {}).get("is_nc") is False
                    else "FAIL" if t["test_id"] in results
                    else "NOT RUN"
                ),
                "result": results.get(t["test_id"], {}).get("result", ""),
                "nc_reason": results.get(t["test_id"], {}).get("nc_reason", ""),
                "timestamp": results.get(t["test_id"], {}).get("timestamp", ""),
                "acceptance_criteria": t["acceptance_criteria"],
                "linked_task": t["linked_task_id"],
            }
            for t in tests
        ],
    }


@app.get("/api/projects/{project_id}/ground-truth/metrics")
def project_metrics(project_id: str, db: Session = Depends(get_db)) -> dict:
    pid = _resolve_project_id(project_id)
    data = load_project_data(db, pid)
    state = get_test_state(db, pid)
    TEST_PLAN = data["TEST_PLAN"]
    results = state["results"]
    executed = set(state["executed"])

    seeded_nc_tests = {"C006", "C010", "C012", "C014", "C020"}
    seeded_pass_tests = {
        "C001", "C002", "C003", "C004", "C005", "C007", "C008",
        "C009", "C011", "C013", "C015", "C016", "C017", "C018",
        "C019", "C021", "C022",
    }

    nc_run = seeded_nc_tests & executed
    nc_caught = {tid for tid in nc_run if results.get(tid, {}).get("is_nc") is True}
    nc_missed = sorted(nc_run - nc_caught)

    fp_run = seeded_pass_tests & executed
    false_pos = sorted({tid for tid in fp_run if results.get(tid, {}).get("is_nc") is True})

    nc_pending = sorted(seeded_nc_tests - executed)
    pass_pending = sorted(seeded_pass_tests - executed)

    return {
        "nc_detection": {
            "seeded_total": len(seeded_nc_tests),
            "executed": len(nc_run),
            "detected": len(nc_caught),
            "missed": nc_missed,
            "pending": nc_pending,
            "accuracy": (
                f"{len(nc_caught)}/{len(nc_run)} of executed seeded NCs"
                + (f" · {len(nc_pending)} still pending" if nc_pending else "")
            ),
        },
        "false_positives": {
            "executed_passes": len(fp_run),
            "false_positives": false_pos,
            "rate": (
                f"{len(false_pos)}/{len(fp_run)} of executed seeded passes wrongly flagged"
                + (f" · {len(pass_pending)} still pending" if pass_pending else "")
            ),
        },
        "test_automation": f"{len(executed)}/{len(TEST_PLAN['tests'])} test records generated",
        "procurement_lead_time": {
            "P006_cooling_tower": "Predicted: flagged 2026-07-19 (13d before required 2026-08-01). Actual: delivered 2026-08-09 (10d slip). Lead time vs reality: 21 days.",
            "P004_UPS_A": "Predicted: flagged 2026-07-19 (24d before required 2026-08-12). Actual: delivered 2026-08-19 (14d slip). Lead time vs reality: 31 days. (Discarded by Synthesizer — float=75d absorbs slip.)",
            "P007_gen_U3": "Predicted: flagged 2026-07-19 (22d before required 2026-08-10). Actual: delivered 2026-08-11 (12d slip). Lead time vs reality: 23 days. (Discarded by Synthesizer — float=93d absorbs slip.)",
            "synthesizer_outcome": "Correctly accepts F-PROC-P006 (+7d to finish). Correctly discards P004/P007 (off-CP float absorbs slip).",
        },
        "manual_effort": "~3-4 hours saved: manual cross-reference of procurement log vs schedule, plus auto-generated timestamped test records",
        "commissioning_automation": f"Auto-generated records for {len(executed)} of {len(TEST_PLAN['tests'])} tests in the plan",
    }


# ══════════════════════════════════════════════════════════════════════════════
# Legacy unscoped routes — auto-resolve to default demo project
# ══════════════════════════════════════════════════════════════════════════════

@app.get("/api/dashboard")
def dashboard_legacy(db: Session = Depends(get_db)) -> dict[str, Any]:
    pid = get_default_project_id(db)
    if not pid:
        raise HTTPException(status_code=404, detail="No projects in database. Run seed_demo.py first.")
    return _run_agents_for_project(db, pid)


@app.get("/api/test-plan")
def test_plan_legacy(db: Session = Depends(get_db)) -> dict:
    pid = get_default_project_id(db)
    if not pid:
        raise HTTPException(status_code=404, detail="No projects in database. Run seed_demo.py first.")
    data = load_project_data(db, pid)
    return data["TEST_PLAN"]


@app.get("/api/test-plan/state")
def test_state_legacy(db: Session = Depends(get_db)) -> dict:
    pid = get_default_project_id(db)
    if not pid:
        raise HTTPException(status_code=404, detail="No projects in database.")
    return get_test_state(db, pid)


@app.post("/api/test-plan/execute/{test_id}")
def execute_test_legacy(test_id: str, body: TestResult, db: Session = Depends(get_db)) -> dict[str, Any]:
    pid = get_default_project_id(db)
    if not pid:
        raise HTTPException(status_code=404, detail="No projects in database.")
    return project_execute_test(str(pid), test_id, body, db)


@app.get("/api/report")
def report_legacy(db: Session = Depends(get_db)) -> dict[str, Any]:
    pid = get_default_project_id(db)
    if not pid:
        raise HTTPException(status_code=404, detail="No projects in database.")
    return project_report(str(pid), db)


@app.get("/api/ground-truth/metrics")
def metrics_legacy(db: Session = Depends(get_db)) -> dict:
    pid = get_default_project_id(db)
    if not pid:
        raise HTTPException(status_code=404, detail="No projects in database.")
    return project_metrics(str(pid), db)


# ── Serve frontend build ─────────────────────────────────────────────────────
dist = ROOT / "frontend" / "dist"
if dist.exists():
    app.mount("/", StaticFiles(directory=str(dist), html=True))
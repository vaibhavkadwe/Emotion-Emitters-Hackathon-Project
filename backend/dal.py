"""Data Access Layer — bridges Postgres rows to in-memory dicts/dataclasses.

The agents (cpm.py, synthesizer.py, nc_detect.py, procurement, workforce,
weather) operate on plain Python dicts and dataclasses from models.py.
This module loads a project's data from the DB into those exact same shapes,
so agents remain completely untouched.
"""
from __future__ import annotations

import uuid
from datetime import date
from typing import Any

from sqlalchemy.orm import Session

from db import (
    ClientDB, ProjectDB, TaskDB, ProcurementItemDB, WorkforceDataDB,
    TestPlanItemDB, TestResultDB, RiskEventDB,
)
from cpm import compute_cpm, build_critical_path_chain
from models import RiskEvent


# ── Project data loading ─────────────────────────────────────────────────────

def load_project_data(db: Session, project_id: uuid.UUID) -> dict[str, Any]:
    """Load all data for a project and return the same shapes as the old
    module-level globals in main.py.

    Returns a dict with keys:
        PROJECT, SCHEDULE, PROC, WF, TEST_PLAN,
        CPM, CPM_BY_TASK, CP_CHAIN, PROJECT_START, TODAY, PROJECT_END_DAYS
    """
    proj = db.query(ProjectDB).filter(ProjectDB.id == project_id).first()
    if not proj:
        raise ValueError(f"Project {project_id} not found")

    # PROJECT dict — same shape as schedule.json["project"]
    PROJECT = {
        "name": proj.name,
        "location": proj.location or "",
        "latitude": proj.latitude,
        "longitude": proj.longitude,
        "tier": proj.tier or "",
        "start_date": proj.start_date.isoformat(),
        "data_today": proj.data_today.isoformat(),
    }
    PROJECT_START = proj.start_date
    TODAY = proj.data_today

    # SCHEDULE — list of task dicts, same shape as schedule.json["tasks"]
    task_rows = db.query(TaskDB).filter(TaskDB.project_id == project_id).all()
    SCHEDULE = []
    for t in task_rows:
        SCHEDULE.append({
            "id": t.task_id,
            "name": t.name,
            "phase": t.phase or "",
            "duration_days": t.duration_days,
            "predecessors": list(t.predecessors or []),
            "crew_trade": t.crew_trade or "",
            "weather_sensitive": bool(t.weather_sensitive),
            "outdoor": bool(t.outdoor),
            "linked_equipment": list(t.linked_equipment or []),
            "required_by_date": t.required_by_date.isoformat() if t.required_by_date else None,
        })

    # CPM computation (deterministic — same as before)
    CPM, PROJECT_END_DAYS = compute_cpm(SCHEDULE)
    CPM_BY_TASK = {c["task_id"]: c for c in CPM}
    CP_CHAIN = build_critical_path_chain(SCHEDULE, CPM)

    # PROC — same shape as procurement.json
    proc_rows = db.query(ProcurementItemDB).filter(
        ProcurementItemDB.project_id == project_id
    ).all()
    proc_items = []
    for p in proc_rows:
        proc_items.append({
            "item_id": p.item_id,
            "equipment": p.equipment,
            "vendor": p.vendor or "",
            "order_date": p.order_date.isoformat() if p.order_date else "",
            "contracted_lead_time_days": p.contracted_lead_time_days or 0,
            "promised_delivery_date": p.promised_delivery_date.isoformat() if p.promised_delivery_date else "",
            "linked_task_id": p.linked_task_id or "",
        })
    PROC = {"items": proc_items}

    # WF — same shape as workforce.json
    wf_row = db.query(WorkforceDataDB).filter(
        WorkforceDataDB.project_id == project_id
    ).first()
    if wf_row:
        WF = {"crews": wf_row.crews, "staffing_needs": wf_row.staffing_needs}
    else:
        WF = {"crews": {}, "staffing_needs": []}

    # TEST_PLAN — same shape as test_plan.json
    tp_rows = db.query(TestPlanItemDB).filter(
        TestPlanItemDB.project_id == project_id
    ).all()
    tests = []
    for tp in tp_rows:
        tests.append({
            "test_id": tp.test_id,
            "name": tp.name,
            "phase": tp.phase or "",
            "standard_reference": tp.standard_reference or "",
            "linked_task_id": tp.linked_task_id or "",
            "duration_hours": tp.duration_hours or 0,
            "criteria_type": tp.criteria_type or "pass_fail",
            "acceptance_criteria": tp.acceptance_criteria or "",
        })
    TEST_PLAN = {"tests": tests}

    return {
        "PROJECT": PROJECT,
        "SCHEDULE": SCHEDULE,
        "PROC": PROC,
        "WF": WF,
        "TEST_PLAN": TEST_PLAN,
        "CPM": CPM,
        "CPM_BY_TASK": CPM_BY_TASK,
        "CP_CHAIN": CP_CHAIN,
        "PROJECT_START": PROJECT_START,
        "TODAY": TODAY,
        "PROJECT_END_DAYS": PROJECT_END_DAYS,
    }


# ── Test state (replaces in-memory dict) ─────────────────────────────────────

def get_test_state(db: Session, project_id: uuid.UUID) -> dict:
    """Return the same shape as the old app.state.test_state dict:
    {"results": {test_id: {...}}, "executed": [...], "risk_events": [...]}
    """
    tr_rows = db.query(TestResultDB).filter(
        TestResultDB.project_id == project_id
    ).all()
    re_rows = db.query(RiskEventDB).filter(
        RiskEventDB.project_id == project_id
    ).all()

    results = {}
    executed = []
    for tr in tr_rows:
        results[tr.test_id] = {
            "result": tr.result,
            "notes": tr.notes or "",
            "timestamp": tr.logged_at.date().isoformat() if tr.logged_at else date.today().isoformat(),
            "is_nc": tr.is_nc,
            "nc_reason": tr.nc_reason or "",
            "detection_tier": tr.detection_tier or "unknown",
        }
        executed.append(tr.test_id)

    risk_events = []
    for re_row in re_rows:
        risk_events.append({
            "event_id": re_row.event_id,
            "source_test_id": re_row.source_test_id,
            "linked_task_id": re_row.linked_task_id,
            "estimated_delay_days": re_row.estimated_delay_days,
            "summary": re_row.summary,
            "detail": re_row.detail or "",
            "raised_at": re_row.raised_at.isoformat() if re_row.raised_at else "",
        })

    return {"results": results, "executed": executed, "risk_events": risk_events}


def get_stored_risk_events(db: Session, project_id: uuid.UUID) -> list[RiskEvent]:
    """Load risk events as RiskEvent dataclass instances (for the Synthesizer)."""
    re_rows = db.query(RiskEventDB).filter(
        RiskEventDB.project_id == project_id
    ).all()
    return [
        RiskEvent(
            event_id=r.event_id,
            source_test_id=r.source_test_id,
            linked_task_id=r.linked_task_id,
            estimated_delay_days=r.estimated_delay_days,
            summary=r.summary,
            detail=r.detail or "",
            raised_at=r.raised_at.isoformat() if r.raised_at else "",
        )
        for r in re_rows
    ]


# ── Write operations ─────────────────────────────────────────────────────────

def save_test_result(
    db: Session,
    project_id: uuid.UUID,
    test_id: str,
    result: str,
    notes: str,
    is_nc: bool | None,
    nc_reason: str,
    detection_tier: str,
) -> None:
    """Upsert a test result row."""
    existing = db.query(TestResultDB).filter(
        TestResultDB.project_id == project_id,
        TestResultDB.test_id == test_id,
    ).first()
    if existing:
        existing.result = result
        existing.notes = notes
        existing.is_nc = is_nc
        existing.nc_reason = nc_reason
        existing.detection_tier = detection_tier
    else:
        db.add(TestResultDB(
            project_id=project_id,
            test_id=test_id,
            result=result,
            notes=notes,
            is_nc=is_nc,
            nc_reason=nc_reason,
            detection_tier=detection_tier,
        ))
    db.commit()


def save_risk_event(db: Session, project_id: uuid.UUID, ev: RiskEvent) -> None:
    """Upsert a risk event by event_id (idempotent)."""
    existing = db.query(RiskEventDB).filter(
        RiskEventDB.project_id == project_id,
        RiskEventDB.event_id == ev.event_id,
    ).first()
    if existing:
        return  # already stored — don't double-count
    db.add(RiskEventDB(
        project_id=project_id,
        event_id=ev.event_id,
        source_test_id=ev.source_test_id,
        linked_task_id=ev.linked_task_id,
        estimated_delay_days=ev.estimated_delay_days,
        summary=ev.summary,
        detail=ev.detail,
        raised_at=date.fromisoformat(ev.raised_at) if ev.raised_at else None,
    ))
    db.commit()


# ── Default project helper ───────────────────────────────────────────────────

def get_default_project_id(db: Session) -> uuid.UUID | None:
    """Return the first project's ID (used for legacy unscoped routes)."""
    proj = db.query(ProjectDB.id).order_by(ProjectDB.created_at).first()
    return proj[0] if proj else None

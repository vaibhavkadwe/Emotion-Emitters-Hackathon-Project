"""Seed demo data from JSON files into Postgres.

Reads the 4 JSON files in data/ and creates:
  - 1 client ("Demo Corp")
  - 1 project ("Mumbai DC-1 — 30MW Tier III Hyperscale Build")
  - All tasks, procurement items, workforce data, and test plan items

Idempotent: uses ON CONFLICT DO NOTHING via ORM checks.

Usage:
    cd backend
    python seed_demo.py
"""
from __future__ import annotations

import json
import uuid
from datetime import date
from pathlib import Path

from dotenv import load_dotenv
load_dotenv(Path(__file__).parent.parent / ".env")

from db import (
    get_engine, get_session_factory, Base,
    ClientDB, ProjectDB, TaskDB, ProcurementItemDB,
    WorkforceDataDB, TestPlanItemDB,
)

ROOT = Path(__file__).parent.parent.resolve()
DATA = ROOT / "data"


def seed():
    engine = get_engine()
    # Create tables if they don't exist
    Base.metadata.create_all(bind=engine)

    SessionLocal = get_session_factory()
    db = SessionLocal()

    try:
        # ── Check if demo client already exists ──
        existing = db.query(ClientDB).filter(ClientDB.name == "Demo Corp").first()
        if existing:
            # Find the project under it
            proj = db.query(ProjectDB).filter(ProjectDB.client_id == existing.id).first()
            print(f"Demo data already seeded.")
            print(f"  Client ID:  {existing.id}")
            if proj:
                print(f"  Project ID: {proj.id}")
            else:
                print(f"  (No project found — re-run after fixing)")
            return

        # ── Load JSON files ──
        schedule_doc = json.loads((DATA / "schedule.json").read_text())
        project_meta = schedule_doc["project"]
        tasks = schedule_doc["tasks"]
        procurement = json.loads((DATA / "procurement.json").read_text())
        workforce = json.loads((DATA / "workforce.json").read_text())
        test_plan = json.loads((DATA / "test_plan.json").read_text())

        # ── Create client ──
        client = ClientDB(name="Demo Corp")
        db.add(client)
        db.flush()  # get client.id
        print(f"Created client: {client.name} ({client.id})")

        # ── Create project ──
        project = ProjectDB(
            client_id=client.id,
            name=project_meta["name"],
            location=project_meta.get("location", ""),
            latitude=project_meta["latitude"],
            longitude=project_meta["longitude"],
            tier=project_meta.get("tier", ""),
            start_date=date.fromisoformat(project_meta["start_date"]),
            data_today=date.fromisoformat(project_meta["data_today"]),
        )
        db.add(project)
        db.flush()
        print(f"Created project: {project.name} ({project.id})")

        # ── Insert tasks ──
        for t in tasks:
            db.add(TaskDB(
                project_id=project.id,
                task_id=t["id"],
                name=t["name"],
                phase=t.get("phase", ""),
                duration_days=t["duration_days"],
                predecessors=t.get("predecessors", []),
                crew_trade=t.get("crew_trade", ""),
                weather_sensitive=t.get("weather_sensitive", False),
                outdoor=t.get("outdoor", False),
                linked_equipment=t.get("linked_equipment", []),
                required_by_date=(
                    date.fromisoformat(t["required_by_date"])
                    if t.get("required_by_date")
                    else None
                ),
            ))
        print(f"Inserted {len(tasks)} tasks")

        # ── Insert procurement items ──
        items = procurement["items"]
        for it in items:
            db.add(ProcurementItemDB(
                project_id=project.id,
                item_id=it["item_id"],
                equipment=it["equipment"],
                vendor=it.get("vendor", ""),
                order_date=date.fromisoformat(it["order_date"]) if it.get("order_date") else None,
                contracted_lead_time_days=it.get("contracted_lead_time_days", 0),
                promised_delivery_date=(
                    date.fromisoformat(it["promised_delivery_date"])
                    if it.get("promised_delivery_date")
                    else None
                ),
                linked_task_id=it.get("linked_task_id", ""),
            ))
        print(f"Inserted {len(items)} procurement items")

        # ── Insert workforce data (single JSONB row) ──
        db.add(WorkforceDataDB(
            project_id=project.id,
            crews=workforce["crews"],
            staffing_needs=workforce["staffing_needs"],
        ))
        print("Inserted workforce data")

        # ── Insert test plan items ──
        tests = test_plan["tests"]
        for tp in tests:
            db.add(TestPlanItemDB(
                project_id=project.id,
                test_id=tp["test_id"],
                name=tp["name"],
                phase=tp.get("phase", ""),
                standard_reference=tp.get("standard_reference", ""),
                linked_task_id=tp.get("linked_task_id", ""),
                duration_hours=tp.get("duration_hours", 0),
                criteria_type=tp.get("criteria_type", "pass_fail"),
                acceptance_criteria=tp.get("acceptance_criteria", ""),
            ))
        print(f"Inserted {len(tests)} test plan items")

        db.commit()
        print(f"\n✅ Demo data seeded successfully!")
        print(f"   Client ID:  {client.id}")
        print(f"   Project ID: {project.id}")
        print(f"\n   Add to your frontend or use this project_id in API calls:")
        print(f"   curl http://localhost:8000/api/projects/{project.id}/dashboard")

    except Exception as e:
        db.rollback()
        print(f"❌ Error seeding data: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed()

"""SQLAlchemy ORM models and database session for PathSentinel.

Maps the Postgres schema (schema.sql) to Python classes.
Agents never touch these — they keep using plain dicts from models.py.
Only main.py and dal.py interact with these ORM models.
"""
from __future__ import annotations

import os
import uuid
from datetime import date, datetime

from sqlalchemy import (
    Boolean, Column, Date, DateTime, Double, ForeignKey, Integer, String,
    Text, UniqueConstraint, create_engine, text,
)
from sqlalchemy.dialects.postgresql import ARRAY, JSONB, UUID
from sqlalchemy.orm import DeclarativeBase, Session, relationship, sessionmaker

from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.environ.get("DATABASE_URL", "")


class Base(DeclarativeBase):
    pass


# ── 1. Clients ────────────────────────────────────────────────────────────────

class ClientDB(Base):
    __tablename__ = "clients"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=text("now()"))

    projects = relationship("ProjectDB", back_populates="client", cascade="all, delete-orphan")


# ── 2. Projects ───────────────────────────────────────────────────────────────

class ProjectDB(Base):
    __tablename__ = "projects"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    client_id = Column(UUID(as_uuid=True), ForeignKey("clients.id", ondelete="CASCADE"), nullable=False)
    name = Column(Text, nullable=False)
    location = Column(Text)
    latitude = Column(Double)
    longitude = Column(Double)
    tier = Column(Text)
    start_date = Column(Date, nullable=False)
    data_today = Column(Date, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=text("now()"))

    client = relationship("ClientDB", back_populates="projects")
    tasks = relationship("TaskDB", back_populates="project", cascade="all, delete-orphan")
    procurement_items = relationship("ProcurementItemDB", back_populates="project", cascade="all, delete-orphan")
    workforce_data = relationship("WorkforceDataDB", back_populates="project", uselist=False, cascade="all, delete-orphan")
    test_plan_items = relationship("TestPlanItemDB", back_populates="project", cascade="all, delete-orphan")
    test_results = relationship("TestResultDB", back_populates="project", cascade="all, delete-orphan")
    risk_events = relationship("RiskEventDB", back_populates="project", cascade="all, delete-orphan")


# ── 3. Tasks ──────────────────────────────────────────────────────────────────

class TaskDB(Base):
    __tablename__ = "tasks"
    __table_args__ = (UniqueConstraint("project_id", "task_id"),)

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    project_id = Column(UUID(as_uuid=True), ForeignKey("projects.id", ondelete="CASCADE"), nullable=False)
    task_id = Column(Text, nullable=False)
    name = Column(Text, nullable=False)
    phase = Column(Text)
    duration_days = Column(Integer, nullable=False)
    predecessors = Column(ARRAY(Text), default=[])
    crew_trade = Column(Text)
    weather_sensitive = Column(Boolean, default=False)
    outdoor = Column(Boolean, default=False)
    linked_equipment = Column(ARRAY(Text), default=[])
    required_by_date = Column(Date)

    project = relationship("ProjectDB", back_populates="tasks")


# ── 4. Procurement Items ─────────────────────────────────────────────────────

class ProcurementItemDB(Base):
    __tablename__ = "procurement_items"
    __table_args__ = (UniqueConstraint("project_id", "item_id"),)

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    project_id = Column(UUID(as_uuid=True), ForeignKey("projects.id", ondelete="CASCADE"), nullable=False)
    item_id = Column(Text, nullable=False)
    equipment = Column(Text, nullable=False)
    vendor = Column(Text)
    order_date = Column(Date)
    contracted_lead_time_days = Column(Integer)
    promised_delivery_date = Column(Date)
    linked_task_id = Column(Text)
    seeded_actual_delivery_date = Column(Date)

    project = relationship("ProjectDB", back_populates="procurement_items")


# ── 5. Workforce Data ────────────────────────────────────────────────────────

class WorkforceDataDB(Base):
    __tablename__ = "workforce_data"
    __table_args__ = (UniqueConstraint("project_id"),)

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    project_id = Column(UUID(as_uuid=True), ForeignKey("projects.id", ondelete="CASCADE"), nullable=False)
    crews = Column(JSONB, nullable=False)
    staffing_needs = Column(JSONB, nullable=False)

    project = relationship("ProjectDB", back_populates="workforce_data")


# ── 6. Test Plan Items ───────────────────────────────────────────────────────

class TestPlanItemDB(Base):
    __tablename__ = "test_plan_items"
    __table_args__ = (UniqueConstraint("project_id", "test_id"),)

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    project_id = Column(UUID(as_uuid=True), ForeignKey("projects.id", ondelete="CASCADE"), nullable=False)
    test_id = Column(Text, nullable=False)
    name = Column(Text, nullable=False)
    phase = Column(Text)
    standard_reference = Column(Text)
    linked_task_id = Column(Text)
    duration_hours = Column(Double)
    criteria_type = Column(Text)
    acceptance_criteria = Column(Text)
    seeded_result = Column(Text)
    seeded_conformance = Column(Text)

    project = relationship("ProjectDB", back_populates="test_plan_items")


# ── 7. Test Results ──────────────────────────────────────────────────────────

class TestResultDB(Base):
    __tablename__ = "test_results"
    __table_args__ = (UniqueConstraint("project_id", "test_id"),)

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    project_id = Column(UUID(as_uuid=True), ForeignKey("projects.id", ondelete="CASCADE"), nullable=False)
    test_id = Column(Text, nullable=False)
    result = Column(Text, nullable=False)
    notes = Column(Text, default="")
    is_nc = Column(Boolean)
    nc_reason = Column(Text, default="")
    detection_tier = Column(Text, default="unknown")
    logged_at = Column(DateTime(timezone=True), server_default=text("now()"))

    project = relationship("ProjectDB", back_populates="test_results")


# ── 8. Risk Events ──────────────────────────────────────────────────────────

class RiskEventDB(Base):
    __tablename__ = "risk_events"
    __table_args__ = (UniqueConstraint("project_id", "event_id"),)

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    project_id = Column(UUID(as_uuid=True), ForeignKey("projects.id", ondelete="CASCADE"), nullable=False)
    event_id = Column(Text, nullable=False)
    source_test_id = Column(Text, nullable=False)
    linked_task_id = Column(Text, nullable=False)
    estimated_delay_days = Column(Integer, nullable=False)
    summary = Column(Text, nullable=False)
    detail = Column(Text)
    raised_at = Column(Date)

    project = relationship("ProjectDB", back_populates="risk_events")


# ── Engine & Session ─────────────────────────────────────────────────────────

def get_engine():
    """Create engine from DATABASE_URL. Called lazily."""
    url = os.environ.get("DATABASE_URL", "")
    if not url or "YOUR_PASSWORD" in url:
        raise RuntimeError(
            "DATABASE_URL is not configured. "
            "Set it in .env with your Supabase connection string."
        )
    return create_engine(url, pool_pre_ping=True, pool_size=5, max_overflow=10)


_engine = None
_SessionLocal = None


def get_session_factory():
    """Lazy singleton for the session factory."""
    global _engine, _SessionLocal
    if _SessionLocal is None:
        _engine = get_engine()
        _SessionLocal = sessionmaker(bind=_engine, autocommit=False, autoflush=False)
    return _SessionLocal


def get_db():
    """FastAPI dependency — yields a DB session, auto-closes."""
    SessionLocal = get_session_factory()
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def create_tables():
    """Create all tables (for dev/testing — in prod use schema.sql)."""
    engine = get_engine()
    Base.metadata.create_all(bind=engine)

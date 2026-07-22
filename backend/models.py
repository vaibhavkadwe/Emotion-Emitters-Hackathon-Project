"""Data models shared across agents and the API."""
from __future__ import annotations

from dataclasses import dataclass, field, asdict
from datetime import date
from typing import Any


@dataclass
class Flag:
    """A raw signal raised by a specialist agent. Not yet filtered for CP."""
    flag_id: str
    source: str            # 'procurement' | 'workforce' | 'weather'
    severity: str          # 'critical' | 'high' | 'medium' | 'low'
    linked_task_id: str
    summary: str
    detail: str
    predicted_slip_days: int
    predicted_lead_time_days: int
    raised_at: str         # ISO date
    evidence: dict[str, Any] = field(default_factory=dict)

    def to_dict(self) -> dict:
        return asdict(self)


@dataclass
class RiskEvent:
    """A commissioning-originated risk event injected into the Synthesizer."""
    event_id: str
    source_test_id: str
    linked_task_id: str
    estimated_delay_days: int
    summary: str
    detail: str
    raised_at: str

    def to_dict(self) -> dict:
        return asdict(self)


def date_from(s: str) -> date:
    return date.fromisoformat(s)


def date_to(d: date) -> str:
    return d.isoformat()

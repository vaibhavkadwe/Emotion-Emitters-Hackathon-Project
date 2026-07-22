"""Procurement Risk Agent.

For each procurement item, compare `promised_delivery_date` against the
linked task's `required_by_date`. The risk model is:

  buffer = required - promised  (days of slack between delivery and need)
  vendor_self_late = (order_date + contracted_lead_time) > promised

A flag is raised if:
  (a) buffer < buffer_thin_days  (vendor has no room to slip), OR
  (b) vendor_self_late  (vendor's own timeline is broken; they were already
      late even at the contracted lead time, OR their promised date is later
      than what the contract allows for), OR
  (c) buffer <= 0  (vendor has already missed the required date).

Lead time = required - today = "how many days before the project needed the
equipment, did we detect the risk?" The actual slip is unknown to the
live system.

Severity:
  critical: buffer <= 0 OR vendor_self_late by 7+ days
  high:     buffer < 7 days
  medium:   buffer < 14 days
"""
from __future__ import annotations

from datetime import date
from typing import Iterable

from models import Flag, date_from


def run(
    items: list[dict],
    schedule: list[dict],
    today: date,
    model: dict | None = None,
) -> list[Flag]:
    model = model or {
        "buffer_thin_days": 14,
        "buffer_zero_days": 0,
        "vendor_self_late_buffer_days": 0,
    }
    by_id = {t["id"]: t for t in schedule}
    flags: list[Flag] = []

    # dedupe by item_id: each item is anchored to the first task in
    # `linked_task_id` (comma-separated). If multiple tasks list the same
    # item, only one flag.
    for it in items:
        first_task = (it.get("linked_task_id") or "").split(",")[0].strip()
        if not first_task or first_task not in by_id:
            continue
        task = by_id[first_task]
        required_s = task.get("required_by_date")
        if not required_s:
            continue

        promised_d = date_from(it["promised_delivery_date"])
        required_d = date_from(required_s)
        order_d = date_from(it["order_date"])

        buffer = (required_d - promised_d).days
        contract_end_d = date.fromordinal(order_d.toordinal() + it["contracted_lead_time_days"])
        vendor_self_late = (contract_end_d > promised_d) and (promised_d < required_d)
        vendor_self_late_by = (promised_d - contract_end_d).days  # positive = late

        # Determine if this item raises a flag
        thin = buffer < model["buffer_thin_days"]
        missed = buffer <= model["buffer_zero_days"]
        if not (thin or missed or vendor_self_late):
            continue

        # Severity
        if missed or vendor_self_late_by >= 7:
            severity = "critical"
        elif buffer < 7:
            severity = "high"
        else:
            severity = "medium"

        # Lead time: how many days before required_by did we catch the risk
        lead_time = (required_d - today).days

        # Predicted slip: buffer-difference from a safe minimum (14d)
        predicted_slip = max(0, model["buffer_thin_days"] - buffer)

        reason_bits = []
        if missed:
            reason_bits.append(f"promised date is AFTER required date (buffer = {buffer}d)")
        elif thin:
            reason_bits.append(f"only {buffer} days of buffer between delivery and need")
        if vendor_self_late:
            reason_bits.append(
                f"vendor promised {vendor_self_late_by}d after their own contracted lead time ({contract_end_d})"
            )
        reason = "; ".join(reason_bits)

        flags.append(Flag(
            flag_id=f"F-PROC-{it['item_id']}",
            source="procurement",
            severity=severity,
            linked_task_id=first_task,
            summary=f"{it['equipment']} — {reason}",
            detail=(
                f"Vendor {it['vendor']} promised {it['promised_delivery_date']} for {it['equipment']} "
                f"({it['contracted_lead_time_days']}-day contracted lead time from {it['order_date']}). "
                f"Task {first_task} ({task['name']}) needs it by {required_s}. "
                f"Reason for flag: {reason}."
            ),
            predicted_slip_days=predicted_slip,
            predicted_lead_time_days=lead_time,
            raised_at=today.isoformat(),
            evidence={
                "item_id": it["item_id"],
                "vendor": it["vendor"],
                "order_date": it["order_date"],
                "contract_end_date": contract_end_d.isoformat(),
                "promised_delivery_date": it["promised_delivery_date"],
                "required_by_date": required_s,
                "buffer_days": buffer,
                "vendor_self_late": vendor_self_late,
                "vendor_self_late_by_days": vendor_self_late_by,
            },
        ))
    return flags

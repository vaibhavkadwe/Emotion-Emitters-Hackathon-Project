"""Deterministic Critical Path Method — forward/backward pass.

Input: schedule with tasks (id, duration_days, predecessors).
Output: for each task, ES, EF, LS, LF, total_float, on_critical_path.

This is exact CPM math, not an LLM guess. Standard textbook algorithm:
- forward pass: ES = max(EF of predecessors) or 0; EF = ES + duration
- backward pass: LF = min(LS of successors) or project_end; LS = LF - duration
- total_float = LS - ES
- critical path: tasks with total_float == 0
"""
from __future__ import annotations

from dataclasses import dataclass, asdict
from typing import Iterable


@dataclass
class Task:
    id: str
    duration_days: int
    predecessors: list[str]


@dataclass
class CPMResult:
    task_id: str
    es: int
    ef: int
    ls: int
    lf: int
    total_float: int
    on_critical_path: bool


def _topo_sort(tasks: dict[str, Task]) -> list[str]:
    """Kahn's algorithm — returns task ids in valid execution order."""
    in_deg: dict[str, int] = {tid: 0 for tid in tasks}
    successors: dict[str, list[str]] = {tid: [] for tid in tasks}
    for tid, t in tasks.items():
        for p in t.predecessors:
            successors[p].append(tid)
            in_deg[tid] += 1
    queue = [tid for tid, d in in_deg.items() if d == 0]
    order: list[str] = []
    while queue:
        queue.sort()  # deterministic for ties
        n = queue.pop(0)
        order.append(n)
        for s in successors[n]:
            in_deg[s] -= 1
            if in_deg[s] == 0:
                queue.append(s)
    if len(order) != len(tasks):
        raise ValueError("Cycle detected in task graph")
    return order


def compute_cpm(task_dicts: Iterable[dict]) -> list[dict]:
    """Run CPM on a list of task dicts {id, duration_days, predecessors}.

    Returns a list of CPMResult dicts in id-sorted order, plus project duration.
    """
    tasks: dict[str, Task] = {}
    for td in task_dicts:
        tasks[td["id"]] = Task(
            id=td["id"],
            duration_days=td["duration_days"],
            predecessors=list(td.get("predecessors", [])),
        )

    order = _topo_sort(tasks)

    # forward pass
    es: dict[str, int] = {}
    ef: dict[str, int] = {}
    for tid in order:
        t = tasks[tid]
        es[tid] = max((ef[p] for p in t.predecessors), default=0)
        ef[tid] = es[tid] + t.duration_days

    project_end = max(ef.values()) if ef else 0

    # backward pass
    lf: dict[str, int] = {}
    ls: dict[str, int] = {}
    for tid in reversed(order):
        t = tasks[tid]
        succs = [s for s, tt in tasks.items() if tid in tt.predecessors]
        lf[tid] = min((ls[s] for s in succs), default=project_end)
        ls[tid] = lf[tid] - t.duration_days

    results: list[dict] = []
    for tid in sorted(tasks):
        tf = ls[tid] - es[tid]
        results.append({
            "task_id": tid,
            "es": es[tid],
            "ef": ef[tid],
            "ls": ls[tid],
            "lf": lf[tid],
            "total_float": tf,
            "on_critical_path": tf == 0,
        })
    return results, project_end


def build_critical_path_chain(task_dicts: Iterable[dict], cpm: list[dict]) -> list[str]:
    """Walk back from the project-end task to find the critical path chain."""
    by_id = {c["task_id"]: c for c in cpm}
    # find end of project (max LF)
    end_task = max((c for c in cpm if c["on_critical_path"]), key=lambda c: c["lf"])
    tasks_by_id = {td["id"]: td for td in task_dicts}
    chain: list[str] = [end_task["task_id"]]
    cur = end_task["task_id"]
    while True:
        preds = tasks_by_id[cur]["predecessors"]
        cp_preds = [p for p in preds if by_id[p]["on_critical_path"]]
        if not cp_preds:
            break
        cur = max(cp_preds, key=lambda p: by_id[p]["ef"])
        chain.append(cur)
    return list(reversed(chain))

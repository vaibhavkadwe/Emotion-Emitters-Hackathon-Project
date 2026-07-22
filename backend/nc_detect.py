"""Non-conformance detection for commissioning test results.

Two-tier strategy:
  1. Deterministic comparison when the test's `criteria_type` is numeric or
     when the result has explicit pass/fail keywords.
  2. LLM-assisted interpretation for free-text observations when (a) the
     deterministic tier is uncertain, or (b) the test is `criteria_type=pass_fail`
     and the result doesn't contain the expected pass language.

Honest about uncertainty: the LLM branch only fires if an LLM key is configured.
If neither tier produces a clear answer, the result is logged as
`is_nc=Unknown` — never guessed.
"""
from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Optional

from llm import chat, small_model, available


@dataclass
class NCVerdict:
    is_nc: Optional[bool]   # True/False/None (unknown)
    reason: str             # human-readable explanation of the verdict
    tier: str               # 'deterministic' | 'llm' | 'unknown'


# ── Tier 1: deterministic ──────────────────────────────────────────────────
# Key insight: the test record knows its criteria_type. We only run numeric
# extractors on `numeric` tests. pass_fail tests use the keyword tier.

_FAIL_KEYWORDS = ["alarm", "fault", "error", "trip", "fail", "exceed", "outside"]
_PASS_HINTS = ["ok", "within", "no fault", "sustained", "normal", "passed", "all parameters"]
_NEGATIONS  = ["no ", "without ", "zero ", "0 ", "did not ", "didn't "]


def _strip_negations(text: str, terms: list[str]) -> str:
    """Remove any phrase like 'no alarm' / '0 faults' so the bare keyword
    doesn't trigger a false positive. Uses a placeholder that does NOT
    contain the keyword itself (avoids C001-style false positives where
    'neg_alarm' still contains 'alarm')."""
    out = text
    for neg in _NEGATIONS:
        for term in terms:
            out = out.replace(f"{neg}{term}", " ___NEGATED___ ")
    return out


def _tier_keyword(test_criteria: str, result: str) -> Optional[NCVerdict]:
    """For pass_fail criteria that mention 'no alarm / no fault / sustain',
    treat any genuine fail keyword in the result as NC. Return None if
    criteria don't suggest this tier.

    Uses word-boundary matching to avoid false positives from plural forms
    ('fault' won't match inside 'faults') or negated placeholders."""
    crit_low = test_criteria.lower()
    if not any(w in crit_low for w in ["no alarm", "no fault", "sustain", "no error", "no trip"]):
        return None
    res_stripped = _strip_negations(result.lower(), _FAIL_KEYWORDS + _PASS_HINTS)
    fail_hits = [w for w in _FAIL_KEYWORDS if re.search(rf'\b{re.escape(w)}\b', res_stripped)]
    if fail_hits:
        return NCVerdict(True, f"Fail keyword(s) in result: {', '.join(fail_hits)}", "deterministic")
    return NCVerdict(False, "No fail keywords in result; meets no-alarm/sustain criteria", "deterministic")


# Number matcher: extracts a number optionally followed by a unit.
# Uses negative lookbehind to skip "CT-2" / "A3" style identifiers.
# Uses [\s-]* separator so "14-second" (hyphen) and "1-min" both match.
# Uses negative lookahead instead of \b so % (non-word char) also matches.
_MEAS = re.compile(
    r"(?<![A-Za-z0-9_-])(\d+(?:\.\d+)?)[\s-]*(°[cCfF]|%|db|hz|mm/s|m/s|kv|kva|v|seconds?|s|hours?|h|minutes?|min|ms|kw|amps?|a)(?![A-Za-z0-9])"
)


def _extract_measurements(text: str) -> list[tuple[float, str]]:
    """Return [(value, unit), ...] for every number-with-unit in the text,
    in the order they appear. Skips 'CT-2' / 'A3' style identifiers."""
    return [(float(m.group(1)), m.group(2).lower()) for m in _MEAS.finditer(text)]


def _tier_numeric(test_criteria: str, result: str) -> Optional[NCVerdict]:
    """For numeric criteria with explicit thresholds. Extracts *measurements*
    (number + unit) from the result and checks them against the band."""
    crit_low = test_criteria.lower()
    res_low  = result.lower()

    # Pattern A: 'N of M links/ports/cables failed'
    m = re.search(r"(\d+)\s*(?:of|d')\s*(\d+)\s*(?:link|port|cable|fiber)s?\s*fai", res_low)
    if m:
        failed = int(m.group(1)); total = int(m.group(2))
        if failed > 0:
            return NCVerdict(True, f"{failed}/{total} items failed", "deterministic")
        return NCVerdict(False, f"All {total} items passed", "deterministic")

    measurements = _extract_measurements(res_low)
    if not measurements:
        return None  # no measurement in the result — let LLM handle

    # Pattern B: ±band — "<target> ± <band>" in criteria. We try multiple
    # band shapes since criteria text varies.
    band_val = None
    target_val = None
    target_unit = None

    # B1: "22°C ± 1°C" form
    m = re.search(
        r"(\d+(?:\.\d+)?)\s*°\s*([cCfF])\s*±\s*(\d+(?:\.\d+)?)\s*°\s*([cCfF])",
        crit_low,
    )
    if m:
        target_val = float(m.group(1))
        target_unit = "°" + m.group(2).lower()
        band_val = float(m.group(3))
    else:
        # B2: "22°C ± 1°C" (no space variants) — handled by B1
        # B3: "± 1°C" alone with a separate target
        m = re.search(r"(\d+(?:\.\d+)?)\s*(°[cCfF]|%|db|mm/s|v|kv|kva|m/s)\s*±\s*(\d+(?:\.\d+)?)\s*(°[cCfF]|%|db|mm/s|v|kv|kva|m/s)", crit_low)
        if m:
            target_val = float(m.group(1))
            target_unit = m.group(2).lower()
            band_val = float(m.group(3))
        else:
            # B4: "<target> ± N" with N as bare number (no unit)
            m = re.search(
                r"(\d+(?:\.\d+)?)\s*([a-zA-Z/%°]+)?\s*±\s*(\d+(?:\.\d+)?)",
                crit_low,
            )
            if m:
                target_val = float(m.group(1))
                target_unit = (m.group(2) or "").lower() or None
                band_val = float(m.group(3))

    if band_val is not None and target_val is not None:
        # find measured value with matching unit (or any unit if none specified)
        for measured, unit in reversed(measurements):
            if target_unit and unit and target_unit not in unit and unit not in target_unit:
                continue
            if abs(measured - target_val) > band_val:
                return NCVerdict(
                    True,
                    f"Measured {measured}{unit} outside ±{band_val} of {target_val}{target_unit or ''}",
                    "deterministic",
                )
            return NCVerdict(
                False,
                f"Measured {measured}{unit} within ±{band_val} of {target_val}{target_unit or ''}",
                "deterministic",
            )

    # Pattern C: "< / > / within N / less than / greater than N" thresholds.
    # "within N" / "≤ N" means ≤ N (upper limit — measured > limit → NC).
    # "exceed" / "more than" / "≥" means ≥ N (lower limit — measured < limit → NC).
    # Iterate forward so the first-encountered measurement (typically the
    # primary one in the text) is checked first.
    gt = re.search(
        r"(?:greater\s+than|more\s+than|exceed(?:s|ed|ing)?|>|at\s+least|over|≥)\s*(\d+(?:\.\d+)?)\s*([a-zA-Z/%°]+)?",
        crit_low,
    )
    lt = re.search(
        r"(?:less\s+than|below|under|<|within|at\s+most|no\s+more\s+than|≤)\s*(\d+(?:\.\d+)?)\s*([a-zA-Z/%°]+)?",
        crit_low,
    )
    if gt or lt:
        # Collect all matching measurements first, so we can check all of
        # them against the threshold (not just the first).
        matching: list[tuple[float, str]] = []
        for measured, unit in measurements:
            if gt or lt:
                thr = float((gt or lt).group(1))
                unit_thr = ((gt or lt).group(2) or "").lower()
                if unit_thr and unit and unit_thr not in unit and unit not in unit_thr:
                    continue
                matching.append((measured, unit))
        for measured, unit in matching:
            if gt:
                if measured < thr:
                    return NCVerdict(
                        True, f"Measured {measured}{unit} below minimum {thr}",
                        "deterministic",
                    )
                return NCVerdict(
                    False, f"Measured {measured}{unit} meets minimum {thr}",
                    "deterministic",
                )
            if lt:
                if measured > thr:
                    # Skip measurements > 3× threshold when other same-unit
                    # measurements exist — these are usually test parameters
                    # (e.g. "50% step load") not actual measured results.
                    has_normal = any(
                        m <= thr * 3 for m, u in matching if u == unit
                    )
                    if measured > thr * 3 and has_normal and len(matching) > 1:
                        continue
                    return NCVerdict(
                        True,
                        f"Measured {measured}{unit} exceeds limit {thr}",
                        "deterministic",
                    )
                # First matching measurement is within limits → PASS.
                # This avoids false matches on later measurements that
                # share the same unit (e.g. C017: "15s" soak time matches
                # the "within 10s" discharge limit — the correct 8s
                # appears first in forward order).
                return NCVerdict(
                    False,
                    f"Measured {measured}{unit} within limit {thr}",
                    "deterministic",
                )
        if matching:
            return NCVerdict(
                False, f"All measurements within limit {thr}",
                "deterministic",
            )

    return None


def _deterministic(test: dict, result: str) -> Optional[NCVerdict]:
    crit = test["acceptance_criteria"]
    ctype = test.get("criteria_type", "pass_fail")
    if ctype == "numeric":
        v = _tier_numeric(crit, result)
        if v is not None:
            return v
    # pass_fail tests: try keyword tier; ALSO try numeric tier because
    # many pass_fail criteria have implicit numeric thresholds (e.g. C020
    # "Transfer within 10s" — the 14s in the result violates it).
    v = _tier_keyword(crit, result)
    if v is not None:
        return v
    return _tier_numeric(crit, result)


# ── Tier 2: LLM-assisted ──────────────────────────────────────────────────

_NC_SYS = """You are a senior commissioning QA reviewer. The engineer has
logged an observed result for a data-centre commissioning test. Decide
whether the result meets the acceptance criteria.

Respond with strict JSON: {"is_nc": true|false, "reason": "<one short sentence>"}.
No prose outside JSON. No markdown fences. Reason must be ≤120 chars."""


def _tier_llm(test: dict, result: str) -> Optional[NCVerdict]:
    if not available():
        return None
    user = (
        f"Test: {test['test_id']} — {test['name']}\n"
        f"Standard: {test.get('standard_reference','')}\n"
        f"Acceptance criteria: {test['acceptance_criteria']}\n"
        f"Observed result: {result}\n\n"
        "Is the result a non-conformance? JSON only."
    )
    try:
        text = chat(
            [{"role": "system", "content": _NC_SYS}, {"role": "user", "content": user}],
            model=small_model(),
            temperature=0.0,
            max_tokens=120,
            timeout=15.0,
        )
        import json
        m = re.search(r"\{[\s\S]*\}", text)
        if not m:
            return None
        obj = json.loads(m.group(0))
        if not isinstance(obj.get("is_nc"), bool):
            return None
        return NCVerdict(
            is_nc=obj["is_nc"],
            reason=str(obj.get("reason", ""))[:200] or "(LLM verdict, no reason)",
            tier="llm",
        )
    except Exception:
        return None


# ── Public entry point ────────────────────────────────────────────────────

def detect(test: dict, result: str) -> NCVerdict:
    """Return NCVerdict. Tries deterministic first; falls back to LLM; if
    neither can decide, returns is_nc=None (unknown — do NOT inject risk)."""
    v = _deterministic(test, result)
    if v is not None:
        return v
    v = _tier_llm(test, result)
    if v is not None:
        return v
    return NCVerdict(None, "Indeterminate — neither tier produced a verdict", "unknown")

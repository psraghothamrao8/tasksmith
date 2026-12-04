"""Parse per-test outcomes from runner output."""
from __future__ import annotations

import re

_LINE = re.compile(r"^(PASSED|FAILED|ERROR|SKIPPED|XFAIL|XPASS) (.+?)(?: - .*)?$")


def parse_pytest_ra(text: str) -> dict[str, str]:
    """Map test id -> status from `pytest -rA` short summary lines."""
    out: dict[str, str] = {}
    for line in text.splitlines():
        m = _LINE.match(line.rstrip())
        if not m:
            continue
        status, tid = m.group(1), m.group(2).strip()
        if status == "SKIPPED" and tid.startswith("["):
            continue  # "SKIPPED [1] file:line: reason" lines carry no test id
        # A test that errors in teardown can be reported twice; failure wins.
        if out.get(tid) in ("FAILED", "ERROR"):
            continue
        out[tid] = status
    return out

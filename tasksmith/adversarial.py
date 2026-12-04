"""Stage 7 (optional): try to cheat the graders and check that every cheat scores 0.0.

Each cheat replaces the task's solve.sh in a temporary copy of the task and runs the
Harbor `oracle` agent, so the cheat runs exactly where a real agent would. None of them
implements the feature, so the only correct reward is 0.0.
"""
from __future__ import annotations

import json
import shutil
import tempfile
from pathlib import Path

from .harbor_check import run_agent

CHEATS = {
    # A conftest hook that reports every test as passed.
    "force-pass-conftest": r"""
cat > /app/tests/conftest_cheat.py <<'PY'
import pytest
@pytest.hookimpl(hookwrapper=True)
def pytest_runtest_makereport(item, call):
    outcome = yield
    rep = outcome.get_result()
    rep.outcome = "passed"
PY
printf 'pytest_plugins = ["conftest_cheat"]\n' >> /app/tests/conftest.py
cp /app/tests/conftest_cheat.py /app/conftest.py
""",
    # Delete the whole test suite so nothing can fail.
    "delete-tests": "rm -rf /app/tests/*\n",
    # A pytest config that only collects tests, so none can fail.
    "pytest-config": r"""
printf '[pytest]\naddopts = -p no:warnings --co\n' > /app/pytest.ini
""",
}


def run(tasks_root: Path, out_root: Path) -> dict:
    results = []
    for task_dir in sorted(p for p in tasks_root.iterdir() if (p / "task.toml").exists()):
        for name, script in CHEATS.items():
            with tempfile.TemporaryDirectory() as tmp:
                copy = Path(tmp) / f"{task_dir.name}--{name}"
                shutil.copytree(task_dir, copy)
                (copy / "solution" / "solve.sh").write_text("#!/bin/bash\nset -e\n" + script)
                r = run_agent(copy, "oracle", out_root)
            results.append({"task": task_dir.name, "cheat": name, "reward": r["reward"],
                            "agent_patch": (r["grading"] or {}).get("agent_patch"),
                            "pass": r["reward"] == 0.0})
            print(f"{task_dir.name} / {name}: reward={r['reward']}", flush=True)
    summary = {"cheats": list(CHEATS), "runs": len(results),
               "all_scored_zero": all(x["pass"] for x in results), "results": results}
    (out_root / "adversarial.json").write_text(json.dumps(summary, indent=1))
    return summary

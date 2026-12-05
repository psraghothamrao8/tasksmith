"""Stage 6: the official validation matrix, run through the Harbor CLI itself.

  harbor run -p <task> -a nop    -k 1 -o <out> --no-delete -y   -> expect reward 0.0
  harbor run -p <task> -a oracle -k 1 -o <out> --no-delete -y   -> expect reward 1.0
"""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import time
from pathlib import Path


def harbor_bin() -> str:
    return os.environ.get("HARBOR_BIN") or shutil.which("harbor") or "harbor"


def run_agent(task_dir: Path, agent: str, out_root: Path) -> dict:
    out = out_root / f"{task_dir.name}__{agent}"
    if out.exists():
        shutil.rmtree(out)
    out.mkdir(parents=True)
    t0 = time.time()
    for attempt in range(4):
        p = subprocess.run([harbor_bin(), "run", "-p", str(task_dir), "-a", agent, "-k", "1", "-o", str(out),
                            "--no-delete", "-y"], capture_output=True, text=True, timeout=3600)
        # Harbor's preflight gives `docker info` 10 s; a busy or just-started daemon can miss
        # that. Nothing ran yet in that case, so retrying is safe.
        if "Docker daemon is not running" not in (p.stdout + p.stderr) or attempt == 3:
            break
        time.sleep(15 * (attempt + 1))
    secs = round(time.time() - t0, 1)
    (out / "harbor-cli.log").write_text(p.stdout + "\n" + p.stderr)
    rewards = [f.read_text().strip() for f in out.glob("*/*/verifier/reward.txt")]
    reports = [json.loads(f.read_text()) for f in out.glob("*/*/verifier/grading-report.json")]
    reward = float(rewards[0]) if rewards else None
    return {"agent": agent, "reward": reward, "seconds": secs, "exit_code": p.returncode,
            "grading": reports[0] if reports else None, "out_dir": str(out)}


def lint(task_dir: Path) -> list[dict]:
    p = subprocess.run([harbor_bin(), "lint", str(task_dir), "--json"], capture_output=True, text=True)
    try:
        return json.loads(p.stdout or "[]")
    except json.JSONDecodeError:
        return [{"raw": p.stdout[-2000:] + p.stderr[-1000:]}]


def matrix(task_dir: Path, out_root: Path) -> dict:
    nop = run_agent(task_dir, "nop", out_root)
    oracle = run_agent(task_dir, "oracle", out_root)
    return {
        "task": task_dir.name,
        "nop": nop, "oracle": oracle,
        "lint": lint(task_dir),
        "pass": nop["reward"] == 0.0 and oracle["reward"] == 1.0,
    }

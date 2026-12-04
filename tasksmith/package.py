"""Stage 5: write a Harbor 0.25 task package."""
from __future__ import annotations

import json
import shutil
from pathlib import Path

from . import __version__
from .profiles import RepoProfile

TEST_SH = """#!/bin/bash
# Tasksmith verifier: copies the hidden feature tests in, runs the whole suite once,
# and scores fail_to_pass / pass_to_pass (see grade.py). No network needed.
mkdir -p /logs/verifier
python3 /tests/grade.py || echo 0.0 > /logs/verifier/reward.txt
"""

SOLVE_SH = """#!/bin/bash
# Reference solution: apply the patch produced and validated by the Tasksmith pipeline.
set -e
cd {app_dir}
git apply --whitespace=nowarn /solution/solution.patch
"""


# Runs in the agent's container when the agent is done. The agent's work leaves the
# container only as this patch; the verifier applies it to a fresh copy of the
# environment, so nothing else the agent changed (test files, caches, installed
# packages, git history) can influence grading.
COLLECT_CMD = (
    "mkdir -p /logs/artifacts && cd {app_dir} && git add -A"
    " && git diff --cached --binary {base} > /logs/artifacts/agent.patch"
    " || : > /logs/artifacts/agent.patch"
)


def toml_str(s: str) -> str:
    return json.dumps(s)


def write_task(out_root: Path, profile: RepoProfile, scan: dict, feat: dict, built: dict,
               report: dict, p2p: list[str], llm_model: str) -> Path:
    slug = feat["slug"]
    d = out_root / f"click-{slug}"
    if d.exists():
        shutil.rmtree(d)
    (d / "environment").mkdir(parents=True)
    (d / "solution").mkdir()
    (d / "tests" / "feature").mkdir(parents=True)
    (d / "instruction.md").write_text(built["instruction"])
    (d / "environment" / "Dockerfile").write_text(scan["dockerfile"])
    (d / "solution" / "solution.patch").write_text(built["diff"])
    (d / "solution" / "solve.sh").write_text(SOLVE_SH.format(app_dir="/app"))
    (d / "tests" / "test.sh").write_text(TEST_SH)
    shutil.copy(Path(__file__).parent / "templates" / "grade.py", d / "tests" / "grade.py")
    test_name = Path(built["test_path"]).name
    (d / "tests" / "feature" / test_name).write_text(built["tests"])
    (d / "tests" / "fail_to_pass.json").write_text(json.dumps(report["fail_to_pass"], indent=1))
    (d / "tests" / "pass_to_pass.json").write_text(json.dumps(p2p, indent=0))
    (d / "tests" / "grading.json").write_text(json.dumps({
        "app_dir": "/app", "feature_test_dir": profile.feature_test_dir, "suite_cmd": profile.suite_cmd}, indent=1))
    for f in (d / "tests" / "test.sh", d / "solution" / "solve.sh"):
        f.chmod(0o755)
    mut = report.get("mutation") or {}
    toml = f"""schema_version = "1.4"
artifacts = []

[metadata]
name = {toml_str("click-" + slug)}
title = {toml_str(feat["title"])}
category = "feature-development"
repo = {toml_str(scan["repo"])}
repo_url = {toml_str(scan["repo_url"])}
base_ref = {toml_str(scan["ref"])}
base_commit = {toml_str(scan["base_commit"])}
license = {toml_str(scan["license"])}
language = {toml_str(profile.language)}
test_runner = {toml_str(profile.test_runner)}
subsystem = {toml_str(feat["subsystem"])}
change_kind = {toml_str(feat["change_kind"])}
difficulty = {toml_str(feat.get("difficulty", "medium"))}
files_changed = {json.dumps(sorted(set(l[6:] for l in built["diff"].splitlines() if l.startswith("+++ b/"))))}
fail_to_pass_count = {len(report["fail_to_pass"])}
pass_to_pass_count = {len(p2p)}
mutation_score = {mut.get("score") if mut.get("score") is not None else -1}
generator = {toml_str("tasksmith " + __version__)}
generator_model = {toml_str(llm_model)}

[verifier]
timeout_sec = 900.0
environment_mode = "separate"

[[verifier.collect]]
command = {toml_str(COLLECT_CMD.format(app_dir="/app", base=scan["base_commit"]))}
timeout_sec = 120.0

[verifier.env]

[agent]
timeout_sec = 3600.0

[environment]
build_timeout_sec = 1200.0
os = "linux"
mcp_servers = []

[environment.env]

[solution.env]
"""
    (d / "task.toml").write_text(toml)
    return d

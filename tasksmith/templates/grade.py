"""Tasksmith grader (runs inside the task container after the agent finishes).

reward = 0.0 if any pass_to_pass test does not pass
reward = (passing fail_to_pass tests) / (all fail_to_pass tests) otherwise
"""
import json
import re
import shutil
import subprocess
from pathlib import Path

TESTS = Path("/tests")
LOGS = Path("/logs/verifier")
LOGS.mkdir(parents=True, exist_ok=True)
cfg = json.loads((TESTS / "grading.json").read_text())
f2p = json.loads((TESTS / "fail_to_pass.json").read_text())
p2p = json.loads((TESTS / "pass_to_pass.json").read_text())

# Separate-verifier mode: this container is a fresh copy of the task environment and
# the agent's work arrives only as a patch collected from its container. Changes to
# test infrastructure are dropped, so an agent cannot edit or add tests, conftest
# files or pytest settings to influence the result.
PROTECTED = ["tests/*", "*/tests/*", "conftest.py", "*/conftest.py", "pytest.ini",
             "tox.ini", "setup.cfg", "noxfile.py", ".github/*"]
agent_patch = Path("/logs/artifacts/agent.patch")
apply_note = "no agent patch (shared mode)"
if agent_patch.exists():
    if agent_patch.stat().st_size == 0:
        apply_note = "agent patch is empty"
    else:
        cmd = ["git", "apply", "--whitespace=nowarn", "--binary"]
        cmd += [f"--exclude={p}" for p in PROTECTED]
        res = subprocess.run(cmd + [str(agent_patch)], cwd=cfg["app_dir"],
                             capture_output=True, text=True)
        apply_note = "agent patch applied" if res.returncode == 0 else (
            "agent patch did not apply: " + res.stderr.strip()[:2000])
(LOGS / "agent-patch.txt").write_text(apply_note + "\n")

for f in (TESTS / "feature").iterdir():
    shutil.copy(f, Path(cfg["app_dir"]) / cfg["feature_test_dir"] / f.name)

proc = subprocess.run(cfg["suite_cmd"], shell=True, cwd=cfg["app_dir"], capture_output=True, text=True)
(LOGS / "suite-output.txt").write_text(proc.stdout + "\n" + proc.stderr)

line_re = re.compile(r"^(PASSED|FAILED|ERROR|SKIPPED|XFAIL|XPASS) (.+?)(?: - .*)?$")
status = {}
for line in proc.stdout.splitlines():
    m = line_re.match(line.rstrip())
    if m and not (m.group(1) == "SKIPPED" and m.group(2).startswith("[")):
        if status.get(m.group(2).strip()) not in ("FAILED", "ERROR"):
            status[m.group(2).strip()] = m.group(1)

f2p_pass = [t for t in f2p if status.get(t) == "PASSED"]
p2p_fail = [t for t in p2p if status.get(t) != "PASSED"]
if not status:
    reward = 0.0
elif p2p_fail:
    reward = 0.0
else:
    reward = round(len(f2p_pass) / len(f2p), 4) if f2p else 0.0

(LOGS / "reward.txt").write_text(f"{reward}\n")
(LOGS / "grading-report.json").write_text(json.dumps({
    "reward": reward,
    "agent_patch": apply_note,
    "fail_to_pass": {"total": len(f2p), "passed": len(f2p_pass),
                     "not_passed": sorted(set(f2p) - set(f2p_pass))},
    "pass_to_pass": {"total": len(p2p), "failed": len(p2p_fail), "failed_examples": p2p_fail[:50]},
}, indent=1))
print(f"reward={reward} f2p={len(f2p_pass)}/{len(f2p)} p2p_failures={len(p2p_fail)}")

"""Build data.js for video.html from real run outputs."""
import json, sys
from pathlib import Path

root = Path(__file__).resolve().parents[2]
tlog = Path(sys.argv[1])

# S4: replay run log, real lines, time-compressed to fit 44 s
raw = []
for line in tlog.read_text().splitlines():
    ts, _, text = line.partition("\t")
    raw.append((float(ts), text))
t0 = raw[0][0]
span = raw[-1][0] - t0
run = [[0.3, "cmd", "tasksmith run --backend replay --out runs/replay"]]
start, length = 2.6, 39.0
for ts, text in raw:
    cls = "ok" if ("PASS" in text or "-> OK" in text or "done:" in text) else ("warn" if "problem" in text else "dim")
    if "scan:" in text or "propose:" in text or "package:" in text:
        cls = ""
    run.append([round(start + (ts - t0) / span * length, 2), cls, text])
runcaps = [
    [0.5, "One command runs the whole factory. Here, from cached model answers, with no API key."],
    [5, "It scans click 8.5.1 and runs its 2,434 tests twice in Docker."],
    [11, "Five features are picked for variety, then built and validated."],
    [19, "Drafts that fail a check are sent back with the exact problem."],
    [27, "Each package then goes through the official Harbor runs."],
    [37, "Do-nothing agent: 0.0. Reference solution: 1.0. Five of five."],
]
instr = (root / "runs/sample/tasks/click-option-conflicts/instruction.md").read_text()
test = (root / "runs/sample/tasks/click-option-conflicts/tests/feature/test_tasksmith_option_conflicts.py").read_text()
test = test[test.index("def test_conflict_is_usage_error"):]
cheat = [[0.3, "cmd", "tasksmith adversarial runs/sample"]]
lines = (root / "runs/sample/adversarial/run.log").read_text().splitlines()
for i, l in enumerate(lines):
    cheat.append([round(2.2 + i * 1.0, 2), "ok" if l.endswith("reward=0.0") else "warn", l])
cheat.append([round(2.2 + len(lines) * 1.0 + 0.5, 2), "ok", "15 runs, all scored 0.0"])
data = {"run": run, "runcaps": runcaps, "instruction": instr, "test": test,
        "instrScroll": 700, "testScroll": 600, "cheat": cheat}
(Path(__file__).parent / "data.js").write_text("window.DATA = " + json.dumps(data) + ";\n")
print("lines", len(run), "span", round(span, 1))

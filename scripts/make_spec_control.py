"""Positive control for the spec-alignment gate.

Copies one task from a run, deletes stated rules from its instruction.md (planting known
instruction gaps) and writes the result as a one-task run. `tasksmith spec` on that run must
find the planted gaps and restore the rules as clarifications, without touching the tests.

  python scripts/make_spec_control.py runs/sample click-option-conflicts runs/spec-control 1 3
"""
import re
import shutil
import sys
from pathlib import Path

src_run, task, dst_run, *rules = sys.argv[1:]
src, dst = Path(src_run), Path(dst_run)
if dst.exists():
    shutil.rmtree(dst)
(dst / "tasks").mkdir(parents=True)
shutil.copy(src / "scan.json", dst / "scan.json")
shutil.copytree(src / "tasks" / task, dst / "tasks" / task)
ins = dst / "tasks" / task / "instruction.md"
text = ins.read_text()
removed = []
for n in rules:
    # a numbered rule runs from "N. " at line start to the next numbered rule or heading
    m = re.search(rf"^{n}\. .*?(?=^\d+\. |^#)", text, re.S | re.M)
    if not m:
        sys.exit(f"rule {n} not found")
    removed.append(m.group(0).strip())
for r in removed:
    text = text.replace(r + "\n", "")
ins.write_text(text)
(dst / "PLANTED_GAPS.md").write_text(
    f"# Planted gaps in `{task}`\n\nRemoved from instruction.md before running `tasksmith spec`:\n\n"
    + "\n\n".join(f"```\n{r}\n```" for r in removed) + "\n")
print(f"{dst}: removed rules {', '.join(rules)} ({sum(len(r) for r in removed)} chars)")

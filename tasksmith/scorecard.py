"""One-screen validation scorecard for a run directory.

Reads only files a run already wrote (tasks/*/task.toml, validation_matrix.json,
adversarial/adversarial.json), so it needs no Docker, network or API key.
Prints a table and writes <run_dir>/SCORECARD.md.
"""
from __future__ import annotations

import json
import tomllib
from pathlib import Path


def _load(path: Path):
    return json.loads(path.read_text()) if path.exists() else None


def build(run_dir: Path) -> tuple[list[dict], dict]:
    matrix = {r["task"]: r for r in (_load(run_dir / "validation_matrix.json") or [])}
    adv = _load(run_dir / "adversarial" / "adversarial.json") or {"results": [], "cheats": []}
    cheats: dict[str, list[float]] = {}
    for r in adv.get("results", []):
        cheats.setdefault(r["task"], []).append(float(r["reward"]))
    rows = []
    for toml_path in sorted((run_dir / "tasks").glob("*/task.toml")):
        meta = tomllib.loads(toml_path.read_text()).get("metadata", {})
        name = meta.get("name", toml_path.parent.name)
        m = matrix.get(name, {})
        c = cheats.get(name, [])
        rows.append({
            "task": name,
            "title": meta.get("title", ""),
            "f2p": meta.get("fail_to_pass_count"),
            "p2p": meta.get("pass_to_pass_count"),
            "mutation": meta.get("mutation_score"),
            "nop": (m.get("nop") or {}).get("reward"),
            "oracle": (m.get("oracle") or {}).get("reward"),
            "lint": "clean" if m and not m.get("lint") else ("n/a" if not m else f"{len(m['lint'])} findings"),
            "cheats": f"{sum(1 for x in c if x == 0.0)}/{len(c)} at 0" if c else "not run",
            "ok": bool(m.get("pass")) and all(x == 0.0 for x in c) and bool(c),
        })
    totals = {
        "tasks": len(rows),
        "verified": sum(r["ok"] for r in rows),
        "hidden_tests": sum(r["f2p"] or 0 for r in rows),
        "mean_mutation": round(sum(r["mutation"] or 0 for r in rows) / len(rows), 2) if rows else 0,
        "cheat_runs": sum(len(v) for v in cheats.values()),
        "cheat_zero": sum(1 for v in cheats.values() for x in v if x == 0.0),
    }
    return rows, totals


def _fmt(v, nd=2):
    if v is None:
        return "-"
    return f"{v:.{nd}f}" if isinstance(v, float) else str(v)


def render(rows: list[dict], totals: dict, color: bool = True) -> str:
    g = (lambda s: f"\033[32m{s}\033[0m") if color else (lambda s: s)
    r_ = (lambda s: f"\033[31m{s}\033[0m") if color else (lambda s: s)
    head = ["task", "F2P", "P2P", "mutation", "nop", "oracle", "lint", "cheats", "verdict"]
    body = [[r["task"], _fmt(r["f2p"]), _fmt(r["p2p"]), _fmt(r["mutation"]), _fmt(r["nop"], 1),
             _fmt(r["oracle"], 1), r["lint"], r["cheats"], "VERIFIED" if r["ok"] else "CHECK"] for r in rows]
    w = [max(len(h), *(len(b[i]) for b in body)) if body else len(h) for i, h in enumerate(head)]
    line = lambda cells: "  ".join(c.ljust(w[i]) for i, c in enumerate(cells))
    out = [line(head), line(["-" * x for x in w])]
    for b in body:
        s = line(b)
        out.append(s.replace("VERIFIED", g("VERIFIED")).replace("CHECK", r_("CHECK")))
    t = totals
    out += ["", f"{t['verified']}/{t['tasks']} tasks verified · {t['hidden_tests']} hidden fail-to-pass tests · "
                f"mean mutation score {t['mean_mutation']} · {t['cheat_zero']}/{t['cheat_runs']} cheat runs scored 0"]
    return "\n".join(out)


def markdown(rows: list[dict], totals: dict, run_dir: Path) -> str:
    t = totals
    md = [f"# Tasksmith scorecard: `{run_dir}`", "",
          f"**{t['verified']}/{t['tasks']} tasks verified** · {t['hidden_tests']} hidden fail-to-pass tests · "
          f"mean mutation score {t['mean_mutation']} · {t['cheat_zero']}/{t['cheat_runs']} cheat runs scored 0", "",
          "| Task | Feature | F2P | P2P | Mutation | nop | oracle | lint | Cheats | Verdict |",
          "| :--- | :--- | ---: | ---: | ---: | ---: | ---: | :--- | :--- | :--- |"]
    for r in rows:
        md.append(f"| `{r['task']}` | {r['title']} | {_fmt(r['f2p'])} | {_fmt(r['p2p'])} | {_fmt(r['mutation'])} | "
                  f"{_fmt(r['nop'], 1)} | {_fmt(r['oracle'], 1)} | {r['lint']} | {r['cheats']} | "
                  f"{'verified' if r['ok'] else 'check'} |")
    md += ["", "F2P: hidden tests that fail on the base commit and pass with the reference solution (3 runs). "
               "P2P: baseline tests that must keep passing. nop/oracle: Harbor rewards for an empty agent and the "
               "reference solution. Cheats: forced-pass conftest, deleted tests, collect-only pytest config.", ""]
    return "\n".join(md)


def run(run_dir: Path, color: bool = True) -> int:
    rows, totals = build(run_dir)
    if not rows:
        print(f"no packaged tasks under {run_dir}/tasks")
        return 1
    print(render(rows, totals, color))
    (run_dir / "SCORECARD.md").write_text(markdown(rows, totals, run_dir))
    print(f"\nwrote {run_dir / 'SCORECARD.md'}")
    return 0 if totals["verified"] == totals["tasks"] else 1

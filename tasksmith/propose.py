"""Stage 2: propose many candidate features, then pick a varied, novel set.

The model proposes candidates tagged on two variation axes (subsystem and
change kind). Selection is deterministic code, not the model:
  * novelty: every new public identifier must be absent from the base source AND
    from the upstream default branch (so the feature does not already exist upstream)
  * variation: greedy pick that maximises distinct subsystems first, then distinct
    change kinds, then distinct touched files
"""
from __future__ import annotations

import json
import re
import subprocess
from pathlib import Path

from .llm import LLM

SUBSYSTEMS = [
    "types (ParamType conversions)", "parameters and options (core.Option/Argument)",
    "help and formatting", "testing utilities (CliRunner/Result)", "terminal UI and utils",
    "shell completion", "context and invocation", "decorators", "exceptions and error reporting",
]
CHANGE_KINDS = [
    "new public API", "new option/argument on an existing API", "opt-in behaviour change of an existing API",
    "interaction between two components", "new validation rule with error messages",
]

SYSTEM = (
    "You are a senior maintainer of the target open-source project. You design realistic, "
    "self-contained feature requests of the kind a real user would file, that a strong engineer "
    "could implement in 30 to 120 minutes, and that can be verified by deterministic unit tests "
    "without network access, terminals, timing or randomness."
)


def prompt(scan: dict, n: int) -> str:
    return f"""Repository: {scan['repo']} at commit {scan['base_commit']} (tag {scan['ref']}).

Public API digest (file, public classes and functions):
{scan['api_digest']}

Propose {n} candidate FEATURE-DEVELOPMENT tasks for this repository.

Rules:
- New features or opt-in changes of behaviour only. No bug fixes, no refactors, no docs-only work.
- Must not already exist in the project. Do not propose anything already present in the digest.
- Must be testable with ordinary pytest tests using the public API (CliRunner is fine). No network,
  no real TTY, no sleeping, no environment-specific paths.
- Existing behaviour must stay unchanged unless the new feature is explicitly enabled.
- Spread the candidates over these subsystems: {json.dumps(SUBSYSTEMS)}
  and these change kinds: {json.dumps(CHANGE_KINDS)}.
- Candidates must differ in behaviour, rules or interactions, not just in naming.
- No security-exploit features.

Return ONLY a JSON array. Each element:
{{"slug": "kebab-case-id", "title": "...", "subsystem": "<one of the subsystems>",
  "change_kind": "<one of the change kinds>",
  "summary": "2-4 sentences: what the user can do afterwards and why it is useful",
  "behaviours": ["precise observable rule 1", "rule 2", "..."],
  "edge_cases": ["...", "..."],
  "new_identifiers": [{{"name": "identifier", "kind": "class|function|parameter|attribute"}}],
  "files_to_change": ["src/..."],
  "difficulty": "easy|medium|hard"}}
"""


def parse_json_array(text: str) -> list[dict]:
    m = re.search(r"\[.*\]", text, re.S)
    if not m:
        raise ValueError("no JSON array in model output")
    return json.loads(m.group(0))


def _count(repo: Path, rev: str, ident: str, paths: list[str]) -> int:
    p = subprocess.run(["git", "-C", str(repo), "grep", "-c", "-w", ident, rev, "--", *paths],
                       capture_output=True, text=True)
    return sum(int(line.rsplit(":", 1)[1]) for line in p.stdout.splitlines() if ":" in line)


def novelty(cand: dict, scan: dict, source_dirs: list[str]) -> list[str]:
    repo = Path(scan["repo_path"])
    problems = []
    for ident in cand.get("new_identifiers", []):
        name, kind = ident.get("name", ""), ident.get("kind", "")
        if not re.fullmatch(r"[A-Za-z_][A-Za-z0-9_]*", name or ""):
            continue
        base_n = _count(repo, scan["base_commit"], name, source_dirs)
        up_n = _count(repo, scan["upstream_head"], name, source_dirs)
        if kind in ("class", "function") and base_n > 0:
            problems.append(f"{name} already exists at base")
        if up_n > base_n:
            problems.append(f"{name} appears upstream after base ({base_n}->{up_n}); feature may exist upstream")
    return problems


def select(cands: list[dict], k: int) -> list[dict]:
    chosen: list[dict] = []
    pool = list(cands)
    while pool and len(chosen) < k:
        def score(c):
            subs = {x["subsystem"] for x in chosen}
            kinds = {x["change_kind"] for x in chosen}
            files = {f for x in chosen for f in x.get("files_to_change", [])}
            new_files = len(set(c.get("files_to_change", [])) - files)
            diff_bonus = {"medium": 1, "hard": 1}.get(c.get("difficulty"), 0)
            return (c["subsystem"] not in subs, c["change_kind"] not in kinds, new_files, diff_bonus)
        pool.sort(key=score, reverse=True)
        chosen.append(pool.pop(0))
    return chosen


JSON_REPAIR = """Your previous answer could not be parsed as JSON:

{error}

Here it is again:
<previous>
{answer}
</previous>

Return the same content as ONE valid JSON array and nothing else (no prose, no code fences).
Escape double quotes and backslashes inside strings; no trailing commas."""


def ask_json_array(llm: LLM, step: str, system: str, user_prompt: str, tries: int = 2) -> list[dict]:
    """Ask, parse; on malformed JSON send the parse error back for a corrected answer (logged
    and cached like every other call, so replays take the same path)."""
    raw = llm.ask(step, system, user_prompt)
    for n in range(tries + 1):
        try:
            return parse_json_array(raw)
        except (ValueError, json.JSONDecodeError) as e:
            if n == tries:
                raise
            print(f"[propose] answer for {step} is not valid JSON ({e}); asking for a corrected answer", flush=True)
            raw = llm.ask(f"{step}-jsonfix{n + 1}", system, JSON_REPAIR.format(error=e, answer=raw[:60000]))
    raise RuntimeError("unreachable")


def run_propose(llm: LLM, scan: dict, run_dir: Path, source_dirs: list[str], n_candidates: int = 10, k: int = 5) -> list[dict]:
    cands = ask_json_array(llm, "propose", SYSTEM, prompt(scan, n_candidates))
    report = []
    ok = []
    for c in cands:
        probs = novelty(c, scan, source_dirs)
        report.append({"slug": c.get("slug"), "subsystem": c.get("subsystem"),
                       "change_kind": c.get("change_kind"), "novelty_problems": probs})
        if not probs:
            ok.append(c)
    chosen = select(ok, k)
    (run_dir / "candidates.json").write_text(json.dumps({"candidates": cands, "screening": report,
                                                         "chosen": [c["slug"] for c in chosen]}, indent=1))
    return chosen

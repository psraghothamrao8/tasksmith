"""Stage 3: write instruction, reference implementation and tests for one feature.

The model returns search/replace edits instead of a raw diff; the pipeline applies
them to a clean checkout and lets git produce the patch, so a solution patch can
never be malformed.
"""
from __future__ import annotations

import ast
import json
import re
import subprocess
from pathlib import Path

from .llm import LLM

SYSTEM = (
    "You are an expert maintainer of the target repository writing a benchmark task for "
    "evaluating AI coding agents. You write precise requirements, a correct minimal reference "
    "implementation in the project's own style, and strict, deterministic tests."
)

FORMAT = """Answer with exactly these blocks and nothing else:

<instruction>
Markdown issue text for the engineer (this is the ONLY thing the solver sees). Include:
a short motivation, the exact public API (names, parameters, defaults), every observable rule
and edge case the tests check, exact error message text where tests check it, and an example.
Do not mention the tests, test file names or the reference implementation.
</instruction>

<edit file="path/relative/to/repo">
<<<<<<< SEARCH
exact existing lines (copied verbatim, enough context to be unique)
=======
replacement lines
>>>>>>> REPLACE
</edit>
(repeat <edit> blocks as needed; several SEARCH/REPLACE pairs may go in one block)

<tests file="{test_path}">
complete pytest module
</tests>
"""


def build_prompt(scan: dict, feat: dict, files: dict[str, str], test_path: str) -> str:
    srcs = "\n\n".join(f"===== {p} =====\n{t}" for p, t in files.items())
    return f"""Repository {scan['repo']} at {scan['base_commit']}.

Feature to implement (from the planning stage):
{json.dumps(feat, indent=1)}

Relevant current source files:
{srcs}

Write the task.
Requirements for the tests:
- 8 to 14 test functions, each checking one rule; together they must cover every behaviour and edge case.
- Use only the public API described in the instruction (plus existing click API). Use click.testing.CliRunner for CLI behaviour.
- Every test must FAIL on the current code and PASS after the reference implementation.
- Deterministic: no network, no sleep, no randomness, no real terminal, no dependence on test order.
- Assert exact outputs where the instruction specifies them, so wrong implementations are caught.
- Do not modify or rely on existing test files.
Requirements for the implementation:
- Minimal, idiomatic, typed like the surrounding code, docstrings updated. Existing behaviour unchanged by default.
- Do not edit tests, docs or CHANGES files; source changes only.

{FORMAT.format(test_path=test_path)}"""


def repair_prompt(prev_answer: str, failure: str, test_path: str) -> str:
    return f"""Your previous answer for this task failed automated validation.

Previous answer:
{prev_answer}

Validation report:
{failure}

Fix the problem. Keep the feature the same. Return the COMPLETE corrected answer (instruction,
all edits against the ORIGINAL unmodified files, full tests) in the same format.

{FORMAT.format(test_path=test_path)}"""


EDIT_BLOCK = re.compile(r'<edit file="([^"]+)">\s*(.*?)</edit>', re.S)
SR = re.compile(r"<<<<<<< SEARCH\n(.*?)\n=======\n(.*?)\n?>>>>>>> REPLACE", re.S)


def parse_answer(text: str) -> dict:
    ins = re.search(r"<instruction>\s*(.*?)\s*</instruction>", text, re.S)
    tests = re.search(r'<tests file="([^"]+)">\s*(.*?)\s*</tests>', text, re.S)
    if not ins or not tests:
        raise ValueError("answer is missing <instruction> or <tests>")
    edits = []
    for path, body in EDIT_BLOCK.findall(text):
        pairs = SR.findall(body)
        if not pairs:
            raise ValueError(f"edit block for {path} has no SEARCH/REPLACE pair")
        edits.append((path.strip(), pairs))
    if not edits:
        raise ValueError("answer has no edits")
    test_src = tests.group(2)
    test_src = re.sub(r"^```(?:python)?\n|\n```$", "", test_src.strip()) + "\n"
    return {"instruction": ins.group(1).strip() + "\n", "edits": edits,
            "test_path": tests.group(1).strip(), "tests": test_src}


def apply_edits(repo: Path, base: str, edits) -> str:
    """Apply edits on a clean checkout of base and return the git diff."""
    subprocess.run(["git", "-C", str(repo), "checkout", "--quiet", "--force", base], check=True)
    subprocess.run(["git", "-C", str(repo), "clean", "-fdq"], check=True)
    for path, pairs in edits:
        f = repo / path
        if not f.exists():
            raise ValueError(f"edit targets missing file {path}")
        text = f.read_text()
        for search, replace in pairs:
            n = text.count(search)
            if n != 1:
                raise ValueError(f"SEARCH block in {path} matched {n} times (must be exactly 1):\n{search[:400]}")
            text = text.replace(search, replace, 1)
        f.write_text(text)
        if path.endswith(".py"):
            ast.parse(text)  # raises SyntaxError for broken edits
    diff = subprocess.run(["git", "-C", str(repo), "diff"], capture_output=True, text=True, check=True).stdout
    subprocess.run(["git", "-C", str(repo), "checkout", "--quiet", "--force", base], check=True)
    if not diff.strip():
        raise ValueError("edits produced an empty diff")
    return diff


def read_files(repo: Path, paths: list[str], limit: int = 60000) -> dict[str, str]:
    out, total = {}, 0
    for p in paths:
        f = repo / p
        if f.exists() and total < limit:
            t = f.read_text()
            out[p] = t
            total += len(t)
    return out


def alignment_warnings(instruction: str, tests: str, exists_at_base) -> list[str]:
    """Names the tests rely on that neither the instruction mentions nor the base code defines.

    A test that checks an API the solver was never told about is unfair; this catches it.
    """
    used = set(re.findall(r"\b(?:click|types|core|testing|formatting|utils|termui|shell_completion)\.([A-Za-z_][A-Za-z0-9_]*)", tests))
    used |= set(re.findall(r"[(,]\s*([a-z_][a-z0-9_]{3,})=", tests))
    return sorted(n for n in used if n not in instruction and not exists_at_base(n))

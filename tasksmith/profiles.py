"""Per-repository knowledge: how to build, test and read results.

Only the click profile is exercised end to end in the shipped sample run.
"""
from __future__ import annotations

from dataclasses import dataclass, field


@dataclass
class RepoProfile:
    name: str
    url: str
    language: str
    license: str
    test_runner: str
    # Dockerfile template; {commit} is filled in. Must build the repo at the commit.
    dockerfile: str
    # Shell command (inside /app) that runs the whole suite and prints one
    # "<STATUS> <test id>" line per test (PASSED/FAILED/ERROR/SKIPPED/XFAIL/XPASS).
    suite_cmd: str
    # Same, restricted to the given space-separated test files.
    files_cmd: str
    feature_test_dir: str
    feature_test_glob: str
    source_dirs: list[str] = field(default_factory=list)


CLICK = RepoProfile(
    name="pallets/click",
    url="https://github.com/pallets/click.git",
    language="python",
    license="BSD-3-Clause",
    test_runner="pytest",
    dockerfile="""FROM python:3.12-bookworm
# GNU less is needed by click's own pager tests (tests/test_utils/test_echo_via_pager.py).
RUN apt-get update && apt-get install -y --no-install-recommends less && rm -rf /var/lib/apt/lists/*
WORKDIR /app
RUN git clone --quiet https://github.com/pallets/click.git /app \\
 && git checkout --quiet {commit} \\
 && git config user.email tasksmith@example.invalid && git config user.name tasksmith
RUN pip install --no-cache-dir -q -e . pytest==8.4.1
ENV PYTHONDONTWRITEBYTECODE=1
""",
    suite_cmd="python -m pytest -p no:cacheprovider -q -rA tests",
    files_cmd="python -m pytest -p no:cacheprovider -q -rA {files}",
    feature_test_dir="tests",
    feature_test_glob="test_tasksmith_*.py",
    source_dirs=["src/click"],
)

PROFILES = {"click": CLICK}

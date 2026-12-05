"""Small Docker helpers used by the fast validation loop (Harbor is used for the final matrix)."""
from __future__ import annotations

import hashlib
import subprocess
import tempfile
from pathlib import Path


def sh(cmd: list[str], timeout: int = 1800, check: bool = True, cwd=None) -> subprocess.CompletedProcess:
    p = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout, cwd=cwd)
    if check and p.returncode != 0:
        raise RuntimeError(f"command failed ({p.returncode}): {' '.join(cmd)}\n{p.stdout[-3000:]}\n{p.stderr[-3000:]}")
    return p


def build_image(dockerfile_text: str, tag_prefix: str = "tasksmith-env") -> str:
    digest = hashlib.sha256(dockerfile_text.encode()).hexdigest()[:12]
    tag = f"{tag_prefix}:{digest}"
    if sh(["docker", "image", "inspect", tag], check=False).returncode == 0:
        return tag
    with tempfile.TemporaryDirectory() as d:
        Path(d, "Dockerfile").write_text(dockerfile_text)
        sh(["docker", "build", "-q", "-t", tag, d], timeout=3600)
    return tag


def run_in(image: str, script: str, mounts: dict[str, str] | None = None, timeout: int = 1800) -> subprocess.CompletedProcess:
    """Run a bash script in a fresh, network-less container. Never raises on non-zero exit."""
    cmd = ["docker", "run", "--rm", "--network", "none"]
    for host, ctr in (mounts or {}).items():
        cmd += ["-v", f"{host}:{ctr}"]
    cmd += [image, "bash", "-c", script]
    return sh(cmd, timeout=timeout, check=False)


def image_exists(image: str) -> bool:
    """True when the local Docker daemon has this image."""
    return subprocess.run(["docker", "image", "inspect", image], stdout=subprocess.DEVNULL,
                          stderr=subprocess.DEVNULL).returncode == 0

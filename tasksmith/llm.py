"""LLM access with a content-addressed record/replay cache.

Every model call goes through `ask()`. The system prompt and prompt are hashed;
the response is stored in `<cache_dir>/<hash>.json`. With backend "replay" the
pipeline runs end to end without any API key, which is how judges can re-run
the shipped sample exactly. Backends:

  anthropic  - Anthropic Messages API, key in ANTHROPIC_API_KEY
  gemini     - Google Gemini API, key in GEMINI_API_KEY
  manual     - writes the prompt to <cache_dir>/pending/<hash>.prompt.md and
               stops; a person or a coding agent writes <hash>.response.md next
               to it and the run is resumed (this is how the sample run was made)
  replay     - cache only; a miss is an error
"""
from __future__ import annotations

import hashlib
import json
import os
import time
import urllib.request
from pathlib import Path


class AwaitingResponse(Exception):
    """Raised by the manual backend when a prompt is waiting for an answer."""


class CacheMiss(Exception):
    pass


DEFAULT_MODELS = {
    "anthropic": "claude-opus-5-5",
    "gemini": "gemini-2.5-pro",
    "manual": "claude-opus-5-5 (via Claude Code)",
    "replay": "replay",
}


class LLM:
    def __init__(self, backend: str, cache_dir: Path, model: str | None = None):
        self.backend = backend
        self.cache_dir = Path(cache_dir)
        self.cache_dir.mkdir(parents=True, exist_ok=True)
        self.model = model or DEFAULT_MODELS.get(backend, backend)
        self.calls: list[dict] = []

    def answer_model(self) -> str:
        """The model that wrote the answers used so far (for replays, the recorded one)."""
        if self.backend != "replay":
            return self.model
        models = sorted({c["model"] for c in self.calls if c.get("model")})
        return ", ".join(models) or self.model

    # The cache key deliberately ignores the backend so a replay finds answers
    # recorded by any backend.
    @staticmethod
    def key(system: str, prompt: str) -> str:
        return hashlib.sha256((system + "\n\x00\n" + prompt).encode()).hexdigest()[:20]

    def ask(self, step: str, system: str, prompt: str, max_tokens: int = 16000) -> str:
        k = self.key(system, prompt)
        path = self.cache_dir / f"{k}.json"
        if path.exists():
            rec = json.loads(path.read_text())
            self.calls.append({"step": step, "key": k, "cached": True, "model": rec.get("model")})
            return rec["response"]
        pending = self.cache_dir / "pending"
        resp_file = pending / f"{k}.response.md"
        if resp_file.exists():
            text = resp_file.read_text()
            self._store(path, step, system, prompt, text, self.model)
            resp_file.unlink()
            (pending / f"{k}.prompt.md").unlink(missing_ok=True)
            self.calls.append({"step": step, "key": k, "cached": False, "model": self.model})
            return text
        if self.backend == "replay":
            raise CacheMiss(f"no cached response for step {step} ({k})")
        if self.backend == "manual":
            pending.mkdir(exist_ok=True)
            (pending / f"{k}.prompt.md").write_text(
                f"<!-- step: {step} -->\n# SYSTEM\n\n{system}\n\n# PROMPT\n\n{prompt}\n"
            )
            raise AwaitingResponse(str(pending / f"{k}.prompt.md"))
        t0 = time.time()
        if self.backend == "anthropic":
            text = self._anthropic(system, prompt, max_tokens)
        elif self.backend == "gemini":
            text = self._gemini(system, prompt, max_tokens)
        else:
            raise ValueError(f"unknown backend {self.backend}")
        self._store(path, step, system, prompt, text, self.model, time.time() - t0)
        self.calls.append({"step": step, "key": k, "cached": False, "model": self.model})
        return text

    def _store(self, path, step, system, prompt, text, model, secs=None):
        path.write_text(json.dumps({
            "step": step, "model": model, "seconds": secs,
            "system": system, "prompt": prompt, "response": text,
        }, indent=1))

    def _post(self, url: str, body: dict, headers: dict) -> dict:
        req = urllib.request.Request(url, data=json.dumps(body).encode(), headers=headers)
        for attempt in range(4):
            try:
                with urllib.request.urlopen(req, timeout=600) as r:
                    return json.loads(r.read())
            except Exception:
                if attempt == 3:
                    raise
                time.sleep(5 * (attempt + 1))
        raise RuntimeError("unreachable")

    def _anthropic(self, system, prompt, max_tokens):
        key = os.environ["ANTHROPIC_API_KEY"]
        data = self._post(
            "https://api.anthropic.com/v1/messages",
            {"model": self.model, "max_tokens": max_tokens, "system": system,
             "messages": [{"role": "user", "content": prompt}]},
            {"x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json"},
        )
        return "".join(b.get("text", "") for b in data["content"])

    def _gemini(self, system, prompt, max_tokens):
        key = os.environ["GEMINI_API_KEY"]
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{self.model}:generateContent"
        data = self._post(
            url,
            {"systemInstruction": {"parts": [{"text": system}]},
             "contents": [{"role": "user", "parts": [{"text": prompt}]}],
             "generationConfig": {"maxOutputTokens": max_tokens, "temperature": 0.4}},
            {"content-type": "application/json", "x-goog-api-key": key},
        )
        return "".join(p.get("text", "") for p in data["candidates"][0]["content"]["parts"])

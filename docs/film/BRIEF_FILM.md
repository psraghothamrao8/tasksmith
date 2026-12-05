# Build brief: Tasksmith demo film in Remotion (Deliverables A and C)

You are building Deliverable A (and C) of `docs/film/CREATIVE_SPEC.md` literally: style guide, palette
tokens, @fontsource typography, motion principles, procedural music and sound design, and the
12-scene shot list with exact frame ranges and on-screen text.

## Where
- Project folder: `C:\Users\Admin\Documents\contest_autopilot\innodata\tasksmith\docs\film` (Windows 11,
  Node at `C:\Program Files\nodejs`, ffmpeg at
  `C:\Users\Admin\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.0.2-full_build\bin\ffmpeg.exe`,
  Python 3.12 as `python`).
- Create a Remotion project here (package.json, `src/`, `public/`, `remotion.config.ts`), install
  with npm. Add `docs/film/.gitignore` with `node_modules/`, `out/*.mp4.tmp`, `.remotion/`.
- Composition `TasksmithFilm` 1920x1080, 30 fps, 4500 frames. Composition `TasksmithShort` 1080x1920, 30 fps, 450 frames (Deliverable C).

## Data (truth contract)
- Put every number in `src/data/facts.ts`, copied from the spec's REAL DATA (5 tasks, 92 hidden tests, 2,434 baseline tests,
  mutation 0.96 and per-task scores, nop 0.0 / oracle 1.0 x5, 15/15 cheats at 0.0, 48 requirements, 0 unstated checks,
  1 clarification ('1,5K' must be rejected; error "'1,5K' is not a valid size."), blind solver 91/92 with 2/5 tasks lost to
  regressions (module-level `decimal` import broke click's light-import test; chained-group completion), positive control
  3/13 -> 13/13, fresh clone on Windows 11: build + keyless replay 5/5 PASS in about 10 minutes).
- Scene 10 live run: read `src/data/liveRun.json`. Create it now with `{"status": "in_progress"}`. The film must look
  finished in BOTH states (in_progress shows the amber "RUN IN PROGRESS" treatment; complete shows the real metrics).
- Real terminal text: use these real commands/outputs verbatim where the spec shows a terminal:
  `docker build -t tasksmith .`, `docker run --rm --privileged -v "$PWD/out:/out" tasksmith replay`,
  `[tasksmith] done: 5 tasks, harbor matrix pass 5/5`,
  `spec: 5 tasks, 48 requirements, 62 hidden tests, 0 unstated checks, 1 gaps found, 1 clarifications, 0 open; matrix after: OK`.
- Scene 09 dashboard: if `public/dashboard_full.png` exists (another agent is producing `docs/media/dashboard_full.png`; copy
  it into public/ if present), use it inside the tilted browser frame with a slow scroll; otherwise build the mirror component.

## Audio
- Write `scripts/make_audio.py` (stdlib only: wave, struct, math, random) that synthesizes the spec's music bed and SFX
  to `public/audio/music.wav` (48 kHz stereo, 150 s) and `public/audio/sfx_*.wav`, then use them with `<Audio>` /
  `<Sequence>` at the spec's hit points. Master to about -14 LUFS feel, no clipping. No voice of any kind.

## Render and QA (memory: this PC has 8 GB RAM, keep it safe)
- Render stills first for QA: `npx remotion still TasksmithFilm out/stills/sNN.png --frame=<mid-frame of each scene>`.
  Look at each still, fix anything ugly, clipped, overlapping or unreadable. Iterate until every scene looks like a
  premium production-house title sequence.
- Then render the film: `npx remotion render TasksmithFilm out/tasksmith_film.mp4 --codec=h264 --crf=18 --concurrency=2`
  and the short: `npx remotion render TasksmithShort out/tasksmith_short.mp4 --codec=h264 --crf=20 --concurrency=2`.
  If the film is larger than 90 MB, re-encode with ffmpeg (`-c:v libx264 -crf 22 -preset slow -c:a aac -b:a 192k`).
- Export `out/thumbnail_1280x720.png` (a strong frame from scene 06 or 12, scaled to 1280x720).
- Write `render.ps1` that re-renders everything (so the film can be re-rendered after liveRun.json changes).
- Write `docs/film/BUILD_REPORT_FILM.md`: scenes built, any deviation from the spec and why, render commands, durations, output sizes.

## Hard rules
- Do not run git commands. Only create/edit files inside `docs/film/`. Do not delete anything outside `docs/film/`.
- Do not start Docker. Never use text-to-speech or any synthetic voice. Fonts only via @fontsource packages.
- Truth: no number or claim that is not in `src/data/facts.ts` / `liveRun.json`.
</content>
</invoke>

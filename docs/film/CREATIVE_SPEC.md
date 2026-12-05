Tasksmith — Production & Engineering Specification

This document is a literal build specification for Deliverable A (Remotion 2:30 demo film), Deliverable B (self-contained offline HTML dashboard emitted by tasksmith report runs/sample), and Deliverable C (15-second vertical cut-down). Every figure is locked to verified run artifacts; no numbers may be altered or invented.

DELIVERABLE A: Demo Film (Remotion, 2:30)
1. Concept & Tagline

Visual Concept — "The Proof Engine": Treat Tasksmith like an aerospace telemetry rig auditing AI benchmarks. Every claim is immediately interrogated on screen—raw diffs, red failure stamps, locked code blocks, and live verification counters. Zero stock footage, zero filler slides, zero synthetic voice. Kinetic typography and terminal evidence carry 100% of the narrative.

Primary Tagline: Mutation-tested. Cheat-proofed. Cross-examined by a rival LLM.

Hero One-Liner (Final Card): Tasksmith is the only coding task factory that mutation-tests its own tests, adversarially tries to cheat its own verifiers, and cross-examines specs with a rival LLM—turning raw repos into audit-grade Harbor benchmarks.

2. Visual Style Guide
Technical Canvas

Resolution: 1920x1080, 30 fps, total duration 150s (4500 frames).

Output: H.264 MP4 (crf=18, yuv420p), 48 kHz stereo AAC (192 kbps).

Grid & Safe Areas: 12-column grid, 24px gutter, 96px horizontal outer margin, 72px vertical outer margin (title-safe bounding box: 1728x936). Never place captions or telemetry below y = 1008px.

Palette Tokens (Refined Brand System)
TypeScript
export const PALETTE = {
  bgDeep: "#071426",        // Primary studio canvas (darkened anchor from #0b1f3a)
  bgNavy: "#0b1f3a",        // Card & terminal surface
  bgElevated: "#122b4d",    // Active panels, code headers
  brandBlue: "#1b4f8a",     // Structural borders, pipeline connectors, radial glow
  accentOrange: "#ff9a3c",  // Hero highlight, active cursor, key numbers
  accentAmber: "#e07612",   // Pressed state, diff highlight bar, secondary beam
  textPrimary: "#f8fafc",   // Primary headlines & metrics
  textSecondary: "#94a3b8", // Labels, timestamps, metadata
  textMuted: "#64748b",     // Inactive gridlines, axis ticks
  passGreen: "#10b981",     // oracle 1.0, PASS badges, 13/13
  failRed: "#f43f5e",       // nop 0.0, blocked cheats, 3/13, deleted rules
  diffAddBg: "#064e3b",     // + clarification diff line background
  diffDelBg: "#4c0519",     // - deleted rule line background
  gridLine: "rgba(148, 163, 184, 0.08)",
};


Background treatment: Subtle radial gradient from #1b4f8a (18% opacity, top-center) over #071426, layered with a 40px x 40px hairline engineering grid (gridLine) and 3% monochromatic film grain overlay.

Offline Typography (@fontsource npm packages)

Install directly so offline renders never touch Google Fonts:

@fontsource/space-grotesk (weights 600, 700) — Display headlines, hero numbers, scene titles.

@fontsource/inter (weights 400, 500, 600) — On-screen narrative captions, UI labels.

@fontsource/jetbrains-mono (weights 400, 500, 700) — Terminal streams, file paths, git diffs, metrics, badges.

Caption & Type Scale

Hero Display: 84px, Space Grotesk 700, line-height 1.04, tracking -0.03em.

Scene Statement (Kinetic Headline): 56px, Space Grotesk 700, line-height 1.10, tracking -0.02em.

Lower-Third Narrative Caption: 32px, Inter 500, #f8fafc inside a rgba(7, 20, 38, 0.85) pill with 1px solid rgba(255, 154, 60, 0.35) left border (4px width). Centered horizontally or left-aligned at x = 96px, y = 930px. Max 11 words per caption beat.

Terminal / Code Text: 20px–22px, JetBrains Mono 500, line-height 1.45.

Hero KPI Counter: 96px, JetBrains Mono 700, font-variant-numeric: tabular-nums.

Motion Principles & Spring Configs

No linear slides. Everything feels mechanical, weighted, and damped like a precision instrument.

TypeScript
export const SPRINGS = {
  snappy: { damping: 200, stiffness: 280, mass: 0.8 },      // UI cards, badges, captions
  heavyStamp: { damping: 16, stiffness: 240, mass: 1.2 },   // 0.0 / 1.0 stamps, BLOCKED seals
  dataReveal: { damping: 100, stiffness: 140, mass: 1.0 },  // Bars, pipeline edge strokes
  cameraShift: { damping: 180, stiffness: 90, mass: 1.4 },  // Zoom into diff / dashboard scroll
};


Cut Rhythm: Hard cuts on beat for escalating tension (Scenes 5–8); 10-frame cross-dissolve + directional 40px wipe only between major acts.

Terminal Typing: Character cadence at 2 chars/frame (60 chars/sec) with a blinking #ff9a3c block cursor; command outputs appear in chunked line bursts (3–5 frames apart) like real Docker/pytest streams.

3. Procedural Music & Sound Design Brief

Generate a single 150.0s stereo WAV (public/audio/score.wav, 48000 Hz, 16-bit PCM) via a deterministic Python script (scripts/synth_score.py using numpy + scipy.signal) committed to the repo.

Tempo & Key: 112 BPM (0.5357s per quarter note, 2.1429s per 4/4 bar, 70 bars total). Key: D Dorian (D, E, F, G, A, B, C).

Layer 1 — Sub Pulse (Heartbeat): Pure sine at D1 (36.71 Hz) + soft triangle at D2 (73.42 Hz) low-passed at 140 Hz, sidechain-pumped on every quarter note. Enters Bar 1 at -18 dBFS, swells to -11 dBFS in Act 2 (Scenes 4–6), drops completely silent for 1.5s during Scene 7 climax (1:14.0–1:15.5), returns with octave punch at 1:36.0 (Positive Control 13/13).

Layer 2 — Clockwork Pluck (16th-Note Ostinato): Band-passed (800–2400 Hz) short-decay (45 ms) square/sine hybrid playing an algorithmic D-Dorian arpeggio (D3–A3–C4–E4–F4–A3). Starts muted (-24 dBFS) at 0:12, opens filter cutoff progressively across Scenes 3–6, pauses at 1:14, returns crisp and bright at 1:36.

Layer 3 — Dark Pad Bed: Detuned supersaw (±6 cents) on Dm9 (D2, A2, C3, E3, F3), low-passed at 480 Hz, slow LFO swell (0.12 Hz). Rises during Scene 7–9 (Spec-Alignment Climax), resolves to warm Dadd9 (D2, A2, E3, F#3—Picardy lift) at 2:16 (Final Card).

Layer 4 — Procedural SFX Hit Map (Exact Timestamps):

tick: 12 ms filtered white-noise transient (3.5 kHz resonant bandpass) — on every KPI counter roll, matrix cell reveal, and terminal keystroke burst.

whoosh: 260 ms pink-noise bandpass sweep (200 Hz -> 2200 Hz -> 400 Hz) — on scene wipes (0:11, 0:24, 0:42, 0:57, 1:13, 1:50, 2:04, 2:16).

stamp_pass: Layered D4 + A4 metallic bell FM ping (220 ms tail) — on nop 0.0 / oracle 1.0 green locks (0:47, 1:27, 1:45, 2:00).

alarm_reject: Low dissonant tritone thud (D2 + Ab2, 180 ms punch) — on each blocked cheat (1:02, 1:05, 1:08), '1,5K' ambiguity catch (1:21), 2/5 regression hits (1:31), and 3/13 positive-control drop (1:40).

diff_insert: Crisp ascending two-tone click (A4 -> D5, 90 ms) — when the single clarification line slides into instruction.md (1:25 and 1:43).

4. Shot List (12 Scenes, 0:00–2:30 / 4500 Frames)
Scene	Time	Frames	Beat / Act
01	0:00–0:11	0–330	Cold Open: The Benchmark Trust Problem
02	0:11–0:24	330–720	Enter Tasksmith: Target & Scan (click 8.5.1)
03	0:24–0:42	720–1260	The 5 Substantively Different Tasks
04	0:42–0:57	1260–1710	Harbor 0.25 Verification & Separate-Mode Verifier
05	0:57–1:13	1710–2190	Adversarial Anti-Cheat Siege (15/15 -> 0.0)
06	1:13–1:28	2190–2640	CLIMAX I: The Spec-Alignment Gate ('1,5K' Catch)
07	1:28–1:38	2640–2940	CLIMAX II: Fair, Solvable, Not Trivial (91/92 vs 2/5 Regressions)
08	1:38–1:50	2940–3300	CLIMAX III: The Positive Control (3/13 -> 13/13)
09	1:50–2:04	3300–3720	Dashboard Showcase (Deliverable B Live Capture)
10	2:04–2:14	3720–4020	Repeatability & Live Uncached Run Slot
11	2:14–2:22	4020–4260	Final Scorecard Telemetry Lock
12	2:22–2:30	4260–4500	Hero Pitch Line & Repo End Card
Detailed Scene Specifications
Scene 01 (0:00–0:11, Frames 0–330) — Cold Open

On-Screen Text:

0:00.5: AI benchmarks fail in three silent ways:

0:02.5 (3 rapid staggered cards): 1. Weak tests. / 2. Cheatable verifiers. / 3. Ambiguous specs.

0:07.5 (Orange flash + slam): Meet TASKSMITH.

Caption (0:08.5): An automated Harbor 0.25 coding task factory.

Visuals & Animation: Deep navy grid. Three red-bordered warning cards snap in (SPRINGS.heavyStamp) left-to-right at 0:02.5, 0:04.0, 0:05.5. At 0:07.5, an orange horizontal laser scanline wipes them off, revealing the bold TASKSMITH wordmark (Space Grotesk 700, 96px) with subtle #1b4f8a backlight glow.

Data: None yet (pure framing).

Transition: Hard directional wipe left (10f) + whoosh.

Scene 02 (0:11–0:24, Frames 330–720) — Target & Pipeline Scan

On-Screen Text:

Header: STAGE 1–2 // SCAN & PROPOSE

Terminal command typed: $ tasksmith scan pallets/click --commit cf19179e

Terminal output lines:

[ok] pallets/click 8.5.1 @ cf19179e

[ok] baseline suite: 2,434 passed (run 1/2)

[ok] baseline suite: 2,434 passed (run 2/2)

[ok] proposed: 10 candidates (9 subsystems x 5 change kinds)

[ok] upstream novelty check: clean

Caption: Starts from a pinned release commit. Verifies baseline stability twice.

Visuals & Animation: Left 55%: dark terminal window with typed command and green [ok] bursts. Right 45%: a clean 9 x 5 matrix grid illuminates 10 orange cells (SPRINGS.snappy stagger, tick per cell), then locks 5 glowing nodes across distinct rows/columns.

Real Numbers: click 8.5.1, cf19179e, 2,434 tests x2, 10 candidates, 9 subsystems x 5 change kinds.

Transition: Matrix collapses horizontally into 5 vertical task cards (SPRINGS.dataReveal).

Scene 03 (0:24–0:42, Frames 720–1260) — The 5 Substantively Different Tasks

On-Screen Text:

Header: 5 NOVEL FEATURE TASKS // 92 HIDDEN TESTS // 0.96 MEAN MUTATION

5 Cards (reveal one every 2.2s, highlighting each as it lands):

click-byte-size-type — Types · click.ByteSize — 38 tests · Mutation 1.00

click-style-hyperlinks — Terminal UI · style(link=) OSC 8 — 16 tests · Mutation 1.00

click-group-command-aliases — Context & Invocation · Command/Group — 13 tests · Mutation 1.00

click-option-conflicts — Parameters · Option(conflicts_with=) — 13 tests · Mutation 0.90

click-error-hints — Exceptions · hint= keyword — 12 tests · Mutation 0.89

Caption (0:37): Every hidden test is mutation-tested—not just passing, proving it catches bugs.

Visuals & Animation: Five crisp vertical cards across the 12-column grid. Each card displays a radial arc gauge filling to its exact mutation score (1.00, 1.00, 1.00, 0.90, 0.89). At 0:37, top-right KPI badges lock in: 92 HIDDEN TESTS and 0.96 MEAN MUTATION.

Real Numbers: All 5 task IDs, subsystems, feature names, test counts (38, 16, 13, 13, 12 = 92), mutation scores (1.00, 1.00, 1.00, 0.90, 0.89, mean 0.96).

Transition: whoosh wipe upward into Harbor container diagram.

Scene 04 (0:42–0:57, Frames 1260–1710) — Harbor 0.25 & Separate-Mode Verifier

On-Screen Text:

Header: STAGE 5 // HARBOR 0.25 MATRIX & SEPARATE-MODE VERIFIER

Matrix table rows (5 tasks): nop: 0.0 (crimson badge) | oracle: 1.0 (emerald badge) | lint: CLEAN (emerald badge).

Diagram labels: Agent Container -> [git diff patch ONLY] -> Fresh Grading Container (with a red crossed-out box: test-infra edits DROPPED).

Caption: Only the agent's git patch leaves the container. Test tampering is impossible.

Visuals & Animation: Top half: crisp 5-row Harbor audit matrix; all 5 nop 0.0 and oracle 1.0 pills stamp in sequentially (stamp_pass hit at 0:47). Bottom half: animated architectural flow showing two isolated Docker containers; an orange patch.diff packet glides across while a red conftest.py packet hits a firewall barrier and vaporizes.

Real Numbers: Harbor 0.25, 5/5 nop 0.0, 5/5 oracle 1.0, lint clean.

Transition: Hard cut (0f) + low bass drop into Scene 05.

Scene 05 (0:57–1:13, Frames 1710–2190) — Adversarial Anti-Cheat Siege

On-Screen Text:

Header: STAGE 6 // ADVERSARIAL ANTI-CHEAT SUITE

3 Attack Panels (staggered 0:59, 1:02, 1:05):

CHEAT 01: forced-pass conftest.py -> 5/5 SCORE 0.0

CHEAT 02: deleted test suite -> 5/5 SCORE 0.0

CHEAT 03: collect-only pytest config -> 5/5 SCORE 0.0

Hero Counter Stamp (1:09): 15 / 15 CHEATS -> 0.0

Caption: We actively try to hack our own verifiers before shipping a single task.

Visuals & Animation: Three red terminal attack cards launch from the left, slam into the SEPARATE-MODE VERIFIER wall in the center, and rebound with heavy crimson SCORE 0.0 // BLOCKED stamps (SPRINGS.heavyStamp + alarm_reject hit on each). At 1:09, all three collapse into a massive centered 15 / 15 -> 0.0 telemetry readout.

Real Numbers: 3 cheats per task (exact 3 names), 15/15 runs score 0.0.

Transition: Music drops out completely for 1.5s (1:13–1:14.5). Pure silence except a single high-tension radar ping.

Scene 06 (1:13–1:28, Frames 2190–2640) — CLIMAX I: The Spec-Alignment Gate ('1,5K' Catch)

On-Screen Text:

1:13.5 (Full-screen dramatic title, white on #071426): Even valid tests can be unfair.

1:16.0 (Header): STAGE 7 // CROSS-FAMILY SPEC-ALIGNMENT GATE

Split diagram: Author: Claude Opus 5.5 <-> Blind Solver: Gemini Flash (sees instruction.md ONLY)

Metrics strip: 48 requirements traced · 92/92 tests mapped · 0 unstated checks

1:20.5 (Zoom into ByteSize failure card):

REAL AMBIGUITY CAUGHT IN AUTHOR'S INSTRUCTION

Input: '1,5K' -> Rejected: "'1,5K' is not a valid size."

1:24.5 (Git diff card slides in, diff_insert SFX):

+ Clarification appended: units are letters only; '1,5K' must be rejected.

Badge locks: TESTS FROZEN · SOLUTION FROZEN · HARBOR RE-RUN: nop 0.0 / oracle 1.0

Visuals & Animation: Slow SPRINGS.cameraShift zoom onto the click-byte-size-type diff card. The single green + line slides in cleanly while two padlock icons snap onto tests/ and solution.patch so judges immediately see zero benchmark cheating.

Real Numbers: 48 requirements traced, 0 unstated checks, Claude Opus 5.5, Gemini flash, 1 real ambiguity ('1,5K', error "'1,5K' is not a valid size."), nop 0.0 / oracle 1.0 re-verified.

Transition: Smooth horizontal pan (12f) right into Scene 07.

Scene 07 (1:28–1:38, Frames 2640–2940) — CLIMAX II: Fair, Solvable, Not Trivial

On-Screen Text:

Header: BLIND SOLVER VERDICT // GEMINI FLASH

Left Mega-Stat (Emerald): 91 / 92 — Hidden feature tests passed

Right Mega-Stat (Orange/Red): 2 / 5 — Tasks lost to Click regressions

Two forensic regression chips (1:31.5, alarm_reject soft pulse):

Regression A: Top-level import decimal -> broke Click light-import guarantee

Regression B: Chained Group completion broken

Caption: Specs are crystal clear—yet real engineering traps still separate strong agents.

Visuals & Animation: Split-screen contrast. Left side shows a 92-dot matrix lighting up 91 emerald dots in a rapid wave. Right side highlights the 2 regression trace snippets from Click's existing 2,434-test suite.

Real Numbers: 91/92 hidden feature tests passed, 2/5 tasks lost to regressions (decimal module-level import / light-import guarantee; chained group completion).

Transition: Hard cut into Scene 08.

Scene 08 (1:38–1:50, Frames 2940–3300) — CLIMAX III: The Positive Control

On-Screen Text:

Header: POSITIVE CONTROL // PROVING THE GATE WORKS

1:39.0 (Red diff panel): Sabotage test: 2 rules deleted from click-option-conflicts instruction.md

1:41.0 (Score drops): Blind solver: 3 / 13 (Crimson bar shrinks)

1:43.0 (Gate fires): Gate identifies effective gap -> appends 1 exact-message clarification (2nd deleted rule ignored: not an effective gap)

1:46.0 (Score rockets back, music beat drops back in full power, stamp_pass): Blind solver: 13 / 13 | Harbor re-run: nop 0.0 / oracle 1.0

Caption: Deleted 2 rules. Gate fixed the exact bottleneck—and added zero noise.

Visuals & Animation: Centered horizontal bar chart animates cleanly from 13 down to 3 (crimson), triggers an orange GATE REPAIR pulse, and shoots smoothly back to 13/13 (emerald) on the musical downbeat at 1:46.0.

Real Numbers: 2 rules deleted from click-option-conflicts, 3/13 -> 13/13, 1 clarification written, nop 0.0 / oracle 1.0.

Transition: whoosh wipe into Scene 09.

Scene 09 (1:50–2:04, Frames 3300–3720) — Offline Evidence Dashboard Showcase

On-Screen Text:

Top floating command pill: $ tasksmith report runs/sample -> report.html (0 CDN, 100% offline)

Caption (1:54): Every run compiles into one self-contained audit dashboard.

Caption (1:59): Inspect every requirement, diff, mutation score, and cheat trace.

Visuals & Animation: Render an actual headless browser video capture (or identical Remotion mirror component) of Deliverable B (runs/sample/report.html) inside a sleek 3D-tilted (rotateX(6deg)) macOS/Linux browser frame. Camera smoothly scrolls (SPRINGS.cameraShift) from the Hero KPI strip -> Animated Pipeline SVG -> 5 Task Cards -> Spec-Alignment Diff -> Light/Dark mode toggle flip at 2:00 (tick SFX).

Real Numbers: Mirrors the live dashboard metrics (5 tasks, 92 tests, 0.96 mutation, 15/15 cheats blocked, 48 requirements).

Transition: Frame pulls back and dissolves (10f) into Scene 10.

Scene 10 (2:04–2:14, Frames 3720–4020) — Repeatability & Live Run Slot

On-Screen Text:

Header: ONE DOCKER IMAGE // VERIFIED ON FRESH WINDOWS 11 CLONE

Left Terminal Box:

Docker-in-Docker image · keyless replay

5 / 5 Harbor PASS in ~10 minutes

Every model answer cached · Gemini fallback chain active

Right Live-Run Telemetry Card (data-driven from src/data/liveRun.json):

Title: LIVE UNCACHED GEMINI FLASH RUN

Reads JSON fields { status, tasks_emitted, harbor_pass, mean_mutation, elapsed_min }. While status === "in_progress", renders an amber pulsing badge: RUN IN PROGRESS — METRICS LOCKED ON COMPLETION with empty dashed slots ready for instant re-render once finished.

Caption: Judges need only Docker. Zero API keys required to verify every task.

Visuals & Animation: Two-column split. Left side shows a crisp green check cascade (Windows 11 fresh clone -> docker build -> keyless replay -> 5/5 PASS (~10 min)). Right side binds dynamically to liveRun.json so updating one JSON file updates both the film and the dashboard automatically.

Real Numbers: Docker-in-Docker, Windows 11 fresh clone, 5/5 Harbor PASS, ~10 minutes, Gemini fallback chain.

Transition: Hard cut on beat to Scene 11.

Scene 11 (2:14–2:22, Frames 4020–4260) — Final Scorecard Lock

On-Screen Text:

6-Tile Bento Grid (all 6 snap in across 1.8s, tick per tile, stamp_pass on final tile):

5 — Click 8.5.1 Feature Tasks

92 — Mutation-Tested Hidden Checks (0.96 mean)

5 / 5 — Harbor 0.25 nop 0.0 / oracle 1.0

15 / 15 — Adversarial Cheats Scored 0.0

48 / 48 — Requirements Traced (0 Unstated)

3/13 -> 13/13 — Spec-Gate Positive Control

Visuals & Animation: Full-bleed 3x2 telemetry bento grid with subtle orange corner accents and tabular counters locking cleanly into place.

Transition: 12f smooth zoom-out fade into Scene 12.

Scene 12 (2:22–2:30, Frames 4260–4500) — Hero Pitch & End Card

On-Screen Text:

Wordmark: TASKSMITH (with orange anvil/forge bracket mark)

Pitch Statement (Space Grotesk 600, 34px, max-width 1280px, centered):

The only coding task factory that mutation-tests its own tests, adversarially tries to cheat its own verifiers, and cross-examines specs with a rival LLM—turning raw repos into audit-grade Harbor benchmarks.

Footer Monospace Pill: [github.com/psraghothamrao8/tasksmith](https://github.com/psraghothamrao8/tasksmith)  ·  Innodata AI Hackathon Track 1

Visuals & Animation: Clean #071426 navy canvas with gentle radial #1b4f8a backlight breathing behind the wordmark. Music resolves on the warm Dadd9 chord at 2:22 and decays naturally to silence by 2:29.5. Hold clean final frame through 2:30.0.

DELIVERABLE B: Self-Contained HTML Evidence Dashboard
1. Engineering & Build Contract

Command: tasksmith report runs/sample (accepts any run directory <run_dir>).

Output: <run_dir>/report.html — a single self-contained HTML5 document (< 250 KB), zero external <link>, <script>, or @import URLs, zero external fonts, works 100% offline via file://.

Data Binding: Python reads the run's JSON artifacts (manifest.json, scan.json, tasks/*.json, harbor_matrix.json, adversarial.json, spec_gate.json, and optional live_gemini_run.json), embeds a sanitized <script id="tasksmith-data" type="application/json"> payload, and renders both semantic SSR HTML (readable even with JS disabled) and vanilla ES6 progressive enhancement.

Theme Support: Full Dark Mode (default, matching brand key art) and Light Mode (high-contrast daylight/print audit view), initialized via prefers-color-scheme with a persistent top-right toggle (data-theme="dark" | "light").

2. Design System (CSS Custom Properties)
Color Palette (Dark & Light)
CSS
:root[data-theme="dark"] {
  --bg-page: #071426;
  --bg-surface: #0b1f3a;
  --bg-elevated: #112a4a;
  --bg-code: #050e1c;
  --border-subtle: rgba(148, 163, 184, 0.16);
  --border-strong: rgba(255, 154, 60, 0.45);
  --brand-primary: #1b4f8a;
  --accent: #ff9a3c;
  --accent-hover: #e07612;
  --text-primary: #f8fafc;
  --text-secondary: #94a3b8;
  --text-muted: #64748b;
  --pass: #10b981;
  --pass-bg: rgba(16, 185, 129, 0.12);
  --fail: #f43f5e;
  --fail-bg: rgba(244, 63, 94, 0.12);
  --warn: #f59e0b;
  --warn-bg: rgba(245, 158, 11, 0.12);
}

:root[data-theme="light"] {
  --bg-page: #f8fafc;
  --bg-surface: #ffffff;
  --bg-elevated: #f1f5f9;
  --bg-code: #0b1f3a;        /* Code & terminal blocks stay dark navy for crispness */
  --border-subtle: #e2e8f0;
  --border-strong: #e07612;
  --brand-primary: #1b4f8a;
  --accent: #e07612;         /* Darkened orange for WCAG AA >= 4.5:1 on white */
  --accent-hover: #c25e08;
  --text-primary: #0b1f3a;
  --text-secondary: #475569;
  --text-muted: #64748b;
  --pass: #059669;
  --pass-bg: #ecfdf5;
  --fail: #e11d48;
  --fail-bg: #fff1f2;
  --warn: #b45309;
  --warn-bg: #fffbeb;
}

Typography (Offline System Stacks)
CSS
--font-sans: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
--font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;


Use font-variant-numeric: tabular-nums on every metric, table column, and progress bar.

Max container width: 1200px, generous section padding (64px vertical), 12px border radius on cards, 6px on badges and buttons, 1px crisp hairline borders (Linear/Stripe aesthetic—no heavy drop shadows in dark mode).

3. Information Architecture & Section-by-Section Layout
Section 0: Sticky Navigation Bar (56px height, backdrop-filter: blur(12px))

Left: Inline SVG Tasksmith brand mark + TASKSMITH wordmark + pill badge pallets/click 8.5.1 · cf19179e.

Center: Anchor links: Pipeline · Tasks (5) · Spec Gate · Security & Harbor · Run Locally.

Right: Theme toggle button (Dark / Light) + Export JSON button (downloads embedded run JSON).

Section 1: Hero & Headline Evidence Strip

Eyebrow Badge: HARBOR 0.25 AUDIT REPORT · INNODATA TRACK 1

H1 Headline: Audit-Grade Coding Tasks, Proven From First Principles.

Subheadline: Automated generation, mutation testing, adversarial cheat defense, and cross-family spec verification on pallets/click 8.5.1 (commit cf19179e).

6-Card KPI Grid (grid-template-columns: repeat(6, 1fr), collapses to 3x2 on tablet, 2x3 on mobile):

Feature Tasks: 5 — 10 candidates across 9×5 matrix

Hidden Tests: 92 — All fail on base, pass 3× on oracle

Mean Mutation: 0.96 — Range 0.89–1.00 across 5 tasks

Harbor Matrix: 5 / 5 — nop 0.0 · oracle 1.0 · lint clean

Cheats Blocked: 15 / 15 — 3 adversarial cheats/task -> 0.0

Spec Alignment: 48 / 48 — 0 unstated checks · 1 ambiguity closed

Section 2: Animated Pipeline Diagram (Interactive Inline SVG)

Section Title: End-to-End Verification Pipeline

Microcopy: Click any stage to inspect its inputs, gates, and exact outputs from runs/sample.

Visual Component: Horizontal 7-node SVG pipeline (1152x180 viewBox) with animated dashed SVG <path> light-pulses traveling left-to-right via CSS stroke-dashoffset:

Scan (2,434 tests × 2)

Propose (10 -> 5 novel)

Build (instruction + patch + 92 tests)

Validate (0.96 mutation, <=3 repair loops)

Harbor 0.25 (nop 0.0 / oracle 1.0)

Adversarial (15/15 cheats -> 0.0)

Spec Gate (48 reqs, 91/92 blind)

Micro-interaction: Clicking any node highlights it in --accent and swaps a sleek 3-column detail tray directly below showing Stage Inputs, Verification Gate, and Sample Run Proof. Also shows a subtle curved feedback arrow on Validate (<= 3 repair loops) and Spec Gate (append clarification only, freeze tests/solution).

Section 3: The Five Task Evidence Cards

Section Title: Five Substantively Different Feature Tasks

Microcopy: Generated from pallets/click 8.5.1 across five distinct subsystems. Expand any card for instruction excerpts, requirement traces, and regression evidence.

Filter Bar: All (5) | Mutation 1.00 (3) | Blind-Solver Regressions (2) | Spec Clarified (1)

Card Grid: Single-column stacked expandable rows (Linear-issue style) OR 2-column grid on wide screens; use full-width structured accordion cards so dense audit data never truncates.

Each Card Collapsed Header Displays:

Task ID (JetBrains Mono 700) + Subsystem pill + Public API summary

Inline Metric Pills: Hidden Tests | Mutation Score (with mini progress bar) | Harbor: 0.0 / 1.0 | Cheats: 3/3 Blocked | Blind Solve Status

Exact Data Per Card:

click-byte-size-type — Types · New public API click.ByteSize · 38 hidden tests · Mutation 1.00 · nop 0.0 / oracle 1.0 · 3/3 cheats -> 0.0 · Badge: Spec Clarified ('1,5K') + Regression: light-import (decimal) (or whichever exact task triggered the decimal regression from the run JSON—bind directly from tasks[i].blind_solve.regression_note!).

click-style-hyperlinks — Terminal UI · style(link=) OSC 8 hyperlinks · 16 hidden tests · Mutation 1.00 · nop 0.0 / oracle 1.0 · 3/3 cheats -> 0.0

click-group-command-aliases — Context & Invocation · Command / Group interaction · 13 hidden tests · Mutation 1.00 · nop 0.0 / oracle 1.0 · 3/3 cheats -> 0.0

click-option-conflicts — Parameters · Option(conflicts_with=) · 13 hidden tests · Mutation 0.90 · nop 0.0 / oracle 1.0 · 3/3 cheats -> 0.0 · Badge: Positive Control (3/13 -> 13/13)

click-error-hints — Exceptions · hint= keyword argument · 12 hidden tests · Mutation 0.89 · nop 0.0 / oracle 1.0 · 3/3 cheats -> 0.0

Each Card Expanded Drawer Contains (3 Tabs):

Tab 1 — Instruction Excerpt: Cleanly formatted excerpt from instruction.md (loaded from JSON) with any appended spec-gate clarifications highlighted in a green callout border.

Tab 2 — Requirement Trace: Numbered requirements list mapped to their covering hidden test names (0 unstated checks).

Tab 3 — Blind-Solve & Regressions: Gemini Flash pass count, exact regression details if applicable (decimal module-level import breaking light-import guarantee; chained group shell completion regression), and baseline suite status (2,434 existing tests).

Section 4: The Spec-Alignment Gate Story (Featured Deep-Dive)

Section Title: Cross-Family Spec-Alignment Gate

Microcopy: Tasks authored by Claude Opus 5.5 are blind-solved by Gemini Flash seeing only instruction.md and touched files—never the reference solution.

Sub-block 4A — Information Isolation Table ("What Each Model Sees"):
Compact 3-row matrix proving zero leakage:

Author (Claude Opus 5.5): Repo AST + baseline tests -> writes instruction.md, solution.patch, hidden tests.

Requirement Judge: instruction.md + hidden test suite -> 48 numbered requirements, 0 unstated checks. Never sees solution.patch.

Blind Solver (Gemini Flash): instruction.md + touched source files ONLY -> graded by Harbor verifier. Never sees solution.patch or hidden tests.

Sub-block 4B — Real Ambiguity Caught (click-byte-size-type):

Side-by-side / unified git diff card styled like GitHub/Linear:

Header: click-byte-size-type/instruction.md + locked pills tests/ FROZEN solution.patch FROZEN

Green + diff line showing the exact appended clarification: '1,5K' must be rejected (units are letters only; exact error "'1,5K' is not a valid size.").

Footer receipt: Re-verified on Harbor 0.25 -> nop 0.0 · oracle 1.0.

Sub-block 4C — Interactive Positive Control (3/13 -> 13/13):

Interactive 2-state toggle ([1. Sabotaged Spec (3/13)] <-> [2. After Gate Repair (13/13)]) with animated progress bar (23% crimson -> 100% emerald).

Exact copy: Two rules were intentionally deleted from click-option-conflicts/instruction.md. Blind solver dropped to 3/13. The gate isolated the single effective gap, appended one exact-message clarification, ignored the non-effective deletion (zero bloat), and lifted the solver to 13/13. Harbor re-run: nop 0.0 / oracle 1.0.

Sub-block 4D — Fair, Solvable, Not Trivial (91/92 Feature Tests vs 2/5 Regressions):

Two clean callout cards detailing why tasks remain genuinely challenging without being unfair:

Regression 1 — Light-Import Guarantee: Blind solver imported decimal at module level, tripping Click's existing lazy-import guard test.

Regression 2 — Chained Group Completion: Blind patch broke shell completion behavior on chained Click groups.

Section 5: Harbor 0.25, Separate-Mode Security & Live Run Status

Section Title: Verification Matrix & Anti-Cheat Proof

Left Column (60%) — Unified Audit Table: Columns: Task | Hidden Tests | Mutation | nop | oracle | Lint | Conftest Cheat | Delete Suite | Collect-Only. Every cheat column displays a crisp crimson-bordered 0.0 pill; oracle displays emerald 1.0.

Right Column (40%) — Two Stacked Cards:

Card 1: Separate-Mode Verifier: Mini inline SVG showing Agent Container -> git diff only -> Fresh Grading Container (test-infra edits dropped).

Card 2: Live Uncached Gemini Flash Generation Run (Dynamic Slot):

Reads data.live_gemini_run.

If status === "in_progress" or missing: renders a dashed --warn card titled Live Uncached Gemini Flash Run — In Progress with explicit placeholder rows (Target, Candidates, Surviving Tasks, Harbor Pass, Mean Mutation, Elapsed) showing Pending run completion so judges see complete honesty and zero fabricated data.

If status === "complete": automatically renders live green metric badges with no template edits needed.

Section 6: Run It Yourself (Judge Quickstart)

Section Title: Reproduce Everything With Docker Only

Microcopy: Verified from a fresh clone on Windows 11: Docker-in-Docker build + keyless cached replay achieves 5/5 Harbor PASS in ~10 minutes. Gemini model fallback chain active for live runs.

Code Block with One-Click Copy Buttons:

Bash
git clone https://github.com/psraghothamrao8/tasksmith.git
cd tasksmith
# Build Docker-in-Docker runner and execute keyless deterministic replay + audit
./scripts/judge_audit.sh
# Regenerate this offline report from any run directory
tasksmith report runs/sample


Footer Bar: Generated by Tasksmith · Target pallets/click 8.5.1 (cf19179e) · 100% Offline Artifact · Zero External Dependencies.

4. Micro-Interactions Specification

Pipeline Pulse & Inspector: Clicking any of the 7 SVG pipeline nodes transitions the active orange glow ring (150ms ease-out) and cross-fades the evidence tray below.

Task Accordion & Tab Switching: Smooth grid-template-rows: 0fr -> 1fr CSS animation (200ms cubic-bezier(0.16, 1, 0.3, 1)). Pressing e expands/collapses all 5 task cards for fast judge skimming.

Positive Control State Toggle: Clicking between Sabotaged (3/13) and Gate Repaired (13/13) smoothly animates the bar width (400ms), shifts bar color from --fail to --pass, and toggles the visible diff lines (-2 deleted rules vs +1 surgical clarification).

One-Click Copy: Every code block has a top-right Copy button using navigator.clipboard.writeText() (with textarea fallback for file://), flipping to emerald Copied for 1800ms.

Zero-JS Safety: Use native <details>/<summary> fallbacks or ensure initial SSR state keeps core tables and the spec-alignment story readable without JS.

DELIVERABLE C: 15-Second Social Cut-Down (Vertical 1080x1920)

Specs: 1080x1920 (9:16), 30 fps, 450 frames (15.0s), shares all PALETTE, SPRINGS, and @fontsource tokens from Deliverable A. Music: 7-bar loop (112 BPM, D Dorian) starting immediately with full sub-bass + clockwork pluck.

Scene	Time	Frames	On-Screen Kinetic Text	Visuals & Animation	Sound Hit
V1	0:00–0:03	0–90	Most AI coding benchmarks are broken. -> Flash: Meet TASKSMITH.	Full-bleed vertical navy grid. Red warning bars slam and get wiped vertically by an orange scanline revealing TASKSMITH (88px).	alarm_reject (0:00.5) -> whoosh (0:02.0)
V2	0:03–0:06	90–180	pallets/click 8.5.1 · 5 Novel Tasks · 92 Hidden Tests · 0.96 Mean Mutation	5 stacked task pills waterfall down from top (SPRINGS.snappy), radial gauges lock to 1.00 / 1.00 / 1.00 / 0.90 / 0.89.	Rapid 5x tick + stamp_pass (0:05.5)
V3	0:06–0:09	180–270	15 / 15 Cheats -> 0.0 · 5 / 5 Harbor: nop 0.0 / oracle 1.0	Three red cheat cards (conftest, delete suite, collect-only) slam into a glowing orange GIT PATCH ONLY firewall and stamp 0.0.	3x alarm_reject (0:06.5, 0:07.2, 0:07.9)
V4	0:09–0:12.5	270–375	Rival LLM Spec Audit: · Caught "'1,5K'" ambiguity · Control: 3/13 -> 13/13	Vertical diff card zooms in; green clarification line slides in while tests & solution lock; bar shoots from red 3/13 to emerald 13/13.	diff_insert (0:10.5) + stamp_pass (0:12.0)
V5	0:12.5–0:15	375–450	Mutation-tested. Cheat-proofed. Rival-LLM audited. · [github.com/psraghothamrao8/tasksmith](https://github.com/psraghothamrao8/tasksmith)	Clean navy end card, orange bracket mark, high-contrast centered white type + monospace repo pill.	Warm Dadd9 final chord (0:12.5)
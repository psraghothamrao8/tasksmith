import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CanvasBackground } from "../components/CanvasBackground";
import { LowerThirdCaption } from "../components/LowerThirdCaption";
import { SceneHeader } from "../components/SceneHeader";
import { TerminalWindow } from "../components/TerminalWindow";
import { FACTS } from "../data/facts";
import { FONTS, PALETTE, SAFE_BOX, SPRINGS } from "../styles/tokens";

const SUBSYSTEMS = [
  "Types",
  "Terminal UI",
  "Context",
  "Parameters",
  "Exceptions",
  "Formatting",
  "Shell Comp",
  "Decorators",
  "Core Utils",
];

const CHANGE_KINDS = ["API", "Behavior", "Error", "Format", "Hook"];

// 10 proposed candidates across 9x5 matrix; 5 final locked across distinct rows & columns
const CANDIDATE_CELLS = new Set([
  "0-0",
  "1-1",
  "2-2",
  "3-3",
  "4-4",
  "0-3",
  "2-0",
  "5-1",
  "6-4",
  "8-2",
]);

const LOCKED_CELLS = new Set(["0-0", "1-1", "2-2", "3-3", "4-4"]);

export const Scene02: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const lines = FACTS.scanTerminal.lines.map((text, idx) => ({
    text,
    startFrame: 52 + idx * 24,
    tone: "ok" as const,
  }));

  const candidateList = Array.from(CANDIDATE_CELLS);
  const lockPhase = frame >= 245;

  // Collapse transition at end (372..390)
  const collapseX = interpolate(frame, [372, 390], [1, 0.08], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(frame, [378, 390], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <CanvasBackground glowOpacity={0.2} />
      <SceneHeader
        title="STAGE 1–2 // SCAN & PROPOSE"
        rightBadge={`${FACTS.target.repo} ${FACTS.target.version} @ ${FACTS.target.commit}`}
      />

      <div
        style={{
          position: "absolute",
          top: 146,
          left: SAFE_BOX.marginX,
          right: SAFE_BOX.marginX,
          bottom: 168,
          display: "flex",
          gap: 32,
          alignItems: "stretch",
          opacity: fadeOut,
        }}
      >
        {/* Left 55%: Dark Terminal */}
        <div style={{ flex: "0 0 55%", display: "flex", flexDirection: "column" }}>
          <TerminalWindow
            title="tasksmith — scan & baseline stability"
            command={FACTS.scanTerminal.command}
            commandStartFrame={12}
            lines={lines}
            height="100%"
            fontSize={21}
          />
        </div>

        {/* Right 45%: 9 x 5 Matrix Grid */}
        <div
          style={{
            flex: 1,
            backgroundColor: PALETTE.bgNavy,
            border: "1px solid rgba(148, 163, 184, 0.22)",
            borderRadius: 14,
            padding: "24px 26px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            transform: `scaleX(${collapseX})`,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span
              style={{
                fontFamily: FONTS.mono,
                fontWeight: 700,
                fontSize: 16,
                color: PALETTE.textPrimary,
                letterSpacing: "0.06em",
              }}
            >
              PROPOSAL MATRIX (9 x 5)
            </span>
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: 14,
                fontWeight: 700,
                color: lockPhase ? PALETTE.passGreen : PALETTE.accentOrange,
              }}
            >
              {lockPhase ? "5 NOVEL TASKS LOCKED" : "10 CANDIDATES"}
            </span>
          </div>

          {/* Column headers */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "130px repeat(5, 1fr)",
              gap: 8,
              marginTop: 10,
            }}
          >
            <div />
            {CHANGE_KINDS.map((ck) => (
              <div
                key={ck}
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 12,
                  fontWeight: 600,
                  color: PALETTE.textSecondary,
                  textAlign: "center",
                }}
              >
                {ck}
              </div>
            ))}
          </div>

          {/* 9 rows */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1, justifyContent: "center" }}>
            {SUBSYSTEMS.map((sub, r) => (
              <div
                key={sub}
                style={{
                  display: "grid",
                  gridTemplateColumns: "130px repeat(5, 1fr)",
                  gap: 8,
                  alignItems: "center",
                }}
              >
                <div
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 13,
                    color: r < 5 && lockPhase ? PALETTE.textPrimary : PALETTE.textSecondary,
                    fontWeight: r < 5 && lockPhase ? 700 : 500,
                  }}
                >
                  {sub}
                </div>

                {CHANGE_KINDS.map((_, c) => {
                  const key = `${r}-${c}`;
                  const candIndex = candidateList.indexOf(key);
                  const isCandidate = candIndex !== -1;
                  const isLocked = LOCKED_CELLS.has(key);

                  const cellEnter = 155 + candIndex * 8;
                  const lit = isCandidate && frame >= cellEnter;
                  const cellP = spring({
                    frame: Math.max(0, frame - cellEnter),
                    fps,
                    config: SPRINGS.snappy,
                  });

                  const lockedActive = lockPhase && isLocked;
                  const dimmed = lockPhase && isCandidate && !isLocked;

                  let bg = "rgba(18, 43, 77, 0.45)";
                  let border = "1px solid rgba(148, 163, 184, 0.12)";
                  let shadow = "none";

                  if (lockedActive) {
                    bg = "rgba(16, 185, 129, 0.28)";
                    border = `2px solid ${PALETTE.passGreen}`;
                    shadow = `0 0 16px rgba(16, 185, 129, 0.45)`;
                  } else if (lit && !dimmed) {
                    bg = "rgba(255, 154, 60, 0.30)";
                    border = `1.5px solid ${PALETTE.accentOrange}`;
                    shadow = `0 0 12px rgba(255, 154, 60, 0.35)`;
                  } else if (dimmed) {
                    bg = "rgba(148, 163, 184, 0.08)";
                    border = "1px solid rgba(148, 163, 184, 0.14)";
                  }

                  return (
                    <div
                      key={c}
                      style={{
                        height: 36,
                        borderRadius: 6,
                        backgroundColor: bg,
                        border,
                        boxShadow: shadow,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        transform: lit ? `scale(${interpolate(cellP, [0, 1], [0.75, 1])})` : "scale(1)",
                        fontFamily: FONTS.mono,
                        fontSize: 12,
                        fontWeight: 700,
                        color: lockedActive
                          ? PALETTE.passGreen
                          : lit && !dimmed
                          ? PALETTE.accentOrange
                          : "transparent",
                      }}
                    >
                      {lockedActive ? "LOCK" : lit && !dimmed ? "CAND" : ""}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <LowerThirdCaption
        text="Starts from a pinned release commit. Verifies baseline stability twice."
        enterFrame={110}
      />
    </AbsoluteFill>
  );
};

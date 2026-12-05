import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CanvasBackground } from "../components/CanvasBackground";
import { LowerThirdCaption } from "../components/LowerThirdCaption";
import { SceneHeader } from "../components/SceneHeader";
import { TerminalWindow } from "../components/TerminalWindow";
import { FACTS, LiveRunData } from "../data/facts";
import liveRunJson from "../data/liveRun.json";
import { FONTS, PALETTE, SAFE_BOX, SPRINGS } from "../styles/tokens";

const liveRun = liveRunJson as LiveRunData;

export const Scene10: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardP = spring({ frame: Math.max(0, frame - 18), fps, config: SPRINGS.snappy });
  const pulse = 0.55 + 0.45 * Math.sin(frame * 0.16);
  const isComplete = liveRun.status === "complete";

  const terminalLines = [
    { text: `$ ${FACTS.repeatability.dockerBuildCmd}`, startFrame: 8, tone: "cmd" as const },
    { text: `$ ${FACTS.repeatability.dockerRunCmd}`, startFrame: 28, tone: "cmd" as const },
    { text: FACTS.repeatability.doneOutput, startFrame: 64, tone: "ok" as const },
    { text: FACTS.repeatability.specOutput, startFrame: 92, tone: "info" as const },
  ];

  const checklist = [
    "Docker-in-Docker image · keyless replay",
    "5 / 5 Harbor PASS in ~10 minutes",
    "Every model answer cached · Gemini fallback chain active",
  ];

  return (
    <AbsoluteFill>
      <CanvasBackground glowOpacity={0.22} />
      <SceneHeader
        title="ONE DOCKER IMAGE // VERIFIED ON FRESH WINDOWS 11 CLONE"
        rightBadge="ZERO API KEYS REQUIRED"
        rightBadgeColor={PALETTE.passGreen}
      />

      <div
        style={{
          position: "absolute",
          top: 146,
          left: SAFE_BOX.marginX,
          right: SAFE_BOX.marginX,
          bottom: 176,
          display: "grid",
          gridTemplateColumns: "1.18fr 0.82fr",
          gap: 28,
          alignItems: "stretch",
        }}
      >
        {/* Left: Docker Terminal & Check Cascade */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <TerminalWindow
            title="Windows 11 fresh clone — Docker keyless replay"
            lines={terminalLines}
            fontSize={24}
            height={400}
          />

          <div
            style={{
              flex: 1,
              backgroundColor: PALETTE.bgNavy,
              border: "1px solid rgba(148, 163, 184, 0.22)",
              borderRadius: 14,
              padding: "22px 26px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            {checklist.map((item, idx) => {
              const enter = 120 + idx * 24;
              const p = spring({ frame: Math.max(0, frame - enter), fps, config: SPRINGS.snappy });
              const visible = frame >= enter;
              return (
                <div
                  key={item}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    opacity: visible ? p : 0.25,
                    transform: `translateX(${visible ? interpolate(p, [0, 1], [-10, 0]) : 0}px)`,
                  }}
                >
                  <div
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 6,
                      backgroundColor: visible ? "rgba(16, 185, 129, 0.18)" : PALETTE.bgElevated,
                      border: `1.5px solid ${visible ? PALETTE.passGreen : PALETTE.textMuted}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: FONTS.mono,
                      fontWeight: 700,
                      fontSize: 15,
                      color: PALETTE.passGreen,
                      flexShrink: 0,
                    }}
                  >
                    {visible ? "OK" : ""}
                  </div>
                  <span
                    style={{
                      fontFamily: FONTS.sans,
                      fontWeight: 600,
                      fontSize: 21,
                      color: PALETTE.textPrimary,
                    }}
                  >
                    {item}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Data-Driven Live Run Telemetry Card (liveRun.json) */}
        <div
          style={{
            backgroundColor: PALETTE.bgNavy,
            border: isComplete
              ? `2px solid ${PALETTE.passGreen}`
              : `2px dashed rgba(245, 158, 11, ${0.40 + 0.18 * pulse})`,
            borderRadius: 16,
            padding: "30px 32px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            opacity: cardP,
            transform: `translateY(${interpolate(cardP, [0, 1], [18, 0])}px)`,
          }}
        >
          <div>
            <div
              style={{
                fontFamily: FONTS.mono,
                fontSize: 14,
                fontWeight: 700,
                color: PALETTE.textSecondary,
                letterSpacing: "0.08em",
                marginBottom: 8,
              }}
            >
              LIVE DATA SLOT // src/data/liveRun.json
            </div>
            <div
              style={{
                fontFamily: FONTS.display,
                fontWeight: 700,
                fontSize: 32,
                color: PALETTE.textPrimary,
                lineHeight: 1.15,
                marginBottom: 18,
              }}
            >
              LIVE UNCACHED GEMINI FLASH RUN
            </div>

            {isComplete ? (
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 10,
                  backgroundColor: "rgba(16, 185, 129, 0.16)",
                  border: `1.5px solid ${PALETTE.passGreen}`,
                  borderRadius: 8,
                  padding: "8px 16px",
                  fontFamily: FONTS.mono,
                  fontWeight: 700,
                  fontSize: 15,
                  color: PALETTE.passGreen,
                }}
              >
                RUN COMPLETE — VERIFIED TELEMETRY
              </div>
            ) : (
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 10,
                  backgroundColor: "rgba(245, 158, 11, 0.10)",
                  border: "1px solid rgba(245, 158, 11, 0.45)",
                  borderRadius: 8,
                  padding: "10px 16px",
                  fontFamily: FONTS.mono,
                  fontWeight: 700,
                  fontSize: 14,
                  color: "#fbbf24",
                }}
              >
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 99,
                    backgroundColor: "#fbbf24",
                    opacity: 0.65 + 0.35 * pulse,
                  }}
                />
                RUN IN PROGRESS — METRICS LOCKED ON COMPLETION
              </div>
            )}
            {isComplete && liveRun.candidates !== undefined && liveRun.tasks_emitted !== undefined ? (
              <div style={{ marginTop: 26 }}>
                <div style={{ display: "flex", gap: 6, height: 34 }}>
                  {Array.from({ length: liveRun.candidates }).map((_, i) => {
                    const ok = i < (liveRun.tasks_emitted ?? 0);
                    const appear = interpolate(frame, [40 + i * 6, 52 + i * 6], [0, 1], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    });
                    return (
                      <div
                        key={i}
                        style={{
                          flex: 1,
                          borderRadius: 6,
                          opacity: appear,
                          backgroundColor: ok ? "rgba(16, 185, 129, 0.85)" : "rgba(248, 113, 113, 0.22)",
                          border: ok ? `1.5px solid ${PALETTE.passGreen}` : "1.5px solid rgba(248, 113, 113, 0.7)",
                        }}
                      />
                    );
                  })}
                </div>
                <div
                  style={{
                    marginTop: 12,
                    fontFamily: FONTS.mono,
                    fontSize: 22,
                    color: PALETTE.textPrimary,
                    lineHeight: 1.45,
                  }}
                >
                  {liveRun.candidates} proposed → {liveRun.tasks_emitted} accepted ·{" "}
                  <span style={{ color: "#f87171" }}>
                    {liveRun.candidates - liveRun.tasks_emitted} rejected by the gates
                  </span>
                  <br />
                  <span style={{ color: PALETTE.textSecondary ?? PALETTE.textPrimary, fontSize: 18 }}>
                    Weaker model, fewer tasks. Never worse ones.
                  </span>
                </div>
              </div>
            ) : null}
          </div>

          {/* Telemetry rows */}
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 18 }}>
            {[
              {
                k: "Status",
                v: isComplete ? "complete" : "in_progress",
              },
              {
                k: "Tasks Emitted",
                v: isComplete && liveRun.tasks_emitted !== undefined ? String(liveRun.tasks_emitted) : "RUNNING",
              },
              {
                k: "Harbor Pass",
                v: isComplete && liveRun.harbor_pass !== undefined ? liveRun.harbor_pass : "RUNNING",
              },
              {
                k: "Mean Mutation",
                v:
                  isComplete && liveRun.mean_mutation !== undefined
                    ? liveRun.mean_mutation.toFixed(2)
                    : "RUNNING",
              },
              {
                k: "Elapsed (min)",
                v: isComplete && liveRun.elapsed_min !== undefined ? `${liveRun.elapsed_min} min` : "RUNNING",
              },
            ].map((row) => (
              <div
                key={row.k}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  backgroundColor: PALETTE.bgDeep,
                  border: isComplete
                    ? "1px solid rgba(16, 185, 129, 0.3)"
                    : "1px dashed rgba(245, 158, 11, 0.28)",
                  borderRadius: 8,
                  padding: "13px 18px",
                }}
              >
                <span style={{ fontFamily: FONTS.sans, fontSize: 18, color: PALETTE.textSecondary }}>
                  {row.k}
                </span>
                <span
                  style={{
                    fontFamily: FONTS.mono,
                    fontWeight: 700,
                    fontSize: 19,
                    color: isComplete ? PALETTE.passGreen : "#fbbf24",
                    backgroundColor: isComplete ? "transparent" : "rgba(245, 158, 11, 0.10)",
                    border: isComplete ? "none" : "1px solid rgba(245, 158, 11, 0.28)",
                    borderRadius: 6,
                    padding: isComplete ? 0 : "3px 12px",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {row.v}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <LowerThirdCaption
        text="Judges need only Docker. Zero API keys required to verify every task."
        enterFrame={90}
      />
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CanvasBackground } from "../components/CanvasBackground";
import { LowerThirdCaption } from "../components/LowerThirdCaption";
import { RadialGauge } from "../components/RadialGauge";
import { SceneHeader } from "../components/SceneHeader";
import { FACTS } from "../data/facts";
import { FONTS, PALETTE, SAFE_BOX, SPRINGS } from "../styles/tokens";

export const Scene03: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // KPI badges lock in at 0:37 (global 1110, local 390)
  const kpiEnter = 390;
  const kpiP = spring({
    frame: Math.max(0, frame - kpiEnter),
    fps,
    config: SPRINGS.heavyStamp,
  });

  // Hold clean final frame (no upward Y-translate clipping card titles)
  return (
    <AbsoluteFill>
      <CanvasBackground glowOpacity={0.22} />
      <SceneHeader
        title="5 NOVEL FEATURE TASKS // 92 HIDDEN TESTS // 0.96 MEAN MUTATION"
        rightBadge={
          frame >= kpiEnter ? "92 HIDDEN TESTS · 0.96 MEAN MUTATION" : "PALLETS/CLICK 8.5.1"
        }
        rightBadgeColor={frame >= kpiEnter ? PALETTE.passGreen : PALETTE.accentOrange}
      />

      {/* Top-right animated KPI lock pills at 0:37 */}
      {frame >= kpiEnter ? (
        <div
          style={{
            position: "absolute",
            top: 126,
            right: SAFE_BOX.marginX,
            display: "flex",
            gap: 14,
            transform: `scale(${interpolate(kpiP, [0, 1], [1.18, 1])})`,
            opacity: interpolate(kpiP, [0, 0.5, 1], [0, 1, 1]),
            zIndex: 30,
          }}
        >
          <div
            style={{
              backgroundColor: "rgba(255, 154, 60, 0.14)",
              border: `1.5px solid ${PALETTE.accentOrange}`,
              borderRadius: 8,
              padding: "8px 16px",
              fontFamily: FONTS.mono,
              fontWeight: 700,
              fontSize: 18,
              color: PALETTE.accentOrange,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            92 HIDDEN TESTS
          </div>
          <div
            style={{
              backgroundColor: "rgba(16, 185, 129, 0.14)",
              border: `1.5px solid ${PALETTE.passGreen}`,
              borderRadius: 8,
              padding: "8px 16px",
              fontFamily: FONTS.mono,
              fontWeight: 700,
              fontSize: 18,
              color: PALETTE.passGreen,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            0.96 MEAN MUTATION
          </div>
        </div>
      ) : null}

      {/* 5 Vertical Task Cards across 12-column grid (reveal one every 2.2s = 66 frames) */}
      <div
        style={{
          position: "absolute",
          top: 196,
          left: SAFE_BOX.marginX,
          right: SAFE_BOX.marginX,
          bottom: 180,
          display: "grid",
          gridTemplateColumns: "repeat(5, 1fr)",
          gap: 20,
          alignItems: "stretch",
        }}
      >
        {FACTS.tasks.map((task, idx) => {
          const enter = 15 + idx * 66;
          const visible = frame >= enter;
          const cardP = spring({
            frame: Math.max(0, frame - enter),
            fps,
            config: SPRINGS.snappy,
          });
          const isActive =
            frame >= enter && (idx === 4 ? frame < enter + 90 : frame < enter + 66);

          return (
            <div
              key={task.id}
              style={{
                backgroundColor: PALETTE.bgNavy,
                border: isActive
                  ? `2px solid ${PALETTE.accentOrange}`
                  : "1px solid rgba(148, 163, 184, 0.22)",
                borderRadius: 14,
                padding: "24px 20px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                opacity: visible ? interpolate(cardP, [0, 0.5, 1], [0, 1, 1]) : 0,
                transform: `translateY(${visible ? interpolate(cardP, [0, 1], [28, 0]) : 28}px)`,
                boxShadow: isActive
                  ? "0 0 30px rgba(255, 154, 60, 0.20)"
                  : "0 16px 36px rgba(2, 8, 20, 0.5)",
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 13,
                    fontWeight: 700,
                    color: PALETTE.accentOrange,
                    letterSpacing: "0.08em",
                    marginBottom: 8,
                    textTransform: "uppercase",
                  }}
                >
                  {task.subsystem}
                </div>
                <div
                  style={{
                    fontFamily: FONTS.mono,
                    fontWeight: 700,
                    fontSize: 20,
                    lineHeight: 1.3,
                    minHeight: 72,
                    color: PALETTE.textPrimary,
                    marginBottom: 10,
                    wordBreak: "break-word",
                  }}
                >
                  {task.id}
                </div>
                <div
                  style={{
                    fontFamily: FONTS.sans,
                    fontWeight: 500,
                    fontSize: 17,
                    color: PALETTE.textSecondary,
                    lineHeight: 1.35,
                  }}
                >
                  {task.api}
                </div>
              </div>

              {/* Radial Mutation Gauge */}
              <div style={{ display: "flex", justifyContent: "center", margin: "18px 0" }}>
                <RadialGauge
                  value={task.mutation}
                  label={task.mutationLabel}
                  enterFrame={enter + 10}
                  size={152}
                  strokeWidth={11}
                />
              </div>

              {/* Test Count Footer */}
              <div
                style={{
                  borderTop: "1px solid rgba(148, 163, 184, 0.14)",
                  paddingTop: 14,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 14,
                    color: PALETTE.textSecondary,
                  }}
                >
                  HIDDEN
                </span>
                <span
                  style={{
                    fontFamily: FONTS.mono,
                    fontWeight: 700,
                    fontSize: 22,
                    color: PALETTE.textPrimary,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {task.tests} tests
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <LowerThirdCaption
        text="Every hidden test is mutation-tested—not just passing, proving it catches bugs."
        enterFrame={390}
      />
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CanvasBackground } from "../components/CanvasBackground";
import { LowerThirdCaption } from "../components/LowerThirdCaption";
import { SceneHeader } from "../components/SceneHeader";
import { StampBadge } from "../components/StampBadge";
import { FACTS } from "../data/facts";
import { FONTS, PALETTE, SAFE_BOX, SPRINGS } from "../styles/tokens";

export const Scene08: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Timeline (Scene 08 = 2940..3300, local 0..360):
  // 1:39.0 (f=30): Red diff panel (2 rules deleted from click-option-conflicts)
  // 1:41.0 (f=90): Score drops to 3/13
  // 1:43.0 (f=150): Gate identifies effective gap -> appends 1 exact-message clarification
  // 1:46.0 (f=240): Score rockets back to 13/13 + Harbor re-run nop 0.0 / oracle 1.0

  const sabotageVisible = frame >= 30;
  const dropP = spring({ frame: Math.max(0, frame - 75), fps, config: SPRINGS.snappy });
  const repairP = spring({ frame: Math.max(0, frame - 235), fps, config: SPRINGS.heavyStamp });
  const gateBannerP = spring({ frame: Math.max(0, frame - 150), fps, config: SPRINGS.snappy });

  const isRepaired = frame >= 235;
  const isSabotaged = frame >= 75 && !isRepaired;

  const barRatio = isRepaired
    ? interpolate(repairP, [0, 1], [3 / 13, 1.0])
    : isSabotaged
    ? interpolate(dropP, [0, 1], [1.0, 3 / 13])
    : 1.0;

  const displayCount = Math.round(barRatio * 13);
  const barColor = isRepaired
    ? PALETTE.passGreen
    : isSabotaged
    ? PALETTE.failRed
    : PALETTE.accentOrange;

  return (
    <AbsoluteFill>
      <CanvasBackground
        glowColor={isRepaired ? PALETTE.passGreen : PALETTE.failRed}
        glowOpacity={0.2}
      />
      <SceneHeader
        title="POSITIVE CONTROL // PROVING THE GATE WORKS"
        rightBadge={FACTS.positiveControl.targetTask}
        rightBadgeColor={isRepaired ? PALETTE.passGreen : PALETTE.accentOrange}
      />

      <div
        style={{
          position: "absolute",
          top: 146,
          left: SAFE_BOX.marginX,
          right: SAFE_BOX.marginX,
          bottom: 176,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 24,
        }}
      >
        {/* Top: Sabotage Panel + Gate Repair Banner */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
          <div
            style={{
              backgroundColor: PALETTE.diffDelBg,
              border: `2px solid ${PALETTE.failRed}`,
              borderRadius: 14,
              padding: "24px 28px",
              opacity: sabotageVisible ? 1 : 0,
            }}
          >
            <div
              style={{
                fontFamily: FONTS.mono,
                fontSize: 14,
                fontWeight: 700,
                color: PALETTE.failRed,
                letterSpacing: "0.08em",
                marginBottom: 8,
              }}
            >
              1:39.0 // CONTROLLED SABOTAGE
            </div>
            <div
              style={{
                fontFamily: FONTS.display,
                fontWeight: 700,
                fontSize: 28,
                color: PALETTE.textPrimary,
                lineHeight: 1.25,
              }}
            >
              2 rules deleted from {FACTS.positiveControl.targetTask} instruction.md
            </div>
          </div>

          <div
            style={{
              backgroundColor: PALETTE.diffAddBg,
              border: `2px solid ${PALETTE.passGreen}`,
              borderRadius: 14,
              padding: "24px 28px",
              opacity: frame >= 150 ? gateBannerP : 0,
              visibility: frame >= 150 ? "visible" : "hidden",
              transform: `translateY(${frame >= 150 ? interpolate(gateBannerP, [0, 1], [12, 0]) : 12}px)`,
            }}
          >
            <div
              style={{
                fontFamily: FONTS.mono,
                fontSize: 14,
                fontWeight: 700,
                color: PALETTE.passGreen,
                letterSpacing: "0.08em",
                marginBottom: 8,
              }}
            >
              1:43.0 // GATE REPAIR PULSE
            </div>
            <div
              style={{
                fontFamily: FONTS.sans,
                fontWeight: 600,
                fontSize: 23,
                color: PALETTE.textPrimary,
                lineHeight: 1.32,
              }}
            >
              Gate isolates effective gap -&gt; appends 1 exact-message clarification
            </div>
            <div
              style={{
                fontFamily: FONTS.mono,
                fontSize: 15,
                color: PALETTE.accentOrange,
                marginTop: 8,
              }}
            >
              ({FACTS.positiveControl.ignoredNote})
            </div>
          </div>
        </div>

        {/* Center: Vertically Centered Score Bar + Exact + Clarification Line Beneath */}
        <div
          style={{
            flex: 1,
            backgroundColor: PALETTE.bgNavy,
            border: `2px solid ${barColor}88`,
            borderRadius: 16,
            padding: "32px 44px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 22,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <div>
              <div
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 16,
                  fontWeight: 700,
                  color: PALETTE.textSecondary,
                  letterSpacing: "0.08em",
                }}
              >
                BLIND SOLVER PASS RATE // {FACTS.positiveControl.targetTask}
              </div>
              <div
                style={{
                  fontFamily: FONTS.mono,
                  fontWeight: 700,
                  fontSize: 84,
                  color: barColor,
                  fontVariantNumeric: "tabular-nums",
                  lineHeight: 1.05,
                  marginTop: 6,
                }}
              >
                {displayCount} / 13
              </div>
            </div>

            {frame >= 245 ? (
              <StampBadge
                label={`Harbor re-run: ${FACTS.positiveControl.harborReRun}`}
                tone="pass"
                enterFrame={245}
                fontSize={22}
                padding="10px 20px"
              />
            ) : null}
          </div>

          {/* Bar Track */}
          <div
            style={{
              width: "100%",
              height: 44,
              backgroundColor: PALETTE.bgDeep,
              borderRadius: 10,
              border: "1px solid rgba(148, 163, 184, 0.22)",
              overflow: "hidden",
              padding: 4,
            }}
          >
            <div
              style={{
                width: `${barRatio * 100}%`,
                height: "100%",
                backgroundColor: barColor,
                borderRadius: 7,
                boxShadow: `0 0 24px ${barColor}99`,
              }}
            />
          </div>

          {/* Exact + Clarification Line directly beneath the bar (reveals at 1:43 / f=150) */}
          <div
            style={{
              backgroundColor: PALETTE.diffAddBg,
              borderLeft: `5px solid ${PALETTE.passGreen}`,
              borderRadius: 8,
              padding: "14px 20px",
              fontFamily: FONTS.mono,
              fontSize: 20,
              fontWeight: 700,
              color: PALETTE.textPrimary,
              opacity: frame >= 150 ? gateBannerP : 0,
              visibility: frame >= 150 ? "visible" : "hidden",
              transform: `translateY(${frame >= 150 ? interpolate(gateBannerP, [0, 1], [10, 0]) : 10}px)`,
            }}
          >
            + Clarification appended: 1 exact-message clarification ({FACTS.positiveControl.ignoredNote})
          </div>
        </div>
      </div>

      <LowerThirdCaption
        text="Deleted 2 rules. Gate fixed the exact bottleneck—and added zero noise."
        enterFrame={245}
      />
    </AbsoluteFill>
  );
};

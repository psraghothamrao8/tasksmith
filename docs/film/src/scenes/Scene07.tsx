import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CanvasBackground } from "../components/CanvasBackground";
import { LowerThirdCaption } from "../components/LowerThirdCaption";
import { SceneHeader } from "../components/SceneHeader";
import { FACTS } from "../data/facts";
import { FONTS, PALETTE, SAFE_BOX, SPRINGS } from "../styles/tokens";

export const Scene07: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftP = spring({ frame: Math.max(0, frame - 12), fps, config: SPRINGS.snappy });
  const rightP = spring({ frame: Math.max(0, frame - 42), fps, config: SPRINGS.snappy });
  const chipsP = spring({ frame: Math.max(0, frame - 95), fps, config: SPRINGS.snappy });

  // 92-dot matrix (12 cols x 8 rows = 96 slots, render 92 dots, 91 emerald + 1 orange/amber)
  const dots = Array.from({ length: FACTS.blindSolver.totalTests }, (_, i) => i);

  return (
    <AbsoluteFill>
      <CanvasBackground glowOpacity={0.22} />
      <SceneHeader
        title="BLIND SOLVER VERDICT // GEMINI FLASH"
        rightBadge="FAIR · SOLVABLE · NOT TRIVIAL"
        rightBadgeColor={PALETTE.accentOrange}
      />

      <div
        style={{
          position: "absolute",
          top: 196,
          left: SAFE_BOX.marginX,
          right: SAFE_BOX.marginX,
          height: 540,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 32,
          alignItems: "stretch",
        }}
      >
        {/* Left: 91 / 92 Hidden feature tests passed + 92-dot matrix */}
        <div
          style={{
            backgroundColor: PALETTE.bgNavy,
            border: `2px solid ${PALETTE.passGreen}88`,
            borderRadius: 16,
            padding: "26px 32px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 20,
            opacity: leftP,
            transform: `translateY(${interpolate(leftP, [0, 1], [18, 0])}px)`,
          }}
        >
          <div>
            <div
              style={{
                fontFamily: FONTS.mono,
                fontSize: 15,
                fontWeight: 700,
                color: PALETTE.passGreen,
                letterSpacing: "0.08em",
                marginBottom: 8,
              }}
            >
              FEATURE COVERAGE
            </div>
            <div
              style={{
                fontFamily: FONTS.mono,
                fontWeight: 700,
                fontSize: 96,
                lineHeight: 1.0,
                color: PALETTE.passGreen,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              91 / 92
            </div>
            <div
              style={{
                fontFamily: FONTS.sans,
                fontWeight: 600,
                fontSize: 26,
                color: PALETTE.textPrimary,
                marginTop: 10,
              }}
            >
              Hidden feature tests passed
            </div>
          </div>

          {/* 92-dot matrix */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(12, 1fr)",
              gap: 10,
              backgroundColor: PALETTE.bgDeep,
              borderRadius: 12,
              padding: 18,
              border: "1px solid rgba(148, 163, 184, 0.14)",
            }}
          >
            {dots.map((idx) => {
              const dotEnter = 22 + Math.floor(idx * 0.65);
              const active = frame >= dotEnter;
              const isMissed = idx === 91;
              return (
                <div
                  key={idx}
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: 99,
                    backgroundColor: !active
                      ? "rgba(148, 163, 184, 0.16)"
                      : isMissed
                      ? PALETTE.accentOrange
                      : PALETTE.passGreen,
                    boxShadow: active
                      ? isMissed
                        ? `0 0 12px ${PALETTE.accentOrange}`
                        : `0 0 10px rgba(16, 185, 129, 0.45)`
                      : "none",
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* Right: 2 / 5 Tasks lost to Click regressions */}
        <div
          style={{
            backgroundColor: PALETTE.bgNavy,
            border: `2px solid ${PALETTE.failRed}88`,
            borderRadius: 16,
            padding: "26px 32px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: 20,
            opacity: rightP,
            transform: `translateY(${interpolate(rightP, [0, 1], [18, 0])}px)`,
          }}
        >
          <div>
            <div
              style={{
                fontFamily: FONTS.mono,
                fontSize: 15,
                fontWeight: 700,
                color: PALETTE.failRed,
                letterSpacing: "0.08em",
                marginBottom: 8,
              }}
            >
              EXISTING SUITE ({FACTS.target.baselineTestsFormatted} TESTS)
            </div>
            <div
              style={{
                fontFamily: FONTS.mono,
                fontWeight: 700,
                fontSize: 96,
                lineHeight: 1.0,
                color: PALETTE.accentOrange,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              2 / 5
            </div>
            <div
              style={{
                fontFamily: FONTS.sans,
                fontWeight: 600,
                fontSize: 26,
                color: PALETTE.textPrimary,
                marginTop: 10,
              }}
            >
              Tasks lost to Click regressions
            </div>
          </div>

          {/* Two forensic regression chips at 1:31.5 (local 95) */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 16,
              opacity: frame >= 95 ? chipsP : 0,
              transform: `translateY(${frame >= 95 ? interpolate(chipsP, [0, 1], [14, 0]) : 14}px)`,
            }}
          >
            {FACTS.blindSolver.regressions.map((reg) => (
              <div
                key={reg.id}
                style={{
                  backgroundColor: PALETTE.diffDelBg,
                  border: `1.5px solid ${PALETTE.failRed}`,
                  borderLeft: `6px solid ${PALETTE.failRed}`,
                  borderRadius: 10,
                  padding: "18px 22px",
                }}
              >
                <div
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 14,
                    fontWeight: 700,
                    color: PALETTE.failRed,
                    marginBottom: 6,
                  }}
                >
                  {reg.id.toUpperCase()}
                </div>
                <div
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 19,
                    fontWeight: 600,
                    color: PALETTE.textPrimary,
                    lineHeight: 1.4,
                  }}
                >
                  {reg.detail}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <LowerThirdCaption
        text="Specs are crystal clear—yet real engineering traps still separate strong agents."
        enterFrame={115}
      />
    </AbsoluteFill>
  );
};

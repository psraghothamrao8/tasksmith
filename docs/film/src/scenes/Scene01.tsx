import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CanvasBackground } from "../components/CanvasBackground";
import { LowerThirdCaption } from "../components/LowerThirdCaption";
import { TasksmithMark } from "../components/TasksmithMark";
import { FACTS } from "../data/facts";
import { FONTS, PALETTE, SAFE_BOX, SPRINGS } from "../styles/tokens";

const FAILURE_MODES = [
  { num: "01", title: "1. Weak tests.", sub: "Passing checks that miss real bugs." },
  { num: "02", title: "2. Cheatable verifiers.", sub: "Agents tamper with pytest or conftest." },
  { num: "03", title: "3. Ambiguous specs.", sub: "Hidden requirements left unstated." },
];

export const Scene01: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const introP = spring({
    frame: Math.max(0, frame - 15),
    fps,
    config: SPRINGS.snappy,
  });

  // Laser scanline wipe at 0:07.5 (frame 225..248)
  const laserX = interpolate(frame, [222, 248], [-120, 2040], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const revealWordmark = frame >= 230;
  const wordmarkP = spring({
    frame: Math.max(0, frame - 230),
    fps,
    config: SPRINGS.heavyStamp,
  });

  // 10f hard directional wipe left at end (320..330)
  const exitOffset = interpolate(frame, [320, 330], [0, -1920], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ transform: `translateX(${exitOffset}px)` }}>
      <CanvasBackground
        glowColor={revealWordmark ? PALETTE.brandBlue : PALETTE.failRed}
        glowOpacity={revealWordmark ? 0.3 : 0.14}
      />

      {!revealWordmark ? (
        <AbsoluteFill
          style={{
            padding: `${SAFE_BOX.marginY}px ${SAFE_BOX.marginX}px`,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {/* Headline */}
          <div
            style={{
              fontFamily: FONTS.display,
              fontWeight: 700,
              fontSize: 60,
              lineHeight: 1.08,
              letterSpacing: "-0.025em",
              color: PALETTE.textPrimary,
              marginBottom: 56,
              opacity: introP,
              transform: `translateY(${interpolate(introP, [0, 1], [16, 0])}px)`,
              textAlign: "center",
            }}
          >
            AI benchmarks fail in three silent ways:
          </div>

          {/* 3 Staggered Failure Cards (0:02.5=75, 0:04.0=120, 0:05.5=165) */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 28,
              width: "100%",
              maxWidth: 1640,
            }}
          >
            {FAILURE_MODES.map((m, idx) => {
              const cardEnter = 75 + idx * 45;
              const p = spring({
                frame: Math.max(0, frame - cardEnter),
                fps,
                config: SPRINGS.heavyStamp,
              });
              const visible = frame >= cardEnter;
              return (
                <div
                  key={m.num}
                  style={{
                    backgroundColor: PALETTE.bgNavy,
                    border: `2px solid ${PALETTE.failRed}aa`,
                    borderTop: `5px solid ${PALETTE.failRed}`,
                    borderRadius: 14,
                    padding: "36px 32px",
                    opacity: visible ? interpolate(p, [0, 0.5, 1], [0, 1, 1]) : 0,
                    transform: `scale(${visible ? interpolate(p, [0, 1], [1.14, 1]) : 0.9})`,
                    boxShadow: "0 20px 50px rgba(244, 63, 94, 0.14)",
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 15,
                      fontWeight: 700,
                      color: PALETTE.failRed,
                      letterSpacing: "0.1em",
                      marginBottom: 14,
                    }}
                  >
                    FAILURE MODE // {m.num}
                  </div>
                  <div
                    style={{
                      fontFamily: FONTS.display,
                      fontWeight: 700,
                      fontSize: 40,
                      lineHeight: 1.12,
                      color: PALETTE.textPrimary,
                      marginBottom: 14,
                    }}
                  >
                    {m.title}
                  </div>
                  <div
                    style={{
                      fontFamily: FONTS.sans,
                      fontWeight: 500,
                      fontSize: 22,
                      lineHeight: 1.4,
                      color: PALETTE.textSecondary,
                    }}
                  >
                    {m.sub}
                  </div>
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            paddingBottom: 60,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 24,
              transform: `scale(${interpolate(wordmarkP, [0, 1], [0.92, 1])})`,
              opacity: interpolate(wordmarkP, [0, 0.4, 1], [0, 1, 1]),
            }}
          >
            <div
              style={{
                fontFamily: FONTS.mono,
                fontSize: 20,
                fontWeight: 700,
                letterSpacing: "0.18em",
                color: PALETTE.accentOrange,
              }}
            >
              MEET
            </div>
            <TasksmithMark size={92} wordmarkSize={106} />
          </div>
          <LowerThirdCaption text={FACTS.brand.shortSubtitle} enterFrame={255} centered />
        </AbsoluteFill>
      )}

      {/* Orange horizontal laser scanline */}
      {frame >= 220 && frame <= 252 ? (
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: laserX,
            width: 14,
            backgroundColor: PALETTE.accentOrange,
            boxShadow: `0 0 60px 24px ${PALETTE.accentOrange}`,
            zIndex: 60,
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

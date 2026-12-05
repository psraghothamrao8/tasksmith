import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CanvasBackground } from "../components/CanvasBackground";
import { TasksmithMark } from "../components/TasksmithMark";
import { FACTS } from "../data/facts";
import { FONTS, PALETTE, SPRINGS } from "../styles/tokens";

export const Scene12: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const markP = spring({ frame: Math.max(0, frame - 4), fps, config: SPRINGS.snappy });
  const pitchP = spring({ frame: Math.max(0, frame - 22), fps, config: SPRINGS.snappy });
  const pillP = spring({ frame: Math.max(0, frame - 40), fps, config: SPRINGS.snappy });

  // Gentle breathing radial backlight behind wordmark
  const breath = 0.22 + 0.08 * Math.sin(frame * 0.06);

  return (
    <AbsoluteFill>
      <CanvasBackground glowColor={PALETTE.brandBlue} glowOpacity={breath} />

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: "72px 96px",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 44,
            maxWidth: 1320,
          }}
        >
          {/* Wordmark + forge bracket mark */}
          <div
            style={{
              opacity: markP,
              transform: `translateY(${interpolate(markP, [0, 1], [16, 0])}px)`,
            }}
          >
            <TasksmithMark size={92} wordmarkSize={100} />
          </div>

          {/* Pitch Statement (Space Grotesk 600, 34px, max-width 1280px, centered) */}
          <div
            style={{
              fontFamily: FONTS.display,
              fontWeight: 600,
              fontSize: 34,
              lineHeight: 1.38,
              color: PALETTE.textPrimary,
              textAlign: "center",
              maxWidth: 1280,
              opacity: pitchP,
              transform: `translateY(${interpolate(pitchP, [0, 1], [16, 0])}px)`,
            }}
          >
            {FACTS.brand.heroPitch}
          </div>

          {/* Footer Monospace Pill */}
          <div
            style={{
              fontFamily: FONTS.mono,
              fontWeight: 600,
              fontSize: 22,
              color: PALETTE.accentOrange,
              backgroundColor: PALETTE.bgNavy,
              border: `1.5px solid ${PALETTE.accentOrange}77`,
              borderRadius: 99,
              padding: "14px 36px",
              opacity: pillP,
              transform: `translateY(${interpolate(pillP, [0, 1], [14, 0])}px)`,
              boxShadow: "0 14px 40px rgba(2, 8, 20, 0.6)",
            }}
          >
            {FACTS.brand.repo}  ·  {FACTS.brand.event}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

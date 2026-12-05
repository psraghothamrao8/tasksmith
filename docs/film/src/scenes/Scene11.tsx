import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CanvasBackground } from "../components/CanvasBackground";
import { SceneHeader } from "../components/SceneHeader";
import { FACTS } from "../data/facts";
import { FONTS, PALETTE, SAFE_BOX, SPRINGS } from "../styles/tokens";

export const Scene11: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 12f smooth zoom-out fade into Scene 12 (228..240)
  const exitOpacity = interpolate(frame, [228, 240], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitScale = interpolate(frame, [228, 240], [1, 0.94], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const accentColor = (a: "orange" | "green" | "blue") => {
    if (a === "green") return PALETTE.passGreen;
    if (a === "blue") return PALETTE.brandBlue;
    return PALETTE.accentOrange;
  };

  return (
    <AbsoluteFill style={{ opacity: exitOpacity, transform: `scale(${exitScale})` }}>
      <CanvasBackground glowOpacity={0.26} />
      <SceneHeader
        title="FINAL SCORECARD TELEMETRY LOCK // PALLETS/CLICK 8.5.1"
        rightBadge="AUDIT VERIFIED"
        rightBadgeColor={PALETTE.passGreen}
      />

      {/* Full-bleed 3x2 Telemetry Bento Grid */}
      <div
        style={{
          position: "absolute",
          top: 150,
          left: SAFE_BOX.marginX,
          right: SAFE_BOX.marginX,
          bottom: 84,
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gridTemplateRows: "repeat(2, 1fr)",
          gap: 26,
        }}
      >
        {FACTS.scorecard.map((tile, idx) => {
          // 6 tiles snap in across 1.8s = 54 frames (9 frames apart)
          const enter = 8 + idx * 9;
          const visible = frame >= enter;
          const p = spring({
            frame: Math.max(0, frame - enter),
            fps,
            config: SPRINGS.heavyStamp,
          });
          const color = accentColor(tile.accent);

          return (
            <div
              key={tile.label}
              style={{
                position: "relative",
                backgroundColor: PALETTE.bgNavy,
                border: `1.5px solid ${color}66`,
                borderRadius: 16,
                padding: "32px 24px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                alignItems: "center",
                textAlign: "center",
                opacity: visible ? interpolate(p, [0, 0.4, 1], [0, 1, 1]) : 0,
                transform: `scale(${visible ? interpolate(p, [0, 1], [1.08, 1]) : 0.92})`,
                boxShadow: "0 18px 44px rgba(2, 8, 20, 0.55)",
              }}
            >
              {/* Orange/Accent corner brackets */}
              <div
                style={{
                  position: "absolute",
                  top: 14,
                  right: 14,
                  width: 14,
                  height: 14,
                  borderTop: `3px solid ${PALETTE.accentOrange}`,
                  borderRight: `3px solid ${PALETTE.accentOrange}`,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: 14,
                  left: 14,
                  width: 14,
                  height: 14,
                  borderBottom: `3px solid ${PALETTE.accentOrange}`,
                  borderLeft: `3px solid ${PALETTE.accentOrange}`,
                }}
              />

              <div
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 14,
                  fontWeight: 700,
                  color: PALETTE.textSecondary,
                  letterSpacing: "0.1em",
                }}
              >
                METRIC 0{idx + 1} // LOCKED
              </div>

              <div
                style={{
                  fontFamily: FONTS.mono,
                  fontWeight: 700,
                  fontSize: 64,
                  lineHeight: 1.06,
                  letterSpacing: "-0.02em",
                  color: color === PALETTE.brandBlue ? PALETTE.textPrimary : color,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {tile.metric}
              </div>

              <div
                style={{
                  fontFamily: FONTS.sans,
                  fontWeight: 600,
                  fontSize: 22,
                  color: PALETTE.textPrimary,
                  lineHeight: 1.3,
                  maxWidth: 460,
                }}
              >
                {tile.label}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

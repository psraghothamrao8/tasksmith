import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { PALETTE } from "../styles/tokens";

export const CanvasBackground: React.FC<{
  glowColor?: string;
  glowOpacity?: number;
  vertical?: boolean;
}> = ({ glowColor = PALETTE.brandBlue, glowOpacity = 0.22, vertical = false }) => {
  const frame = useCurrentFrame();
  // Subtle deterministic grain jitter every 2 frames
  const grainOffsetX = ((frame >> 1) * 37) % 120;
  const grainOffsetY = ((frame >> 1) * 53) % 120;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: PALETTE.bgDeep,
        overflow: "hidden",
      }}
    >
      {/* Top-center radial brand glow */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: vertical
            ? `radial-gradient(ellipse 90% 45% at 50% 18%, ${glowColor}38 0%, transparent 72%)`
            : `radial-gradient(ellipse 75% 55% at 50% 0%, ${glowColor} 0%, transparent 72%)`,
          opacity: glowOpacity,
        }}
      />

      {/* 40x40px hairline engineering grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `
            linear-gradient(to right, ${PALETTE.gridLine} 1px, transparent 1px),
            linear-gradient(to bottom, ${PALETTE.gridLine} 1px, transparent 1px)
          `,
          backgroundSize: "40px 40px",
        }}
      />

      {/* Subtle vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 50%, transparent 55%, rgba(3, 8, 18, 0.55) 100%)",
        }}
      />

      {/* 3% monochromatic SVG noise film grain */}
      <svg
        width="100%"
        height="100%"
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.032,
          pointerEvents: "none",
          mixBlendMode: "overlay",
        }}
      >
        <defs>
          <filter id="ts-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.82"
              numOctaves="2"
              seed={(frame >> 1) % 24}
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
        <rect
          x={-grainOffsetX}
          y={-grainOffsetY}
          width="140%"
          height="140%"
          filter="url(#ts-grain)"
        />
      </svg>
    </AbsoluteFill>
  );
};

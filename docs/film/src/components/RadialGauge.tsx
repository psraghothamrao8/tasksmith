import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTS, PALETTE, SPRINGS } from "../styles/tokens";

export const RadialGauge: React.FC<{
  value: number;
  label: string;
  enterFrame?: number;
  size?: number;
  strokeWidth?: number;
}> = ({ value, label, enterFrame = 0, size = 132, strokeWidth = 10 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({
    frame: Math.max(0, frame - enterFrame),
    fps,
    config: SPRINGS.dataReveal,
  });

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const targetRatio = Math.max(0, Math.min(1, value));
  const animatedRatio = interpolate(progress, [0, 1], [0, targetRatio]);
  const dashOffset = circumference * (1 - animatedRatio);
  const color = value >= 0.99 ? PALETTE.passGreen : PALETTE.accentOrange;

  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(148, 163, 184, 0.16)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <span
          style={{
            fontFamily: FONTS.mono,
            fontWeight: 700,
            fontSize: Math.round(size * 0.24),
            fontVariantNumeric: "tabular-nums",
            color: PALETTE.textPrimary,
          }}
        >
          {label}
        </span>
        <span
          style={{
            fontFamily: FONTS.mono,
            fontSize: 11,
            letterSpacing: "0.08em",
            color: PALETTE.textSecondary,
          }}
        >
          MUTATION
        </span>
      </div>
    </div>
  );
};

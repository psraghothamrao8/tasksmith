import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTS, PALETTE, SPRINGS } from "../styles/tokens";

export const StampBadge: React.FC<{
  label: string;
  tone: "pass" | "fail" | "orange" | "neutral";
  enterFrame?: number;
  fontSize?: number;
  padding?: string;
}> = ({ label, tone, enterFrame = 0, fontSize = 18, padding = "7px 14px" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < enterFrame) {
    return null;
  }

  const p = spring({
    frame: frame - enterFrame,
    fps,
    config: SPRINGS.heavyStamp,
  });

  const scale = interpolate(p, [0, 1], [1.35, 1]);
  const opacity = interpolate(p, [0, 0.4, 1], [0, 1, 1]);

  const colors = {
    pass: {
      fg: PALETTE.passGreen,
      bg: "rgba(16, 185, 129, 0.14)",
      bd: "rgba(16, 185, 129, 0.55)",
    },
    fail: {
      fg: PALETTE.failRed,
      bg: "rgba(244, 63, 94, 0.16)",
      bd: "rgba(244, 63, 94, 0.65)",
    },
    orange: {
      fg: PALETTE.accentOrange,
      bg: "rgba(255, 154, 60, 0.14)",
      bd: "rgba(255, 154, 60, 0.55)",
    },
    neutral: {
      fg: PALETTE.textSecondary,
      bg: "rgba(148, 163, 184, 0.12)",
      bd: "rgba(148, 163, 184, 0.35)",
    },
  }[tone];

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: FONTS.mono,
        fontWeight: 700,
        fontSize,
        fontVariantNumeric: "tabular-nums",
        color: colors.fg,
        backgroundColor: colors.bg,
        border: `1.5px solid ${colors.bd}`,
        borderRadius: 7,
        padding,
        transform: `scale(${scale})`,
        opacity,
        letterSpacing: "0.04em",
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </span>
  );
};

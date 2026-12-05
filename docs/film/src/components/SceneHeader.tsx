import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTS, PALETTE, SAFE_BOX, SPRINGS } from "../styles/tokens";

export const SceneHeader: React.FC<{
  title: string;
  rightBadge?: string;
  rightBadgeColor?: string;
  accentColor?: string;
  enterFrame?: number;
}> = ({
  title,
  rightBadge,
  rightBadgeColor = PALETTE.accentOrange,
  accentColor = PALETTE.accentOrange,
  enterFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({
    frame: Math.max(0, frame - enterFrame),
    fps,
    config: SPRINGS.snappy,
  });

  const opacity = interpolate(progress, [0, 1], [0, 1]);
  const translateY = interpolate(progress, [0, 1], [-12, 0]);

  return (
    <div
      style={{
        position: "absolute",
        top: 56,
        left: SAFE_BOX.marginX,
        right: SAFE_BOX.marginX,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        borderBottom: "1px solid rgba(148, 163, 184, 0.16)",
        paddingBottom: 16,
        opacity,
        transform: `translateY(${translateY}px)`,
        zIndex: 40,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: 2,
            backgroundColor: accentColor,
            boxShadow: `0 0 12px ${accentColor}`,
          }}
        />
        <span
          style={{
            fontFamily: FONTS.mono,
            fontWeight: 700,
            fontSize: 22,
            letterSpacing: "0.08em",
            color: PALETTE.textPrimary,
          }}
        >
          {title}
        </span>
      </div>

      {rightBadge ? (
        <div
          style={{
            fontFamily: FONTS.mono,
            fontWeight: 700,
            fontSize: 18,
            letterSpacing: "0.06em",
            color: rightBadgeColor,
            backgroundColor: "rgba(11, 31, 58, 0.9)",
            border: `1px solid ${rightBadgeColor}55`,
            borderRadius: 6,
            padding: "6px 14px",
          }}
        >
          {rightBadge}
        </div>
      ) : null}
    </div>
  );
};

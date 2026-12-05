import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTS, PALETTE, SAFE_BOX, SPRINGS } from "../styles/tokens";

export const LowerThirdCaption: React.FC<{
  text: string;
  enterFrame?: number;
  centered?: boolean;
}> = ({ text, enterFrame = 0, centered = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - enterFrame);
  const progress = spring({
    frame: localFrame,
    fps,
    config: SPRINGS.snappy,
  });

  if (frame < enterFrame) {
    return null;
  }

  const translateY = interpolate(progress, [0, 1], [18, 0]);
  const opacity = interpolate(progress, [0, 0.6, 1], [0, 0.9, 1]);

  return (
    <div
      style={{
        position: "absolute",
        bottom: 64,
        left: centered ? 0 : SAFE_BOX.marginX,
        right: centered ? 0 : SAFE_BOX.marginX,
        display: "flex",
        justifyContent: centered ? "center" : "flex-start",
        pointerEvents: "none",
        opacity,
        transform: `translateY(${translateY}px)`,
        zIndex: 50,
      }}
    >
      <div
        style={{
          fontFamily: FONTS.sans,
          fontWeight: 500,
          fontSize: 30,
          lineHeight: 1.32,
          color: PALETTE.textPrimary,
          backgroundColor: "rgba(7, 20, 38, 0.90)",
          border: "1px solid rgba(148, 163, 184, 0.22)",
          borderLeft: `4px solid ${PALETTE.accentOrange}`,
          borderRadius: 10,
          padding: "14px 26px",
          boxShadow: "0 12px 32px rgba(2, 8, 20, 0.55)",
          maxWidth: 1420,
          letterSpacing: "-0.01em",
        }}
      >
        {text}
      </div>
    </div>
  );
};

import React from "react";
import { FONTS, PALETTE } from "../styles/tokens";

export const TasksmithMark: React.FC<{
  size?: number;
  showWordmark?: boolean;
  wordmarkSize?: number;
}> = ({ size = 64, showWordmark = true, wordmarkSize = 96 }) => {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: Math.round(wordmarkSize * 0.24),
      }}
    >
      {/* Precision Anvil / Forge Bracket Mark */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        style={{ flexShrink: 0 }}
      >
        <rect
          x="3"
          y="3"
          width="58"
          height="58"
          rx="12"
          fill={PALETTE.bgNavy}
          stroke={PALETTE.accentOrange}
          strokeWidth="2.5"
        />
        {/* Left forge bracket */}
        <path
          d="M22 18H14V46H22"
          stroke={PALETTE.textPrimary}
          strokeWidth="3.5"
          strokeLinecap="square"
        />
        {/* Right forge bracket */}
        <path
          d="M42 18H50V46H42"
          stroke={PALETTE.textPrimary}
          strokeWidth="3.5"
          strokeLinecap="square"
        />
        {/* Anvil / Hammer core */}
        <path
          d="M23 25H41L37 33H27L23 25Z"
          fill={PALETTE.accentOrange}
        />
        <rect x="28" y="34" width="8" height="9" rx="1.5" fill={PALETTE.accentAmber} />
        <rect x="23" y="42" width="18" height="3.5" rx="1.5" fill={PALETTE.accentOrange} />
      </svg>

      {showWordmark ? (
        <span
          style={{
            fontFamily: FONTS.display,
            fontWeight: 700,
            fontSize: wordmarkSize,
            lineHeight: 1.0,
            letterSpacing: "-0.03em",
            color: PALETTE.textPrimary,
            textShadow: `0 0 42px rgba(27, 79, 138, 0.85)`,
          }}
        >
          TASK<span style={{ color: PALETTE.accentOrange }}>SMITH</span>
        </span>
      ) : null}
    </div>
  );
};

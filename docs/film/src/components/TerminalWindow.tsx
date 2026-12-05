import React from "react";
import { useCurrentFrame } from "remotion";
import { FONTS, PALETTE } from "../styles/tokens";

export interface TerminalLine {
  text: string;
  startFrame: number;
  tone?: "ok" | "cmd" | "info" | "warn" | "error";
}

export const TerminalWindow: React.FC<{
  title: string;
  command?: string;
  commandStartFrame?: number;
  lines: TerminalLine[];
  width?: number | string;
  height?: number | string;
  fontSize?: number;
}> = ({
  title,
  command,
  commandStartFrame = 10,
  lines,
  width = "100%",
  height = "auto",
  fontSize = 20,
}) => {
  const frame = useCurrentFrame();

  // Typing at 2 chars per frame (60 chars/sec)
  const charsTyped = command
    ? Math.max(0, Math.min(command.length, (frame - commandStartFrame) * 2))
    : 0;
  const typedText = command ? command.slice(0, charsTyped) : "";
  const cursorVisible = Math.floor(frame / 10) % 2 === 0;

  const toneColor = (tone?: TerminalLine["tone"]) => {
    switch (tone) {
      case "ok":
        return PALETTE.passGreen;
      case "warn":
        return PALETTE.accentOrange;
      case "error":
        return PALETTE.failRed;
      case "cmd":
        return PALETTE.textPrimary;
      default:
        return PALETTE.textSecondary;
    }
  };

  return (
    <div
      style={{
        width,
        height,
        backgroundColor: PALETTE.bgNavy,
        border: "1px solid rgba(148, 163, 184, 0.22)",
        borderRadius: 14,
        overflow: "hidden",
        boxShadow: "0 20px 50px rgba(2, 8, 20, 0.65)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Window chrome */}
      <div
        style={{
          height: 44,
          backgroundColor: PALETTE.bgElevated,
          borderBottom: "1px solid rgba(148, 163, 184, 0.14)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 18px",
        }}
      >
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ width: 11, height: 11, borderRadius: 99, backgroundColor: "#f43f5e88" }} />
          <div style={{ width: 11, height: 11, borderRadius: 99, backgroundColor: "#ff9a3c88" }} />
          <div style={{ width: 11, height: 11, borderRadius: 99, backgroundColor: "#10b98188" }} />
        </div>
        <span
          style={{
            fontFamily: FONTS.mono,
            fontSize: 14,
            fontWeight: 500,
            color: PALETTE.textSecondary,
          }}
        >
          {title}
        </span>
        <div style={{ width: 45 }} />
      </div>

      {/* Body */}
      <div
        style={{
          padding: "24px 26px",
          fontFamily: FONTS.mono,
          fontSize,
          lineHeight: 1.55,
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        {command ? (
          <div style={{ color: PALETTE.textPrimary, fontWeight: 700, minHeight: fontSize * 1.6 }}>
            <span style={{ color: PALETTE.accentOrange }}>{typedText.slice(0, 1)}</span>
            <span>{typedText.slice(1)}</span>
            {cursorVisible && frame >= commandStartFrame ? (
              <span
                style={{
                  display: "inline-block",
                  width: 11,
                  height: fontSize * 1.05,
                  backgroundColor: PALETTE.accentOrange,
                  verticalAlign: "middle",
                  marginLeft: 4,
                }}
              />
            ) : null}
          </div>
        ) : null}

        {lines.map((line, i) => {
          if (frame < line.startFrame) {
            return null;
          }
          const isOkPrefix = line.text.startsWith("[ok]");
          const isTasksmithPrefix = line.text.startsWith("[tasksmith]");
          return (
            <div
              key={i}
              style={{
                color: toneColor(line.tone),
                fontWeight: 500,
                wordBreak: "break-word",
              }}
            >
              {isOkPrefix ? (
                <>
                  <span style={{ color: PALETTE.passGreen, fontWeight: 700 }}>[ok]</span>
                  <span style={{ color: PALETTE.textPrimary }}>{line.text.slice(4)}</span>
                </>
              ) : isTasksmithPrefix ? (
                <>
                  <span style={{ color: PALETTE.passGreen, fontWeight: 700 }}>[tasksmith]</span>
                  <span style={{ color: PALETTE.textPrimary }}>{line.text.slice(11)}</span>
                </>
              ) : (
                line.text
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

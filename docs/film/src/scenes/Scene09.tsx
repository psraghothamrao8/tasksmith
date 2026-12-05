import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CanvasBackground } from "../components/CanvasBackground";
import { DashboardMirror } from "../components/DashboardMirror";
import { LowerThirdCaption } from "../components/LowerThirdCaption";
import { FACTS } from "../data/facts";
import { FONTS, PALETTE, SPRINGS } from "../styles/tokens";

export const Scene09: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterP = spring({ frame, fps, config: SPRINGS.snappy });

  // Pan at 1.45x zoom across Hero KPIs -> Spec Gate diff -> Light-mode flip
  const panDiffP = spring({ frame: Math.max(0, frame - 165), fps, config: SPRINGS.cameraShift });
  const panLightP = spring({ frame: Math.max(0, frame - 295), fps, config: SPRINGS.cameraShift });
  const cameraPanY =
    interpolate(panDiffP, [0, 1], [32, -26]) + interpolate(panLightP, [0, 1], [0, 18]);

  // Pull back & dissolve in last 12 frames (408..420)
  const exitOpacity = interpolate(frame, [408, 420], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitScale = interpolate(frame, [408, 420], [1, 0.94], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const showSecondCaption = frame >= 270;

  return (
    <AbsoluteFill style={{ opacity: exitOpacity }}>
      <CanvasBackground glowOpacity={0.22} />

      {/* Top floating command pill */}
      <div
        style={{
          position: "absolute",
          top: 22,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          zIndex: 40,
        }}
      >
        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: 20,
            fontWeight: 700,
            color: PALETTE.textPrimary,
            backgroundColor: PALETTE.bgNavy,
            border: `1.5px solid ${PALETTE.accentOrange}77`,
            borderRadius: 99,
            padding: "10px 28px",
            boxShadow: "0 10px 30px rgba(2, 8, 20, 0.55)",
          }}
        >
          <span style={{ color: PALETTE.accentOrange }}>$</span>{" "}
          {FACTS.dashboard.command.slice(2)}
        </div>
      </div>

      {/* 1.45x zoomed browser frame panning across Hero KPIs -> Spec Gate diff -> Light-mode flip */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          paddingTop: 18,
          transform: `scale(${interpolate(enterP, [0, 1], [1.35, 1.45]) * exitScale}) translateY(${cameraPanY}px)`,
        }}
      >
        <div
          style={{
            transform: "perspective(1800px) rotateX(3deg)",
            transformOrigin: "center center",
          }}
        >
          <DashboardMirror />
        </div>
      </AbsoluteFill>

      {!showSecondCaption ? (
        <LowerThirdCaption
          text="Every run compiles into one self-contained audit dashboard."
          enterFrame={115}
        />
      ) : (
        <LowerThirdCaption
          text="Inspect every requirement, diff, mutation score, and cheat trace."
          enterFrame={270}
        />
      )}
    </AbsoluteFill>
  );
};

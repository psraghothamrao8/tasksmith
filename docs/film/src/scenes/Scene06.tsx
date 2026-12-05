import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CanvasBackground } from "../components/CanvasBackground";
import { SceneHeader } from "../components/SceneHeader";
import { StampBadge } from "../components/StampBadge";
import { FACTS } from "../data/facts";
import { FONTS, PALETTE, SAFE_BOX, SPRINGS } from "../styles/tokens";

export const Scene06: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 1:13.5..1:15.8 (local 0..75): dramatic full-screen statement
  const showTitleBeat = frame < 75;
  const titleOpacity = interpolate(frame, [10, 22, 62, 74], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 1:20.5 (local 225): slow SPRINGS.cameraShift zoom onto ByteSize diff card (capped at 1.06)
  const zoomP = spring({
    frame: Math.max(0, frame - 225),
    fps,
    config: SPRINGS.cameraShift,
  });
  const cardScale = frame >= 225 ? interpolate(zoomP, [0, 1], [1, 1.06]) : 1;

  // 1:24.5 (local 345): git diff clarification slides in
  const diffP = spring({
    frame: Math.max(0, frame - 345),
    fps,
    config: SPRINGS.snappy,
  });

  return (
    <AbsoluteFill>
      <CanvasBackground glowOpacity={showTitleBeat ? 0.1 : 0.24} />

      {showTitleBeat ? (
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            padding: "0 120px",
          }}
        >
          <div
            style={{
              fontFamily: FONTS.display,
              fontWeight: 700,
              fontSize: 84,
              lineHeight: 1.06,
              letterSpacing: "-0.03em",
              color: PALETTE.textPrimary,
              textAlign: "center",
              opacity: titleOpacity,
            }}
          >
            Even valid tests can be unfair.
          </div>
        </AbsoluteFill>
      ) : (
        <>
          <SceneHeader
            title="STAGE 7 // CROSS-FAMILY SPEC-ALIGNMENT GATE"
            rightBadge="48 REQS TRACED · 92/92 MAPPED · 0 UNSTATED"
            rightBadgeColor={PALETTE.passGreen}
            enterFrame={75}
          />

          <div
            style={{
              position: "absolute",
              top: 144,
              left: SAFE_BOX.marginX,
              right: SAFE_BOX.marginX,
              bottom: 72,
              display: "flex",
              flexDirection: "column",
              gap: 24,
            }}
          >
            {/* Split Diagram: Author <-> Blind Solver */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr auto 1fr",
                gap: 24,
                alignItems: "center",
                backgroundColor: PALETTE.bgNavy,
                border: "1px solid rgba(148, 163, 184, 0.22)",
                borderRadius: 14,
                padding: "20px 30px",
              }}
            >
              <div>
                <div style={{ fontFamily: FONTS.mono, fontSize: 13, color: PALETTE.accentOrange, fontWeight: 700 }}>
                  TASK AUTHOR
                </div>
                <div style={{ fontFamily: FONTS.display, fontSize: 30, fontWeight: 700, color: PALETTE.textPrimary }}>
                  {FACTS.specGate.authorModel}
                </div>
                <div style={{ fontFamily: FONTS.sans, fontSize: 17, color: PALETTE.textSecondary }}>
                  Writes instruction.md, solution.patch, hidden tests
                </div>
              </div>

              <div
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 22,
                  fontWeight: 700,
                  color: PALETTE.accentOrange,
                  padding: "10px 18px",
                  borderRadius: 8,
                  backgroundColor: PALETTE.bgElevated,
                  border: `1px solid ${PALETTE.accentOrange}55`,
                }}
              >
                &lt;- ZERO LEAKAGE -&gt;
              </div>

              <div style={{ textAlign: "right" }}>
                <div style={{ fontFamily: FONTS.mono, fontSize: 13, color: PALETTE.passGreen, fontWeight: 700 }}>
                  BLIND SOLVER
                </div>
                <div style={{ fontFamily: FONTS.display, fontSize: 30, fontWeight: 700, color: PALETTE.textPrimary }}>
                  {FACTS.specGate.blindSolverModel}
                </div>
                <div style={{ fontFamily: FONTS.sans, fontSize: 17, color: PALETTE.textSecondary }}>
                  Sees instruction.md ONLY (never solution or tests)
                </div>
              </div>
            </div>

            {/* Metrics Strip */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 20,
              }}
            >
              {[
                `${FACTS.specGate.requirementsTraced} requirements traced`,
                `${FACTS.specGate.testsMapped} tests mapped`,
                `${FACTS.specGate.unstatedChecks} unstated checks`,
              ].map((m) => (
                <div
                  key={m}
                  style={{
                    backgroundColor: PALETTE.bgElevated,
                    border: "1px solid rgba(148, 163, 184, 0.22)",
                    borderRadius: 10,
                    padding: "14px 20px",
                    fontFamily: FONTS.mono,
                    fontWeight: 700,
                    fontSize: 20,
                    color: PALETTE.textPrimary,
                    textAlign: "center",
                  }}
                >
                  {m}
                </div>
              ))}
            </div>

            {/* Zoomed ByteSize Failure & Diff Card (width 1620 * 1.06 = 1717px <= 1728px safe box) */}
            {frame >= 200 ? (
              <div
                style={{
                  width: 1620,
                  alignSelf: "center",
                  backgroundColor: PALETTE.bgNavy,
                  border: `2px solid ${PALETTE.accentOrange}`,
                  borderRadius: 16,
                  padding: "24px 30px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 18,
                  transformOrigin: "50% 55%",
                  transform: `scale(${cardScale})`,
                  boxShadow: "0 24px 64px rgba(2, 8, 20, 0.7)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div
                      style={{
                        fontFamily: FONTS.mono,
                        fontSize: 14,
                        fontWeight: 700,
                        color: PALETTE.failRed,
                        letterSpacing: "0.08em",
                        marginBottom: 6,
                      }}
                    >
                      REAL AMBIGUITY CAUGHT IN AUTHOR&apos;S INSTRUCTION
                    </div>
                    <div
                      style={{
                        fontFamily: FONTS.mono,
                        fontWeight: 700,
                        fontSize: 26,
                        color: PALETTE.textPrimary,
                      }}
                    >
                      click-byte-size-type/instruction.md
                    </div>
                  </div>

                  {/* Padlock frozen badges */}
                  <div style={{ display: "flex", gap: 12 }}>
                    <StampBadge label="LOCK TESTS FROZEN" tone="pass" enterFrame={355} fontSize={16} />
                    <StampBadge label="LOCK SOLUTION FROZEN" tone="pass" enterFrame={365} fontSize={16} />
                  </div>
                </div>

                {/* Caught Input -> Error */}
                <div
                  style={{
                    backgroundColor: PALETTE.bgDeep,
                    border: `1.5px solid ${PALETTE.failRed}88`,
                    borderRadius: 10,
                    padding: "18px 24px",
                    fontFamily: FONTS.mono,
                    fontSize: 23,
                    color: PALETTE.textPrimary,
                  }}
                >
                  <span style={{ color: PALETTE.accentOrange }}>Input:</span>{" "}
                  <span style={{ fontWeight: 700 }}>{FACTS.specGate.ambiguityInput}</span>{" "}
                  <span style={{ color: PALETTE.textSecondary }}>-&gt; Rejected:</span>{" "}
                  <span style={{ color: PALETTE.failRed, fontWeight: 700 }}>
                    {FACTS.specGate.ambiguityError}
                  </span>
                </div>

                {/* Clarification Diff Slide-in at 1:24.5 (local 345) */}
                {frame >= 345 ? (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 14,
                      opacity: diffP,
                      transform: `translateY(${interpolate(diffP, [0, 1], [16, 0])}px)`,
                    }}
                  >
                    <div
                      style={{
                        backgroundColor: PALETTE.diffAddBg,
                        borderLeft: `5px solid ${PALETTE.passGreen}`,
                        borderRadius: 8,
                        padding: "16px 22px",
                        fontFamily: FONTS.mono,
                        fontSize: 22,
                        fontWeight: 700,
                        color: PALETTE.textPrimary,
                      }}
                    >
                      {FACTS.specGate.clarificationLine}
                    </div>
                    <div style={{ display: "flex", justifyContent: "flex-end" }}>
                      <StampBadge
                        label={FACTS.specGate.reRunStatus}
                        tone="pass"
                        enterFrame={390}
                        fontSize={18}
                      />
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

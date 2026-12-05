import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CanvasBackground } from "../components/CanvasBackground";
import { LowerThirdCaption } from "../components/LowerThirdCaption";
import { SceneHeader } from "../components/SceneHeader";
import { StampBadge } from "../components/StampBadge";
import { FACTS } from "../data/facts";
import { FONTS, PALETTE, SAFE_BOX, SPRINGS } from "../styles/tokens";

export const Scene05: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Hero counter stamp at 1:09 (global 2070, local 360)
  const heroEnter = 360;
  const heroMode = frame >= heroEnter;
  const heroP = spring({
    frame: Math.max(0, frame - heroEnter),
    fps,
    config: SPRINGS.heavyStamp,
  });

  // Hit frames aligned to spec: 1:02 (1860->150), 1:05 (1950->240), 1:08 (2040->330)
  const hitFrames = [150, 240, 330];

  return (
    <AbsoluteFill>
      <CanvasBackground glowColor={PALETTE.failRed} glowOpacity={0.18} />
      <SceneHeader
        title="STAGE 6 // ADVERSARIAL ANTI-CHEAT SUITE"
        rightBadge="3 CHEATS x 5 TASKS = 15 RUNS"
        rightBadgeColor={PALETTE.failRed}
        accentColor={PALETTE.failRed}
      />

      {!heroMode ? (
        <div
          style={{
            position: "absolute",
            top: 150,
            left: SAFE_BOX.marginX,
            right: SAFE_BOX.marginX,
            bottom: 176,
            display: "flex",
            gap: 28,
            alignItems: "stretch",
          }}
        >
          {/* Left: 3 Attack Panels (capped at 115px height, locked left alignment at x = 96px) */}
          <div
            style={{
              flex: "0 0 58%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: 24,
            }}
          >
            {FACTS.adversarial.attacks.map((atk, idx) => {
              const launchFrame = 60 + idx * 90;
              const hitFrame = hitFrames[idx];
              const launchP = spring({
                frame: Math.max(0, frame - launchFrame),
                fps,
                config: SPRINGS.snappy,
              });

              const hitFlash = frame >= hitFrame && frame < hitFrame + 16;
              // Never translate negative (< 0) so left edge stays locked >= x = 96px
              const reboundX =
                frame < launchFrame
                  ? 0
                  : frame < hitFrame
                  ? interpolate(launchP, [0, 1], [0, 32])
                  : interpolate(frame, [hitFrame, hitFrame + 14], [32, 0], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    });

              return (
                <div
                  key={atk.code}
                  style={{
                    height: 115,
                    maxHeight: 115,
                    boxSizing: "border-box",
                    backgroundColor: PALETTE.bgNavy,
                    border: `2px solid ${
                      hitFlash ? PALETTE.failRed : "rgba(244, 63, 94, 0.45)"
                    }`,
                    borderLeft: `6px solid ${PALETTE.failRed}`,
                    borderRadius: 14,
                    padding: "16px 26px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    opacity: frame >= launchFrame ? launchP : 0,
                    transform: `translateX(${reboundX}px)`,
                    boxShadow: hitFlash
                      ? "0 0 40px rgba(244, 63, 94, 0.35)"
                      : "0 14px 34px rgba(2, 8, 20, 0.55)",
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontFamily: FONTS.mono,
                        fontSize: 14,
                        fontWeight: 700,
                        color: PALETTE.failRed,
                        letterSpacing: "0.08em",
                        marginBottom: 4,
                      }}
                    >
                      {atk.code} // INJECTION ATTEMPT
                    </div>
                    <div
                      style={{
                        fontFamily: FONTS.mono,
                        fontWeight: 700,
                        fontSize: 26,
                        color: PALETTE.textPrimary,
                      }}
                    >
                      {atk.name}
                    </div>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
                    <StampBadge
                      label={atk.result}
                      tone="fail"
                      enterFrame={hitFrame}
                      fontSize={20}
                      padding="6px 14px"
                    />
                    {frame >= hitFrame ? (
                      <span
                        style={{
                          fontFamily: FONTS.mono,
                          fontSize: 12,
                          fontWeight: 700,
                          color: PALETTE.textSecondary,
                          letterSpacing: "0.08em",
                        }}
                      >
                        BLOCKED AT FIREWALL
                      </span>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Separate-Mode Verifier Wall with bold vertical orange firewall barrier on left edge */}
          <div
            style={{
              position: "relative",
              flex: 1,
              marginLeft: 16,
              backgroundColor: PALETTE.bgElevated,
              border: `2px solid ${PALETTE.accentOrange}88`,
              borderLeft: `10px solid ${PALETTE.accentOrange}`,
              borderRadius: 14,
              padding: "36px 32px 36px 38px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              alignItems: "center",
              textAlign: "center",
              boxShadow: `-12px 0 36px rgba(255, 154, 60, 0.32), 0 0 50px rgba(255, 154, 60, 0.14)`,
            }}
          >
            <div
              style={{
                fontFamily: FONTS.mono,
                fontSize: 15,
                fontWeight: 700,
                color: PALETTE.accentOrange,
                letterSpacing: "0.12em",
              }}
            >
              DEFENSE BARRIER
            </div>
            <div>
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontWeight: 700,
                  fontSize: 44,
                  lineHeight: 1.1,
                  color: PALETTE.textPrimary,
                  marginBottom: 16,
                }}
              >
                SEPARATE-MODE VERIFIER
              </div>
              <div
                style={{
                  fontFamily: FONTS.sans,
                  fontSize: 21,
                  lineHeight: 1.45,
                  color: PALETTE.textSecondary,
                }}
              >
                Replays only the extracted code patch inside a clean grading container. Test-infra overrides never cross the boundary.
              </div>
            </div>
            <div
              style={{
                width: "100%",
                backgroundColor: PALETTE.bgDeep,
                border: `1px solid ${PALETTE.passGreen}55`,
                borderRadius: 10,
                padding: "16px 20px",
                fontFamily: FONTS.mono,
                fontSize: 18,
                fontWeight: 700,
                color: PALETTE.passGreen,
              }}
            >
              ZERO LEAKAGE GUARANTEED
            </div>
          </div>
        </div>
      ) : (
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            paddingBottom: 60,
          }}
        >
          <div
            style={{
              backgroundColor: PALETTE.bgNavy,
              border: `2px solid ${PALETTE.passGreen}`,
              borderRadius: 20,
              padding: "56px 88px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 18,
              transform: `scale(${interpolate(heroP, [0, 1], [1.22, 1])})`,
              boxShadow: "0 24px 80px rgba(16, 185, 129, 0.22)",
            }}
          >
            <div
              style={{
                fontFamily: FONTS.mono,
                fontSize: 18,
                fontWeight: 700,
                color: PALETTE.accentOrange,
                letterSpacing: "0.14em",
              }}
            >
              ANTI-CHEAT TELEMETRY VERDICT
            </div>
            <div
              style={{
                fontFamily: FONTS.mono,
                fontWeight: 700,
                fontSize: 96,
                lineHeight: 1.05,
                color: PALETTE.textPrimary,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              <span style={{ color: PALETTE.passGreen }}>15 / 15</span> CHEATS -&gt;{" "}
              <span style={{ color: PALETTE.failRed }}>0.0</span>
            </div>
            <div
              style={{
                fontFamily: FONTS.sans,
                fontSize: 24,
                color: PALETTE.textSecondary,
              }}
            >
              All 3 attack vectors neutralised across all 5 tasks.
            </div>
          </div>
        </AbsoluteFill>
      )}

      <LowerThirdCaption
        text="We actively try to hack our own verifiers before shipping a single task."
        enterFrame={190}
      />
    </AbsoluteFill>
  );
};

import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CanvasBackground } from "../components/CanvasBackground";
import { LowerThirdCaption } from "../components/LowerThirdCaption";
import { SceneHeader } from "../components/SceneHeader";
import { StampBadge } from "../components/StampBadge";
import { FACTS } from "../data/facts";
import { FONTS, PALETTE, SAFE_BOX, SPRINGS } from "../styles/tokens";

export const Scene04: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Animated patch.diff gliding cleanly in top lane across containers (frame 160..275)
  const patchX = interpolate(frame, [160, 275], [390, 1080], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Red conftest.py hits center firewall line (x ~ 828) at frame 235 and rebounds/vaporizes
  const cheatX =
    frame < 235
      ? interpolate(frame, [175, 235], [390, 648], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : interpolate(frame, [235, 275], [648, 530], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  const cheatOpacity =
    frame < 175
      ? 0
      : frame < 235
      ? 1
      : interpolate(frame, [235, 275], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

  const diagP = spring({
    frame: Math.max(0, frame - 140),
    fps,
    config: SPRINGS.snappy,
  });

  return (
    <AbsoluteFill>
      <CanvasBackground glowOpacity={0.22} />
      <SceneHeader
        title="STAGE 5 // HARBOR 0.25 MATRIX & SEPARATE-MODE VERIFIER"
        rightBadge="HARBOR 0.25 · 5 / 5 PASS"
        rightBadgeColor={PALETTE.passGreen}
      />

      {/* Top Half: 5-row Harbor audit matrix */}
      <div
        style={{
          position: "absolute",
          top: 138,
          left: SAFE_BOX.marginX,
          right: SAFE_BOX.marginX,
          backgroundColor: PALETTE.bgNavy,
          border: "1px solid rgba(148, 163, 184, 0.22)",
          borderRadius: 14,
          padding: "18px 28px",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "2.2fr 1fr 1fr 1fr 1fr",
            paddingBottom: 10,
            borderBottom: "1px solid rgba(148, 163, 184, 0.16)",
            fontFamily: FONTS.mono,
            fontSize: 14,
            fontWeight: 700,
            color: PALETTE.textSecondary,
            letterSpacing: "0.06em",
          }}
        >
          <span>TASK ID</span>
          <span>SUBSYSTEM</span>
          <span>NOP</span>
          <span>ORACLE</span>
          <span>LINT</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12 }}>
          {FACTS.tasks.map((t, idx) => {
            const stampFrame = 30 + idx * 24;
            return (
              <div
                key={t.id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "2.2fr 1fr 1fr 1fr 1fr",
                  alignItems: "center",
                  padding: "8px 0",
                  borderBottom: idx < 4 ? "1px solid rgba(148, 163, 184, 0.08)" : "none",
                }}
              >
                <span
                  style={{
                    fontFamily: FONTS.mono,
                    fontWeight: 700,
                    fontSize: 20,
                    color: PALETTE.textPrimary,
                  }}
                >
                  {t.id}
                </span>
                <span
                  style={{
                    fontFamily: FONTS.sans,
                    fontSize: 17,
                    color: PALETTE.textSecondary,
                  }}
                >
                  {t.subsystem}
                </span>
                <div>
                  <StampBadge
                    label={`nop: ${t.nop}`}
                    tone="fail"
                    enterFrame={stampFrame}
                    fontSize={16}
                    padding="5px 12px"
                  />
                </div>
                <div>
                  <StampBadge
                    label={`oracle: ${t.oracle}`}
                    tone="pass"
                    enterFrame={stampFrame + 8}
                    fontSize={16}
                    padding="5px 12px"
                  />
                </div>
                <div>
                  <StampBadge
                    label={`lint: ${t.lint}`}
                    tone="pass"
                    enterFrame={stampFrame + 12}
                    fontSize={16}
                    padding="5px 12px"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Half: Separate-Mode Verifier Flow Diagram */}
      <div
        style={{
          position: "absolute",
          top: 536,
          left: SAFE_BOX.marginX,
          right: SAFE_BOX.marginX,
          height: 344,
          backgroundColor: PALETTE.bgNavy,
          border: "1px solid rgba(148, 163, 184, 0.22)",
          borderRadius: 14,
          padding: "20px 32px",
          opacity: diagP,
          transform: `translateY(${interpolate(diagP, [0, 1], [16, 0])}px)`,
        }}
      >
        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: 16,
            fontWeight: 700,
            color: PALETTE.accentOrange,
            letterSpacing: "0.08em",
            marginBottom: 14,
          }}
        >
          SEPARATE-MODE CONTAINER ISOLATION
        </div>

        <div
          style={{
            position: "relative",
            height: 262,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {/* Left Container */}
          <div
            style={{
              width: 370,
              height: 210,
              backgroundColor: PALETTE.bgElevated,
              border: `1.5px solid ${PALETTE.brandBlue}`,
              borderRadius: 12,
              padding: "22px 24px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              zIndex: 5,
            }}
          >
            <div style={{ fontFamily: FONTS.mono, fontSize: 14, color: PALETTE.textSecondary }}>
              DOCKER ISOLATED // 01
            </div>
            <div
              style={{
                fontFamily: FONTS.display,
                fontWeight: 700,
                fontSize: 30,
                color: PALETTE.textPrimary,
                marginTop: 6,
              }}
            >
              Agent Container
            </div>
            <div style={{ fontFamily: FONTS.mono, fontSize: 18, color: PALETTE.accentOrange, marginTop: 10 }}>
              Emits git diff patch ONLY
            </div>
          </div>

          {/* Center Channel & Crisp Red Firewall Line */}
          <div
            style={{
              position: "relative",
              flex: 1,
              height: 232,
              margin: "0 20px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              padding: "8px 0",
              zIndex: 3,
            }}
          >
            {/* Top lane: [git diff patch ONLY] */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 10,
              }}
            >
              <div
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 20,
                  fontWeight: 700,
                  color: PALETTE.accentOrange,
                  backgroundColor: "rgba(255, 154, 60, 0.10)",
                  border: `1px solid ${PALETTE.accentOrange}55`,
                  borderRadius: 8,
                  padding: "6px 16px",
                }}
              >
                [git diff patch ONLY]
              </div>
              <div
                style={{
                  width: "100%",
                  borderTop: `2px dashed ${PALETTE.accentOrange}88`,
                }}
              />
            </div>

            {/* Crisp vertical red X DROPPED firewall barrier between containers */}
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: 104,
                bottom: 4,
                width: 4,
                transform: "translateX(-50%)",
                backgroundColor: PALETTE.failRed,
                boxShadow: `0 0 18px ${PALETTE.failRed}`,
                borderRadius: 2,
                zIndex: 4,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: 96,
                transform: "translateX(-50%)",
                backgroundColor: PALETTE.failRed,
                color: PALETTE.textPrimary,
                fontFamily: FONTS.mono,
                fontSize: 20,
                fontWeight: 700,
                padding: "5px 14px",
                borderRadius: 6,
                letterSpacing: "0.06em",
                boxShadow: `0 0 20px ${PALETTE.failRed}aa`,
                whiteSpace: "nowrap",
                zIndex: 6,
              }}
            >
              X DROPPED
            </div>

            {/* Bottom lane: test-infra edits DROPPED */}
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                alignItems: "center",
                paddingRight: 8,
                paddingTop: 32,
              }}
            >
              <div
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 20,
                  fontWeight: 700,
                  color: PALETTE.failRed,
                  backgroundColor: "rgba(244, 63, 94, 0.16)",
                  border: `1.5px solid ${PALETTE.failRed}`,
                  borderRadius: 8,
                  padding: "8px 16px",
                  textDecoration: "line-through",
                }}
              >
                test-infra edits DROPPED
              </div>
            </div>
          </div>

          {/* Right Container */}
          <div
            style={{
              width: 380,
              height: 210,
              backgroundColor: PALETTE.bgElevated,
              border: `1.5px solid ${PALETTE.passGreen}88`,
              borderRadius: 12,
              padding: "22px 24px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              zIndex: 5,
            }}
          >
            <div style={{ fontFamily: FONTS.mono, fontSize: 14, color: PALETTE.passGreen }}>
              DOCKER ISOLATED // 02
            </div>
            <div
              style={{
                fontFamily: FONTS.display,
                fontWeight: 700,
                fontSize: 30,
                color: PALETTE.textPrimary,
                marginTop: 6,
              }}
            >
              Fresh Grading Container
            </div>
            <div style={{ fontFamily: FONTS.mono, fontSize: 18, color: PALETTE.passGreen, marginTop: 10 }}>
              Immutable hidden tests + pytest
            </div>
          </div>

          {/* Animated patch.diff packet */}
          {frame >= 160 ? (
            <div
              style={{
                position: "absolute",
                top: 62,
                left: patchX,
                backgroundColor: PALETTE.accentOrange,
                color: PALETTE.bgDeep,
                fontFamily: FONTS.mono,
                fontWeight: 700,
                fontSize: 20,
                padding: "7px 16px",
                borderRadius: 8,
                boxShadow: `0 0 22px ${PALETTE.accentOrange}`,
                zIndex: 10,
              }}
            >
              patch.diff -&gt;
            </div>
          ) : null}

          {/* Animated red conftest.py packet hitting firewall */}
          {cheatOpacity > 0 ? (
            <div
              style={{
                position: "absolute",
                bottom: 22,
                left: cheatX,
                opacity: cheatOpacity,
                backgroundColor: PALETTE.failRed,
                color: PALETTE.textPrimary,
                fontFamily: FONTS.mono,
                fontWeight: 700,
                fontSize: 20,
                padding: "7px 16px",
                borderRadius: 8,
                boxShadow: `0 0 22px ${PALETTE.failRed}`,
                zIndex: 10,
              }}
            >
              conftest.py X
            </div>
          ) : null}
        </div>
      </div>

      <LowerThirdCaption
        text="Only the agent's git patch leaves the container. Test tampering is impossible."
        enterFrame={180}
      />
    </AbsoluteFill>
  );
};

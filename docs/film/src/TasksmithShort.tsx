import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CanvasBackground } from "./components/CanvasBackground";
import { RadialGauge } from "./components/RadialGauge";
import { StampBadge } from "./components/StampBadge";
import { TasksmithMark } from "./components/TasksmithMark";
import { FACTS } from "./data/facts";
import { FONTS, PALETTE, SPRINGS } from "./styles/tokens";

const V1ColdOpen: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const barP = spring({ frame: Math.max(0, frame - 8), fps, config: SPRINGS.heavyStamp });
  const scanY = interpolate(frame, [52, 70], [-100, 2020], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const showLogo = frame >= 60;
  const logoP = spring({ frame: Math.max(0, frame - 60), fps, config: SPRINGS.heavyStamp });

  return (
    <AbsoluteFill>
      <CanvasBackground glowColor={showLogo ? PALETTE.brandBlue : PALETTE.failRed} vertical />
      {!showLogo ? (
        <AbsoluteFill
          style={{
            padding: "160px 72px",
            justifyContent: "center",
            alignItems: "center",
            gap: 36,
          }}
        >
          <div
            style={{
              fontFamily: FONTS.display,
              fontWeight: 700,
              fontSize: 66,
              lineHeight: 1.08,
              color: PALETTE.textPrimary,
              textAlign: "center",
            }}
          >
            Most AI coding benchmarks are{" "}
            <span style={{ color: PALETTE.failRed }}>broken.</span>
          </div>

          {["1. Weak tests.", "2. Cheatable verifiers.", "3. Ambiguous specs."].map((label, i) => (
            <div
              key={label}
              style={{
                width: "100%",
                backgroundColor: PALETTE.bgNavy,
                border: `2px solid ${PALETTE.failRed}`,
                borderLeft: `8px solid ${PALETTE.failRed}`,
                borderRadius: 14,
                padding: "30px 36px",
                fontFamily: FONTS.display,
                fontWeight: 700,
                fontSize: 40,
                color: PALETTE.textPrimary,
                transform: `scale(${interpolate(barP, [0, 1], [1.1, 1])})`,
                opacity: frame >= 10 + i * 10 ? 1 : 0,
              }}
            >
              {label}
            </div>
          ))}
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 64 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 24,
              transform: `scale(${interpolate(logoP, [0, 1], [0.88, 1])})`,
            }}
          >
            <div
              style={{
                fontFamily: FONTS.mono,
                fontSize: 24,
                fontWeight: 700,
                letterSpacing: "0.2em",
                color: PALETTE.accentOrange,
              }}
            >
              MEET
            </div>
            <TasksmithMark size={84} wordmarkSize={88} />
          </div>
        </AbsoluteFill>
      )}

      {frame >= 50 && frame <= 74 ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: scanY,
            height: 16,
            backgroundColor: PALETTE.accentOrange,
            boxShadow: `0 0 60px 24px ${PALETTE.accentOrange}`,
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

const V2TasksWaterfall: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill>
      <CanvasBackground vertical glowOpacity={0.24} />
      <div
        style={{
          padding: "110px 64px",
          display: "flex",
          flexDirection: "column",
          height: "100%",
          justifyContent: "space-between",
        }}
      >
        <div>
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: 22,
              fontWeight: 700,
              color: PALETTE.accentOrange,
              letterSpacing: "0.06em",
              marginBottom: 12,
            }}
          >
            {FACTS.target.repo} {FACTS.target.version}
          </div>
          <div
            style={{
              fontFamily: FONTS.display,
              fontWeight: 700,
              fontSize: 52,
              lineHeight: 1.1,
              color: PALETTE.textPrimary,
            }}
          >
            5 Novel Tasks · 92 Hidden Tests · 0.96 Mean Mutation
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {FACTS.tasks.map((t, idx) => {
            const enter = 6 + idx * 10;
            const p = spring({ frame: Math.max(0, frame - enter), fps, config: SPRINGS.snappy });
            return (
              <div
                key={t.id}
                style={{
                  backgroundColor: PALETTE.bgNavy,
                  border: "1.5px solid rgba(148, 163, 184, 0.25)",
                  borderRadius: 16,
                  padding: "22px 28px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  opacity: frame >= enter ? p : 0,
                  transform: `translateY(${frame >= enter ? interpolate(p, [0, 1], [-24, 0]) : -24}px)`,
                }}
              >
                <div>
                  <div
                    style={{
                      fontFamily: FONTS.mono,
                      fontWeight: 700,
                      fontSize: 24,
                      color: PALETTE.textPrimary,
                    }}
                  >
                    {t.id}
                  </div>
                  <div
                    style={{
                      fontFamily: FONTS.sans,
                      fontSize: 20,
                      color: PALETTE.textSecondary,
                      marginTop: 6,
                    }}
                  >
                    {t.subsystem} · {t.tests} hidden tests
                  </div>
                </div>
                <RadialGauge
                  value={t.mutation}
                  label={t.mutationLabel}
                  enterFrame={enter + 4}
                  size={112}
                  strokeWidth={9}
                />
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const V3CheatFirewall: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill>
      <CanvasBackground glowColor={PALETTE.failRed} vertical glowOpacity={0.2} />
      <div
        style={{
          padding: "110px 64px",
          display: "flex",
          flexDirection: "column",
          height: "100%",
          justifyContent: "space-between",
        }}
      >
        <div>
          <div
            style={{
              fontFamily: FONTS.mono,
              fontWeight: 700,
              fontSize: 44,
              color: PALETTE.passGreen,
              marginBottom: 10,
            }}
          >
            15 / 15 CHEATS -&gt; 0.0
          </div>
          <div
            style={{
              fontFamily: FONTS.mono,
              fontWeight: 700,
              fontSize: 28,
              color: PALETTE.textPrimary,
            }}
          >
            5 / 5 Harbor: nop 0.0 / oracle 1.0
          </div>
        </div>

        {/* 3 Red Cheat Cards */}
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {FACTS.adversarial.attacks.map((atk, idx) => {
            const hitFrame = 15 + idx * 21;
            const p = spring({
              frame: Math.max(0, frame - (hitFrame - 8)),
              fps,
              config: SPRINGS.snappy,
            });
            return (
              <div
                key={atk.code}
                style={{
                  backgroundColor: PALETTE.bgNavy,
                  border: `2px solid ${PALETTE.failRed}`,
                  borderRadius: 16,
                  padding: "28px 30px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  opacity: p,
                }}
              >
                <div>
                  <div style={{ fontFamily: FONTS.mono, fontSize: 16, color: PALETTE.failRed, fontWeight: 700 }}>
                    {atk.code}
                  </div>
                  <div style={{ fontFamily: FONTS.mono, fontSize: 28, color: PALETTE.textPrimary, fontWeight: 700 }}>
                    {atk.name}
                  </div>
                </div>
                <StampBadge label="SCORE 0.0" tone="fail" enterFrame={hitFrame} fontSize={22} />
              </div>
            );
          })}
        </div>

        {/* Glowing GIT PATCH ONLY Firewall */}
        <div
          style={{
            backgroundColor: PALETTE.bgElevated,
            border: `3px solid ${PALETTE.accentOrange}`,
            borderRadius: 16,
            padding: "32px 36px",
            textAlign: "center",
            boxShadow: "0 0 44px rgba(255, 154, 60, 0.25)",
          }}
        >
          <div
            style={{
              fontFamily: FONTS.mono,
              fontWeight: 700,
              fontSize: 32,
              color: PALETTE.accentOrange,
              letterSpacing: "0.08em",
            }}
          >
            GIT PATCH ONLY // FIREWALL
          </div>
          <div
            style={{
              fontFamily: FONTS.sans,
              fontSize: 22,
              color: PALETTE.textSecondary,
              marginTop: 8,
            }}
          >
            Separate-mode grading container drops all test-infra edits.
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const V4SpecAudit: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const repairP = spring({ frame: Math.max(0, frame - 68), fps, config: SPRINGS.heavyStamp });
  const isRepaired = frame >= 68;
  const barRatio = isRepaired ? interpolate(repairP, [0, 1], [3 / 13, 1.0]) : 3 / 13;
  const displayCount = Math.round(barRatio * 13);

  return (
    <AbsoluteFill>
      <CanvasBackground vertical glowOpacity={0.24} />
      <div
        style={{
          padding: "110px 64px",
          display: "flex",
          flexDirection: "column",
          height: "100%",
          justifyContent: "space-between",
        }}
      >
        <div>
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: 22,
              fontWeight: 700,
              color: PALETTE.accentOrange,
              letterSpacing: "0.08em",
              marginBottom: 10,
            }}
          >
            RIVAL LLM SPEC AUDIT
          </div>
          <div
            style={{
              fontFamily: FONTS.display,
              fontWeight: 700,
              fontSize: 50,
              color: PALETTE.textPrimary,
              lineHeight: 1.12,
            }}
          >
            Caught &quot;&apos;1,5K&apos;&quot; ambiguity
          </div>
        </div>

        {/* Diff card */}
        <div
          style={{
            backgroundColor: PALETTE.bgNavy,
            border: `2px solid ${PALETTE.accentOrange}`,
            borderRadius: 16,
            padding: "30px 30px",
            display: "flex",
            flexDirection: "column",
            gap: 20,
          }}
        >
          <div style={{ display: "flex", gap: 12 }}>
            <StampBadge label="tests/ FROZEN" tone="pass" enterFrame={10} fontSize={18} />
            <StampBadge label="solution.patch FROZEN" tone="pass" enterFrame={14} fontSize={18} />
          </div>
          <div
            style={{
              backgroundColor: PALETTE.bgDeep,
              border: `1.5px solid ${PALETTE.failRed}`,
              borderRadius: 10,
              padding: "20px 22px",
              fontFamily: FONTS.mono,
              fontSize: 22,
              color: PALETTE.textPrimary,
            }}
          >
            Input: {FACTS.specGate.ambiguityInput} -&gt; {FACTS.specGate.ambiguityError}
          </div>
          {frame >= 40 ? (
            <div
              style={{
                backgroundColor: PALETTE.diffAddBg,
                borderLeft: `6px solid ${PALETTE.passGreen}`,
                borderRadius: 8,
                padding: "20px 22px",
                fontFamily: FONTS.mono,
                fontSize: 22,
                fontWeight: 700,
                color: PALETTE.textPrimary,
              }}
            >
              {FACTS.specGate.clarificationLine}
            </div>
          ) : null}
        </div>

        {/* Positive control bar */}
        <div
          style={{
            backgroundColor: PALETTE.bgNavy,
            border: `2px solid ${isRepaired ? PALETTE.passGreen : PALETTE.failRed}`,
            borderRadius: 16,
            padding: "30px 32px",
            display: "flex",
            flexDirection: "column",
            gap: 18,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span style={{ fontFamily: FONTS.mono, fontSize: 22, color: PALETTE.textSecondary }}>
              POSITIVE CONTROL
            </span>
            <span
              style={{
                fontFamily: FONTS.mono,
                fontWeight: 700,
                fontSize: 54,
                color: isRepaired ? PALETTE.passGreen : PALETTE.failRed,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {displayCount} / 13
            </span>
          </div>
          <div
            style={{
              width: "100%",
              height: 36,
              backgroundColor: PALETTE.bgDeep,
              borderRadius: 10,
              padding: 4,
            }}
          >
            <div
              style={{
                width: `${barRatio * 100}%`,
                height: "100%",
                backgroundColor: isRepaired ? PALETTE.passGreen : PALETTE.failRed,
                borderRadius: 7,
              }}
            />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const V5EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: SPRINGS.snappy });

  return (
    <AbsoluteFill>
      <CanvasBackground glowColor={PALETTE.brandBlue} vertical glowOpacity={0.28} />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: "120px 72px",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 48,
            opacity: p,
          }}
        >
          <TasksmithMark size={92} wordmarkSize={88} />
          <div
            style={{
              fontFamily: FONTS.display,
              fontWeight: 700,
              fontSize: 52,
              lineHeight: 1.24,
              color: PALETTE.textPrimary,
              textAlign: "center",
            }}
          >
            Mutation-tested.
            <br />
            Cheat-proofed.
            <br />
            <span style={{ color: PALETTE.accentOrange }}>Rival-LLM audited.</span>
          </div>
          <div
            style={{
              fontFamily: FONTS.mono,
              fontWeight: 700,
              fontSize: 24,
              color: PALETTE.accentOrange,
              backgroundColor: PALETTE.bgNavy,
              border: `1.5px solid ${PALETTE.accentOrange}`,
              borderRadius: 99,
              padding: "16px 32px",
            }}
          >
            {FACTS.brand.repo}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const TasksmithShort: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.bgDeep }}>
      <Audio src={staticFile("audio/short_music.wav")} volume={0.85} />

      <Sequence from={0} durationInFrames={90}>
        <V1ColdOpen />
      </Sequence>
      <Sequence from={90} durationInFrames={90}>
        <V2TasksWaterfall />
      </Sequence>
      <Sequence from={180} durationInFrames={90}>
        <V3CheatFirewall />
      </Sequence>
      <Sequence from={270} durationInFrames={105}>
        <V4SpecAudit />
      </Sequence>
      <Sequence from={375} durationInFrames={75}>
        <V5EndCard />
      </Sequence>

      {/* Sound Hits per Deliverable C */}
      <Sequence from={15} durationInFrames={16}>
        <Audio src={staticFile("audio/sfx_alarm_reject.wav")} volume={0.75} />
      </Sequence>
      <Sequence from={60} durationInFrames={20}>
        <Audio src={staticFile("audio/sfx_whoosh.wav")} volume={0.65} />
      </Sequence>
      {[96, 106, 116, 126, 136].map((f) => (
        <Sequence key={f} from={f} durationInFrames={6}>
          <Audio src={staticFile("audio/sfx_tick.wav")} volume={0.5} />
        </Sequence>
      ))}
      <Sequence from={165} durationInFrames={20}>
        <Audio src={staticFile("audio/sfx_stamp_pass.wav")} volume={0.78} />
      </Sequence>
      {[195, 216, 237].map((f) => (
        <Sequence key={f} from={f} durationInFrames={16}>
          <Audio src={staticFile("audio/sfx_alarm_reject.wav")} volume={0.75} />
        </Sequence>
      ))}
      <Sequence from={315} durationInFrames={12}>
        <Audio src={staticFile("audio/sfx_diff_insert.wav")} volume={0.78} />
      </Sequence>
      <Sequence from={360} durationInFrames={20}>
        <Audio src={staticFile("audio/sfx_stamp_pass.wav")} volume={0.78} />
      </Sequence>
    </AbsoluteFill>
  );
};

import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FACTS } from "../data/facts";
import { FONTS, SPRINGS } from "../styles/tokens";

/**
 * High-precision Remotion mirror of Deliverable B (offline report.html)
 * with smooth camera scroll and animated Dark -> Light mode toggle at frame 300 (2:00).
 */
export const DashboardMirror: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Light mode flips ON at frame 300 (global 2:00)
  const isLight = frame >= 300;
  const theme = isLight
    ? {
        bgPage: "#f8fafc",
        bgSurface: "#ffffff",
        bgElevated: "#f1f5f9",
        bgCode: "#0b1f3a",
        borderSubtle: "#e2e8f0",
        accent: "#e07612",
        textPrimary: "#0b1f3a",
        textSecondary: "#475569",
        pass: "#059669",
        passBg: "#ecfdf5",
        fail: "#e11d48",
        failBg: "#fff1f2",
      }
    : {
        bgPage: "#071426",
        bgSurface: "#0b1f3a",
        bgElevated: "#112a4a",
        bgCode: "#050e1c",
        borderSubtle: "rgba(148, 163, 184, 0.18)",
        accent: "#ff9a3c",
        textPrimary: "#f8fafc",
        textSecondary: "#94a3b8",
        pass: "#10b981",
        passBg: "rgba(16, 185, 129, 0.14)",
        fail: "#f43f5e",
        failBg: "rgba(244, 63, 94, 0.14)",
      };

  // Smooth multi-stop camera scroll across the 420-frame scene:
  // Hero KPIs (0..75) -> Pipeline & 5 Task Cards (75..175) -> Spec Gate diff (175..299) -> Light-mode flip (300+)
  const scrollP1 = spring({
    frame: Math.max(0, frame - 75),
    fps,
    config: SPRINGS.cameraShift,
  });
  const scrollP2 = spring({
    frame: Math.max(0, frame - 175),
    fps,
    config: SPRINGS.cameraShift,
  });

  const scrollY =
    interpolate(scrollP1, [0, 1], [0, 170]) +
    interpolate(scrollP2, [0, 1], [0, 175]);

  const kpis = [
    { label: "Feature Tasks", value: "5", sub: "10 candidates / 9x5" },
    { label: "Hidden Tests", value: "92", sub: "0 base · 3x oracle" },
    { label: "Mean Mutation", value: "0.96", sub: "0.89–1.00 range" },
    { label: "Harbor Matrix", value: "5 / 5", sub: "nop 0.0 · oracle 1.0" },
    { label: "Cheats Blocked", value: "15 / 15", sub: "3 cheats/task -> 0.0" },
    { label: "Spec Alignment", value: "48 / 48", sub: "0 unstated · 1 closed" },
  ];

  const pipelineNodes = [
    { title: "Scan", sub: "2,434 x 2" },
    { title: "Propose", sub: "10 -> 5" },
    { title: "Build", sub: "92 tests" },
    { title: "Validate", sub: "0.96 mut" },
    { title: "Harbor", sub: "0.0 / 1.0" },
    { title: "Adversarial", sub: "15/15 -> 0" },
    { title: "Spec Gate", sub: "48 reqs" },
  ];

  const dashOffset = -(frame * 2.5);

  return (
    <div
      style={{
        width: 1240,
        height: 690,
        borderRadius: 14,
        overflow: "hidden",
        border: `1.5px solid ${theme.borderSubtle}`,
        backgroundColor: theme.bgPage,
        boxShadow: "0 36px 90px rgba(2, 8, 22, 0.78)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Browser chrome */}
      <div
        style={{
          height: 44,
          backgroundColor: "#0e223d",
          borderBottom: "1px solid rgba(148, 163, 184, 0.2)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 18px",
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ width: 11, height: 11, borderRadius: 99, backgroundColor: "#f43f5e" }} />
          <div style={{ width: 11, height: 11, borderRadius: 99, backgroundColor: "#ff9a3c" }} />
          <div style={{ width: 11, height: 11, borderRadius: 99, backgroundColor: "#10b981" }} />
        </div>
        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: 13,
            color: "#cbd5e1",
            backgroundColor: "#071426",
            padding: "4px 28px",
            borderRadius: 6,
            border: "1px solid rgba(148, 163, 184, 0.2)",
          }}
        >
          file:///tasksmith/runs/sample/report.html — 100% OFFLINE
        </div>
        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: 12,
            fontWeight: 700,
            color: isLight ? "#0b1f3a" : "#ff9a3c",
            backgroundColor: isLight ? "#f8fafc" : "#122b4d",
            padding: "4px 10px",
            borderRadius: 6,
            border: `1px solid ${theme.accent}`,
          }}
        >
          {isLight ? "THEME: LIGHT" : "THEME: DARK"}
        </div>
      </div>

      {/* Sticky dashboard navbar */}
      <div
        style={{
          height: 52,
          backgroundColor: theme.bgSurface,
          borderBottom: `1px solid ${theme.borderSubtle}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 36px",
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span
            style={{
              fontFamily: FONTS.display,
              fontWeight: 700,
              fontSize: 18,
              color: theme.textPrimary,
            }}
          >
            TASK<span style={{ color: theme.accent }}>SMITH</span>
          </span>
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 12,
              color: theme.textSecondary,
              backgroundColor: theme.bgElevated,
              padding: "3px 10px",
              borderRadius: 6,
            }}
          >
            pallets/click 8.5.1 · cf19179e
          </span>
        </div>

        <div
          style={{
            display: "flex",
            gap: 20,
            fontFamily: FONTS.sans,
            fontSize: 13,
            fontWeight: 500,
            color: theme.textSecondary,
          }}
        >
          <span>Pipeline</span>
          <span>Tasks (5)</span>
          <span>Spec Gate</span>
          <span>Security & Harbor</span>
        </div>
      </div>

      {/* Scrollable dashboard viewport */}
      <div style={{ position: "relative", flex: 1, overflow: "hidden" }}>
        <div
          style={{
            padding: "24px 36px",
            transform: `translateY(${-scrollY}px)`,
            display: "flex",
            flexDirection: "column",
            gap: 24,
          }}
        >
          {/* Section 1: Hero & KPI grid */}
          <div>
            <div
              style={{
                fontFamily: FONTS.mono,
                fontSize: 12,
                fontWeight: 700,
                color: theme.accent,
                letterSpacing: "0.08em",
                marginBottom: 6,
              }}
            >
              HARBOR 0.25 AUDIT REPORT · INNODATA TRACK 1
            </div>
            <div
              style={{
                fontFamily: FONTS.display,
                fontWeight: 700,
                fontSize: 34,
                color: theme.textPrimary,
                marginBottom: 18,
              }}
            >
              Audit-Grade Coding Tasks, Proven From First Principles.
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(6, 1fr)",
                gap: 14,
              }}
            >
              {kpis.map((kpi) => (
                <div
                  key={kpi.label}
                  style={{
                    backgroundColor: theme.bgSurface,
                    border: `1px solid ${theme.borderSubtle}`,
                    borderRadius: 10,
                    padding: "14px 16px",
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONTS.sans,
                      fontSize: 14,
                      fontWeight: 600,
                      color: theme.textSecondary,
                      marginBottom: 6,
                    }}
                  >
                    {kpi.label}
                  </div>
                  <div
                    style={{
                      fontFamily: FONTS.mono,
                      fontWeight: 700,
                      fontSize: 30,
                      color: theme.textPrimary,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {kpi.value}
                  </div>
                  <div
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 13,
                      color: theme.accent,
                      marginTop: 4,
                    }}
                  >
                    {kpi.sub}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 2: Animated Pipeline SVG */}
          <div
            style={{
              backgroundColor: theme.bgSurface,
              border: `1px solid ${theme.borderSubtle}`,
              borderRadius: 12,
              padding: "20px 24px",
            }}
          >
            <div
              style={{
                fontFamily: FONTS.display,
                fontWeight: 700,
                fontSize: 20,
                color: theme.textPrimary,
                marginBottom: 14,
              }}
            >
              End-to-End Verification Pipeline
            </div>
            <svg width="100%" height="96" viewBox="0 0 1280 96">
              <line
                x1="70"
                y1="48"
                x2="1210"
                y2="48"
                stroke={theme.accent}
                strokeWidth="2.5"
                strokeDasharray="10 8"
                strokeDashoffset={dashOffset}
              />
              {pipelineNodes.map((n, idx) => {
                const cx = 92 + idx * 182;
                const active = idx === 6;
                return (
                  <g key={n.title} transform={`translate(${cx - 72}, 14)`}>
                    <rect
                      width="144"
                      height="68"
                      rx="10"
                      fill={theme.bgElevated}
                      stroke={active ? theme.accent : theme.borderSubtle}
                      strokeWidth={active ? 2 : 1}
                    />
                    <text
                      x="72"
                      y="30"
                      textAnchor="middle"
                      fill={theme.textPrimary}
                      fontFamily={FONTS.sans}
                      fontWeight="700"
                      fontSize="14"
                    >
                      {n.title}
                    </text>
                    <text
                      x="72"
                      y="50"
                      textAnchor="middle"
                      fill={theme.accent}
                      fontFamily={FONTS.mono}
                      fontWeight="600"
                      fontSize="12"
                    >
                      {n.sub}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Section 3: 5 Task Evidence Cards */}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div
              style={{
                fontFamily: FONTS.display,
                fontWeight: 700,
                fontSize: 20,
                color: theme.textPrimary,
                marginBottom: 4,
              }}
            >
              Five Substantively Different Feature Tasks
            </div>
            {FACTS.tasks.map((t) => (
              <div
                key={t.id}
                style={{
                  backgroundColor: theme.bgSurface,
                  border: `1px solid ${theme.borderSubtle}`,
                  borderRadius: 10,
                  padding: "12px 18px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <span
                    style={{
                      fontFamily: FONTS.mono,
                      fontWeight: 700,
                      fontSize: 16,
                      color: theme.textPrimary,
                    }}
                  >
                    {t.id}
                  </span>
                  <span
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 13,
                      color: theme.textSecondary,
                      backgroundColor: theme.bgElevated,
                      padding: "3px 8px",
                      borderRadius: 5,
                    }}
                  >
                    {t.subsystem} · {t.api}
                  </span>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontFamily: FONTS.mono, fontSize: 14, color: theme.textSecondary }}>
                    {t.tests} tests
                  </span>
                  <span
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 14,
                      fontWeight: 700,
                      color: theme.pass,
                      backgroundColor: theme.passBg,
                      padding: "3px 9px",
                      borderRadius: 5,
                    }}
                  >
                    Mut {t.mutationLabel}
                  </span>
                  <span
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 14,
                      color: theme.pass,
                      backgroundColor: theme.passBg,
                      padding: "3px 9px",
                      borderRadius: 5,
                    }}
                  >
                    nop {t.nop} / oracle {t.oracle}
                  </span>
                  <span
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 14,
                      color: theme.fail,
                      backgroundColor: theme.failBg,
                      padding: "3px 9px",
                      borderRadius: 5,
                    }}
                  >
                    Cheats {t.cheatsBlocked} -&gt; 0.0
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Section 4: Spec-Alignment Diff */}
          <div
            style={{
              backgroundColor: theme.bgSurface,
              border: `1px solid ${theme.borderSubtle}`,
              borderRadius: 12,
              padding: "20px 24px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              <span
                style={{
                  fontFamily: FONTS.mono,
                  fontWeight: 700,
                  fontSize: 17,
                  color: theme.textPrimary,
                }}
              >
                click-byte-size-type/instruction.md
              </span>
              <div style={{ display: "flex", gap: 8 }}>
                <span
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 14,
                    fontWeight: 700,
                    color: theme.pass,
                    backgroundColor: theme.passBg,
                    padding: "4px 10px",
                    borderRadius: 6,
                  }}
                >
                  tests/ FROZEN
                </span>
                <span
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 14,
                    fontWeight: 700,
                    color: theme.pass,
                    backgroundColor: theme.passBg,
                    padding: "4px 10px",
                    borderRadius: 6,
                  }}
                >
                  solution.patch FROZEN
                </span>
              </div>
            </div>
            <div
              style={{
                backgroundColor: "#064e3b",
                borderLeft: "4px solid #10b981",
                padding: "14px 18px",
                borderRadius: 6,
                fontFamily: FONTS.mono,
                fontSize: 16,
                fontWeight: 600,
                color: "#f8fafc",
              }}
            >
              {FACTS.specGate.clarificationLine}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

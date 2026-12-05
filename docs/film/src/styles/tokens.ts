export const PALETTE = {
  bgDeep: "#071426",
  bgNavy: "#0b1f3a",
  bgElevated: "#122b4d",
  brandBlue: "#1b4f8a",
  accentOrange: "#ff9a3c",
  accentAmber: "#e07612",
  textPrimary: "#f8fafc",
  textSecondary: "#94a3b8",
  textMuted: "#64748b",
  passGreen: "#10b981",
  failRed: "#f43f5e",
  diffAddBg: "#064e3b",
  diffDelBg: "#4c0519",
  gridLine: "rgba(148, 163, 184, 0.08)",
  warnAmber: "#f59e0b",
} as const;

export const SPRINGS = {
  snappy: { damping: 200, stiffness: 280, mass: 0.8 },
  heavyStamp: { damping: 16, stiffness: 240, mass: 1.2 },
  dataReveal: { damping: 100, stiffness: 140, mass: 1.0 },
  cameraShift: { damping: 180, stiffness: 90, mass: 1.4 },
} as const;

export const FONTS = {
  display: '"Space Grotesk", sans-serif',
  sans: '"Inter", sans-serif',
  mono: '"JetBrains Mono", monospace',
} as const;

export const SAFE_BOX = {
  width: 1920,
  height: 1080,
  marginX: 96,
  marginY: 72,
  gutter: 24,
  captionY: 930,
  maxBottomY: 1008,
} as const;

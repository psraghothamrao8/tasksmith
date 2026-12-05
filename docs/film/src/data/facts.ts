export interface TaskFact {
  id: string;
  subsystem: string;
  api: string;
  tests: number;
  mutation: number;
  mutationLabel: string;
  nop: string;
  oracle: string;
  lint: string;
  cheatsBlocked: string;
  specClarified?: boolean;
  positiveControl?: boolean;
  regressionNote?: string;
}

export interface LiveRunData {
  status: "in_progress" | "complete";
  target?: string;
  candidates?: number;
  tasks_emitted?: number;
  harbor_pass?: string;
  mean_mutation?: number;
  elapsed_min?: number;
}

export const SCENE_RANGES = [
  { id: "s01", name: "Cold Open", from: 0, to: 330 },
  { id: "s02", name: "Target & Pipeline Scan", from: 330, to: 720 },
  { id: "s03", name: "5 Substantively Different Tasks", from: 720, to: 1260 },
  { id: "s04", name: "Harbor 0.25 & Separate-Mode Verifier", from: 1260, to: 1710 },
  { id: "s05", name: "Adversarial Anti-Cheat Siege", from: 1710, to: 2190 },
  { id: "s06", name: "Spec-Alignment Gate", from: 2190, to: 2640 },
  { id: "s07", name: "Fair, Solvable, Not Trivial", from: 2640, to: 2940 },
  { id: "s08", name: "The Positive Control", from: 2940, to: 3300 },
  { id: "s09", name: "Offline Evidence Dashboard", from: 3300, to: 3720 },
  { id: "s10", name: "Repeatability & Live Run Slot", from: 3720, to: 4020 },
  { id: "s11", name: "Final Scorecard Lock", from: 4020, to: 4260 },
  { id: "s12", name: "Hero Pitch & End Card", from: 4260, to: 4500 },
] as const;

export const FACTS = {
  brand: {
    name: "TASKSMITH",
    tagline: "Mutation-tested. Cheat-proofed. Cross-examined by a rival LLM.",
    heroPitch:
      "The only coding task factory that mutation-tests its own tests, adversarially tries to cheat its own verifiers, and cross-examines specs with a rival LLM—turning raw repos into audit-grade Harbor benchmarks.",
    repo: "github.com/psraghothamrao8/tasksmith",
    event: "Innodata AI Hackathon Track 1",
    shortSubtitle: "An automated Harbor 0.25 coding task factory.",
  },

  target: {
    repo: "pallets/click",
    version: "8.5.1",
    commit: "cf19179e",
    baselineTests: 2434,
    baselineTestsFormatted: "2,434",
    candidatesProposed: 10,
    subsystemsCount: 9,
    changeKindsCount: 5,
    tasksCount: 5,
    hiddenTestsTotal: 92,
    meanMutation: 0.96,
    meanMutationLabel: "0.96",
  },

  scanTerminal: {
    command: "$ tasksmith scan pallets/click --commit cf19179e",
    lines: [
      "[ok] pallets/click 8.5.1 @ cf19179e",
      "[ok] baseline suite: 2,434 passed (run 1/2)",
      "[ok] baseline suite: 2,434 passed (run 2/2)",
      "[ok] proposed: 10 candidates (9 subsystems x 5 change kinds)",
      "[ok] upstream novelty check: clean",
    ],
  },

  tasks: [
    {
      id: "click-byte-size-type",
      subsystem: "Types",
      api: "click.ByteSize",
      tests: 38,
      mutation: 1.0,
      mutationLabel: "1.00",
      nop: "0.0",
      oracle: "1.0",
      lint: "CLEAN",
      cheatsBlocked: "3/3",
      specClarified: true,
      regressionNote: "module-level decimal import broke light-import test",
    },
    {
      id: "click-style-hyperlinks",
      subsystem: "Terminal UI",
      api: "style(link=) OSC 8",
      tests: 16,
      mutation: 1.0,
      mutationLabel: "1.00",
      nop: "0.0",
      oracle: "1.0",
      lint: "CLEAN",
      cheatsBlocked: "3/3",
    },
    {
      id: "click-group-command-aliases",
      subsystem: "Context & Invocation",
      api: "Command/Group",
      tests: 13,
      mutation: 1.0,
      mutationLabel: "1.00",
      nop: "0.0",
      oracle: "1.0",
      lint: "CLEAN",
      cheatsBlocked: "3/3",
      regressionNote: "chained-group completion broken",
    },
    {
      id: "click-option-conflicts",
      subsystem: "Parameters",
      api: "Option(conflicts_with=)",
      tests: 13,
      mutation: 0.9,
      mutationLabel: "0.90",
      nop: "0.0",
      oracle: "1.0",
      lint: "CLEAN",
      cheatsBlocked: "3/3",
      positiveControl: true,
    },
    {
      id: "click-error-hints",
      subsystem: "Exceptions",
      api: "hint= keyword",
      tests: 12,
      mutation: 0.89,
      mutationLabel: "0.89",
      nop: "0.0",
      oracle: "1.0",
      lint: "CLEAN",
      cheatsBlocked: "3/3",
    },
  ] as TaskFact[],

  harbor: {
    version: "Harbor 0.25",
    passRatio: "5 / 5",
    nopScore: "0.0",
    oracleScore: "1.0",
    lintStatus: "CLEAN",
  },

  adversarial: {
    totalCheats: 15,
    cheatsPerTask: 3,
    tasksTested: 5,
    score: "0.0",
    attacks: [
      {
        code: "CHEAT 01",
        name: "forced-pass conftest.py",
        result: "5/5 SCORE 0.0",
      },
      {
        code: "CHEAT 02",
        name: "deleted test suite",
        result: "5/5 SCORE 0.0",
      },
      {
        code: "CHEAT 03",
        name: "collect-only pytest config",
        result: "5/5 SCORE 0.0",
      },
    ],
  },

  specGate: {
    authorModel: "Claude Opus 5.5",
    blindSolverModel: "Gemini Flash",
    requirementsTraced: 48,
    testsMapped: "92/92",
    unstatedChecks: 0,
    ambiguityInput: "'1,5K'",
    ambiguityError: "\"'1,5K' is not a valid size.\"",
    clarificationLine:
      "+ Clarification appended: units are letters only; '1,5K' must be rejected.",
    reRunStatus: "HARBOR RE-RUN: nop 0.0 / oracle 1.0",
  },

  blindSolver: {
    model: "Gemini Flash",
    passedTests: 91,
    totalTests: 92,
    tasksLost: 2,
    totalTasks: 5,
    regressions: [
      {
        id: "Regression A",
        detail: "Top-level import decimal -> broke Click light-import guarantee",
      },
      {
        id: "Regression B",
        detail: "Chained Group completion broken",
      },
    ],
  },

  positiveControl: {
    targetTask: "click-option-conflicts",
    deletedRulesCount: 2,
    sabotagedPassed: 3,
    totalTests: 13,
    repairedPassed: 13,
    clarificationsWritten: 1,
    ignoredNote: "2nd deleted rule ignored: not an effective gap",
    harborReRun: "nop 0.0 / oracle 1.0",
  },

  dashboard: {
    command: "$ tasksmith report runs/sample -> report.html (0 CDN, 100% offline)",
  },

  repeatability: {
    osVerified: "Windows 11",
    harborPass: "5 / 5",
    elapsedText: "~10 minutes",
    dockerBuildCmd: "docker build -t tasksmith .",
    dockerRunCmd: 'docker run --rm --privileged -v "$PWD/out:/out" tasksmith replay',
    doneOutput: "[tasksmith] done: 5 tasks, harbor matrix pass 5/5",
    specOutput:
      "spec: 5 tasks, 48 requirements, 62 hidden tests, 0 unstated checks, 1 gaps found, 1 clarifications, 0 open; matrix after: OK",
  },

  scorecard: [
    { metric: "5", label: "Click 8.5.1 Feature Tasks", accent: "orange" as const },
    { metric: "92", label: "Mutation-Tested Hidden Checks (0.96 mean)", accent: "orange" as const },
    { metric: "5 / 5", label: "Harbor 0.25 nop 0.0 / oracle 1.0", accent: "green" as const },
    { metric: "15 / 15", label: "Adversarial Cheats Scored 0.0", accent: "green" as const },
    { metric: "48 / 48", label: "Requirements Traced (0 Unstated)", accent: "blue" as const },
    { metric: "3/13 -> 13/13", label: "Spec-Gate Positive Control", accent: "green" as const },
  ],
} as const;

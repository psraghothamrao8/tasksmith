import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { SCENE_RANGES } from "./data/facts";
import { Scene01 } from "./scenes/Scene01";
import { Scene02 } from "./scenes/Scene02";
import { Scene03 } from "./scenes/Scene03";
import { Scene04 } from "./scenes/Scene04";
import { Scene05 } from "./scenes/Scene05";
import { Scene06 } from "./scenes/Scene06";
import { Scene07 } from "./scenes/Scene07";
import { Scene08 } from "./scenes/Scene08";
import { Scene09 } from "./scenes/Scene09";
import { Scene10 } from "./scenes/Scene10";
import { Scene11 } from "./scenes/Scene11";
import { Scene12 } from "./scenes/Scene12";

// Exact SFX hit frames from CREATIVE_SPEC.md (30 fps)
const WHOOSH_FRAMES = [330, 720, 1260, 1710, 2190, 3300, 3720, 4080];
const STAMP_PASS_FRAMES = [1410, 2610, 3150, 3600, 4074];
const ALARM_REJECT_FRAMES = [1860, 1950, 2040, 2430, 2730, 3000];
const DIFF_INSERT_FRAMES = [2550, 3090];
const RADAR_PING_FRAME = 2205;

// Tick hits on Scene 02 candidate cells (10x), Scene 07 wave sample, Scene 09 theme flip, Scene 11 6 tiles
const TICK_FRAMES = [
  // Scene 02 10 candidate cells (330 + 155 + k*8)
  485, 493, 501, 509, 517, 525, 533, 541, 549, 557,
  // Scene 03 5 cards landing
  735, 801, 867, 933, 999,
  // Scene 09 light/dark flip at 2:00 (3600)
  3600,
  // Scene 11 6 bento tiles (4020 + 8 + k*9)
  4028, 4037, 4046, 4055, 4064, 4073,
];

export const TasksmithFilm: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#071426" }}>
      {/* Master 150s procedural music score */}
      <Audio src={staticFile("audio/music.wav")} volume={0.85} />

      {/* Scene 01..12 sequences */}
      <Sequence from={SCENE_RANGES[0].from} durationInFrames={SCENE_RANGES[0].to - SCENE_RANGES[0].from}>
        <Scene01 />
      </Sequence>
      <Sequence from={SCENE_RANGES[1].from} durationInFrames={SCENE_RANGES[1].to - SCENE_RANGES[1].from}>
        <Scene02 />
      </Sequence>
      <Sequence from={SCENE_RANGES[2].from} durationInFrames={SCENE_RANGES[2].to - SCENE_RANGES[2].from}>
        <Scene03 />
      </Sequence>
      <Sequence from={SCENE_RANGES[3].from} durationInFrames={SCENE_RANGES[3].to - SCENE_RANGES[3].from}>
        <Scene04 />
      </Sequence>
      <Sequence from={SCENE_RANGES[4].from} durationInFrames={SCENE_RANGES[4].to - SCENE_RANGES[4].from}>
        <Scene05 />
      </Sequence>
      <Sequence from={SCENE_RANGES[5].from} durationInFrames={SCENE_RANGES[5].to - SCENE_RANGES[5].from}>
        <Scene06 />
      </Sequence>
      <Sequence from={SCENE_RANGES[6].from} durationInFrames={SCENE_RANGES[6].to - SCENE_RANGES[6].from}>
        <Scene07 />
      </Sequence>
      <Sequence from={SCENE_RANGES[7].from} durationInFrames={SCENE_RANGES[7].to - SCENE_RANGES[7].from}>
        <Scene08 />
      </Sequence>
      <Sequence from={SCENE_RANGES[8].from} durationInFrames={SCENE_RANGES[8].to - SCENE_RANGES[8].from}>
        <Scene09 />
      </Sequence>
      <Sequence from={SCENE_RANGES[9].from} durationInFrames={SCENE_RANGES[9].to - SCENE_RANGES[9].from}>
        <Scene10 />
      </Sequence>
      <Sequence from={SCENE_RANGES[10].from} durationInFrames={SCENE_RANGES[10].to - SCENE_RANGES[10].from}>
        <Scene11 />
      </Sequence>
      <Sequence from={SCENE_RANGES[11].from} durationInFrames={SCENE_RANGES[11].to - SCENE_RANGES[11].from}>
        <Scene12 />
      </Sequence>

      {/* Procedural SFX Hits */}
      {WHOOSH_FRAMES.map((f) => (
        <Sequence key={`whoosh-${f}`} from={Math.max(0, f - 4)} durationInFrames={24}>
          <Audio src={staticFile("audio/sfx_whoosh.wav")} volume={0.62} />
        </Sequence>
      ))}

      {STAMP_PASS_FRAMES.map((f) => (
        <Sequence key={`stamp-${f}`} from={f} durationInFrames={20}>
          <Audio src={staticFile("audio/sfx_stamp_pass.wav")} volume={0.75} />
        </Sequence>
      ))}

      {ALARM_REJECT_FRAMES.map((f) => (
        <Sequence key={`alarm-${f}`} from={f} durationInFrames={16}>
          <Audio src={staticFile("audio/sfx_alarm_reject.wav")} volume={0.72} />
        </Sequence>
      ))}

      {DIFF_INSERT_FRAMES.map((f) => (
        <Sequence key={`diff-${f}`} from={f} durationInFrames={12}>
          <Audio src={staticFile("audio/sfx_diff_insert.wav")} volume={0.72} />
        </Sequence>
      ))}

      {TICK_FRAMES.map((f) => (
        <Sequence key={`tick-${f}`} from={f} durationInFrames={6}>
          <Audio src={staticFile("audio/sfx_tick.wav")} volume={0.45} />
        </Sequence>
      ))}

      <Sequence from={RADAR_PING_FRAME} durationInFrames={24}>
        <Audio src={staticFile("audio/sfx_radar_ping.wav")} volume={0.68} />
      </Sequence>
    </AbsoluteFill>
  );
};

import React from "react";
import { Composition } from "remotion";
import { TasksmithFilm } from "./TasksmithFilm";
import { TasksmithShort } from "./TasksmithShort";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TasksmithFilm"
        component={TasksmithFilm}
        durationInFrames={4500}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="TasksmithShort"
        component={TasksmithShort}
        durationInFrames={450}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};

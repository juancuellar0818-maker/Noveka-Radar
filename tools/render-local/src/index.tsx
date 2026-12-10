import React from "react";
import { Composition, registerRoot } from "remotion";
import { Benchmark, FPS, H, W } from "./Benchmark";

const Root: React.FC = () => (
  <Composition
    id="Benchmark3D"
    component={Benchmark}
    width={W}
    height={H}
    fps={FPS}
    durationInFrames={90}
    defaultProps={{ duracion: 90 }}
    calculateMetadata={({ props }) => ({ durationInFrames: props.duracion })}
  />
);

registerRoot(Root);

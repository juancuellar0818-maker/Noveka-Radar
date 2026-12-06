import React from "react";
import { AbsoluteFill, Composition, registerRoot } from "remotion";

const Placeholder: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#05070B" }} />
);

export const RemotionRoot: React.FC = () => (
  <Composition
    id="NovekaVideo"
    component={Placeholder}
    durationInFrames={30}
    fps={30}
    width={1080}
    height={1920}
  />
);

registerRoot(RemotionRoot);

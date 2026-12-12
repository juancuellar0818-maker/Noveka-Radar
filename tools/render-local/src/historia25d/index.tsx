// Entrada propia de la exploración (no toca src/index.tsx de main).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { Prueba25D } from "./Prueba25D";
import { ModelSheet } from "./ModelSheet";
import { Historia25D, duracionHistoria } from "./Historia25D";
import { StoryboardTabla, altoTabla } from "./StoryboardTabla";

const Root: React.FC = () => (
  <>
    <Composition id="Prueba25D" component={Prueba25D as any} width={1080} height={1920} fps={30} durationInFrames={60} defaultProps={{ toma: 0 }} />
    <Composition id="ModelSheet" component={ModelSheet as any} width={1080} height={1920} fps={30} durationInFrames={1} defaultProps={{ hoja: "vistas" }} />
    <Composition id="Historia25D" component={Historia25D as any} width={1080} height={1920} fps={30} durationInFrames={300} defaultProps={{ sb: null }}
      calculateMetadata={({ props }: any) => ({ durationInFrames: props.sb ? duracionHistoria(props.sb) : 300 })} />
    <Composition id="StoryboardTabla" component={StoryboardTabla as any} width={1600} height={1000} fps={30} durationInFrames={1} defaultProps={{ sb: null, filas: [] }}
      calculateMetadata={({ props }: any) => ({ height: altoTabla(props.filas?.length ?? 1) })} />
  </>
);
registerRoot(Root);

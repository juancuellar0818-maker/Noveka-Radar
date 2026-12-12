// Entrada propia de la exploración (no toca src/index.tsx de main).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { Prueba25D } from "./Prueba25D";
import { ModelSheet } from "./ModelSheet";

const Root: React.FC = () => (
  <>
    <Composition id="Prueba25D" component={Prueba25D as any} width={1080} height={1920} fps={30} durationInFrames={60} defaultProps={{ toma: 0 }} />
    <Composition id="ModelSheet" component={ModelSheet as any} width={1080} height={1920} fps={30} durationInFrames={1} defaultProps={{ hoja: "vistas" }} />
  </>
);
registerRoot(Root);

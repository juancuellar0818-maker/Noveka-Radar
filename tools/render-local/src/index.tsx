import React from "react";
import { Composition, registerRoot } from "remotion";
import { Benchmark, FPS, H, W } from "./Benchmark";
import { Pieza, PiezaProps } from "./lib3d/Pieza";
import { Plano3D, Plano3DProps } from "./planos/Plano3D";
import { AnuncioPro3D } from "./pro/AnuncioPro3D";

const piezaDefecto: PiezaProps = { tipo: "ficha", icono: "chat", material: "vidrio", mov: "giro", luz: "lateral", ancho: 768, alto: 768, cuadros: 90 };
const planoDefecto: Plano3DProps = { tipo: "gancho", cuadros: 90, semilla: 1, icono: "chat", luz1: "#3B82F6", luz2: "#F59E0B", camara: "dolly" };

const Root: React.FC = () => (
  <>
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
    {/* Piezas de la librería (fondo transparente) */}
    <Composition
      id="Pieza"
      component={Pieza}
      width={768}
      height={768}
      fps={30}
      durationInFrames={90}
      defaultProps={piezaDefecto}
      calculateMetadata={({ props }) => ({ durationInFrames: props.cuadros, width: props.ancho, height: props.alto })}
    />
    {/* Planos 3D únicos (gancho y giro) */}
    <Composition
      id="Plano3D"
      component={Plano3D}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={90}
      defaultProps={planoDefecto}
      calculateMetadata={({ props }) => ({ durationInFrames: props.cuadros })}
    />
    {/* Anuncio Pro 3D completo (fase A): props = { plan, paleta, material, hero, audio } desde pro.mjs */}
    <Composition
      id="AnuncioPro3D"
      component={AnuncioPro3D as any}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={30}
      defaultProps={{} as any}
      calculateMetadata={({ props }: any) => ({ durationInFrames: props.plan?.cuadros ?? 30 })}
    />
  </>
);

registerRoot(Root);

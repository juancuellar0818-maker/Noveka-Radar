import React from "react";
import { Composition, registerRoot } from "remotion";
import { Benchmark, FPS, H, W } from "./Benchmark";
import { Plano3D, Plano3DProps } from "./planos/Plano3D";
import { AnuncioPro3D } from "./pro/AnuncioPro3D";
import { AnuncioPro } from "./anuncio/AnuncioPro";
import { Storyboard, FILA, CABECERA, ANCHO } from "./anuncio/Storyboard";
import { DatoCurioso } from "./dato/DatoCurioso";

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
    {/* Anuncio Pro (motion graphics con storyboard): props = { plan, audio } desde anuncio.mjs */}
    <Composition
      id="AnuncioPro"
      component={AnuncioPro as any}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={30}
      defaultProps={{} as any}
      calculateMetadata={({ props }: any) => ({ durationInFrames: props.plan?.cuadros ?? 30 })}
    />
    {/* Datos curiosos (formato 4): props = { plan, audio } desde dato.mjs */}
    <Composition
      id="DatoCurioso"
      component={DatoCurioso as any}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={30}
      defaultProps={{} as any}
      calculateMetadata={({ props }: any) => ({ durationInFrames: props.plan?.cuadros ?? 30 })}
    />
    <Composition
      id="Storyboard"
      component={Storyboard as any}
      width={ANCHO}
      height={1000}
      fps={30}
      durationInFrames={1}
      defaultProps={{ titulo: "", filas: [], carpeta: "", resumen: "" } as any}
      calculateMetadata={({ props }: any) => ({ height: CABECERA + 60 + (props.filas?.length ?? 1) * FILA })}
    />
  </>
);

registerRoot(Root);

// Escena 2.5D: set 3D + personajes 2D + luz por hora del día + bruma de profundidad + postproceso.
// Motor: three.js dentro de Remotion (regla del piloto: 3D con interfaz/2D encima → three.js).
import React, { useLayoutEffect, useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Bloom, DepthOfField, EffectComposer, Noise, Vignette, HueSaturation, BrightnessContrast } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import * as THREE from "three";
import { EstadoSet, Haz, PALETA_HORA, SetPanaderia } from "./SetPanaderia";
import { Personaje3D, PersonajeEnSet, RegistroVista } from "./Personaje3D";
import { Props25D } from "./Props25D";
import { SetLocal } from "./SetLocal";
import { PropsLocal } from "./PropsLocal";
import type { PropSet } from "./storyboard";

export const W = 1080, H = 1920;

export type PoseCamara = { pos: [number, number, number]; mira: [number, number, number]; fov: number; foco?: [number, number, number]; desenfoque?: number; roll?: number };
/** Color script: saturación, temperatura y contraste por beat. */
export type Grado = { sat: number; calidez: number; brillo: number; contraste: number };

const Camara: React.FC<{ c: PoseCamara }> = ({ c }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = c.fov; cam.near = 0.05; cam.far = 90;
    cam.position.set(...c.pos);
    cam.up.set(Math.sin(c.roll ?? 0), Math.cos(c.roll ?? 0), 0);
    cam.lookAt(...c.mira);
    cam.updateProjectionMatrix();
  });
  return null;
};

export const Escena25D: React.FC<{
  t: number; semilla: number; cam: PoseCamara; set: EstadoSet & { props?: PropSet[] }; personajes: PersonajeEnSet[]; grado?: Grado; registro?: (r: RegistroVista) => void;
}> = ({ t, semilla, cam, set, personajes, grado, registro }) => {
  const pal = PALETA_HORA[set.hora];
  const camV = useMemo(() => new THREE.Vector3(), []);
  camV.set(...cam.pos);
  const foco = cam.foco ?? cam.mira;
  const g = grado ?? { sat: 0, calidez: 0, brillo: 0, contraste: 0 };
  // La calidez del color script tiñe la luz de relleno (frío ↔ cálido) en vez de un filtro plano.
  const relleno = new THREE.Color(pal.amb).lerp(new THREE.Color(g.calidez >= 0 ? "#FFC58A" : "#7FA2E0"), Math.min(1, Math.abs(g.calidez)) * 0.6);
  const noche = set.hora === "noche" || set.hora === "madrugada";
  // Los haces aditivos se apilan cuando la cámara los atraviesa a lo largo (tele largo o desde la calle
  // mirando hacia adentro) y lavan toda la imagen: se apagan en esos planos.
  const kTele = Math.min(1, Math.max(0, (cam.fov - 16) / 24));
  const kHaz = kTele * kTele * (3 - 2 * kTele) * (cam.pos[2] > 4 ? 0.25 : 1);
  return (
    <ThreeCanvas width={W} height={H} shadows={set.efectos?.sombras !== false} gl={{ antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping, outputColorSpace: THREE.SRGBColorSpace }} camera={{ fov: cam.fov, position: cam.pos }}>
      <Camara c={cam} />
      <color attach="background" args={[pal.cielo[1]]} />
      {/* la niebla empieza detrás del sujeto: en un tele largo (dolly zoom desde la calle) no lava la imagen */}
      <fog attach="fog" args={[pal.niebla, Math.max(7, Math.hypot(cam.pos[0] - cam.mira[0], cam.pos[2] - cam.mira[2]) + 1.5), 26]} />
      <hemisphereLight args={[relleno, new THREE.Color("#7A4A2E"), pal.ambI]} />
      <ambientLight color={relleno} intensity={0.25} />
      {/* sol (o luna) entrando por la vitrina y la puerta: sombras largas y haz con volumen */}
      <directionalLight position={noche ? [-6, 9, 14] : [5, 7.5, 14]} intensity={pal.solI} color={pal.sol} castShadow
        shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.02}
        shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9} shadow-camera-near={1} shadow-camera-far={40} />
      {!noche && (<>
        <Haz desde={[2.0, 2.4, 4.1]} hacia={[0.6, 0.0, 0.6]} ancho={1.3} color={pal.sol} opacidad={0.16 * kHaz} />
        <Haz desde={[0, 2.3, 4.1]} hacia={[-0.7, 0.0, 1.6]} ancho={0.8} color={pal.sol} opacidad={0.12 * kHaz} />
      </>)}
      {[-1.8, 0, 1.8].map((x) => <Haz key={x} desde={[x, 2.62, -0.6]} hacia={[x, 0.9, -0.6]} ancho={0.55} color="#FFC77A" opacidad={(noche ? 0.14 : 0.07) * kHaz} />)}
      {(set as any).kit ? <SetLocal e={set as any} semilla={semilla} /> : <SetPanaderia e={set} semilla={semilla} />}
      {(set as any).kit ? <PropsLocal props={set.props as any} t={t} falla={(set as any).falla ?? 0} /> : <Props25D props={set.props} />}
      {personajes.map((p, i) => <Personaje3D key={i} p={p} t={t} semilla={semilla + i * 7} camara={camV} registro={registro} />)}
      {set.efectos?.post !== false && <EffectComposer multisampling={0}>
        <DepthOfField target={foco as any} focalLength={0.035} bokehScale={cam.desenfoque ?? 2.2} />
        <Bloom luminanceThreshold={0.82} luminanceSmoothing={0.25} intensity={0.55} mipmapBlur radius={0.6} />
        <HueSaturation saturation={g.sat} hue={0} />
        <Vignette eskil={false} offset={0.28} darkness={0.55} />
        <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.22} />
        {/* Brillo/contraste al final: antes del grano dejaba valores negativos y la mezcla "soft light" los volvía blancos. */}
        <BrightnessContrast brightness={g.brillo} contrast={g.contraste} />
      </EffectComposer>}
    </ThreeCanvas>
  );
};

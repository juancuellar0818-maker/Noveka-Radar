// Planos 3D únicos de cada video (gancho y giro), opacos, a 1080×1920 y 30 fps.
// Los renderiza el PC (worker local) con la duración exacta que dio la voz, y Modal los usa
// como fondo del plano. El texto NO va aquí: lo pone la composición encima.
// Cada video cambia semilla, icono, paleta y movimiento de cámara: así no salen dos iguales.
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Bloom, DepthOfField, EffectComposer, Noise, Vignette } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import * as THREE from "three";
import { Entorno, geoFicha, geoIcono, Icono, ICONOS, mulberry32, texturaPunto } from "../lib3d/comun";
import { ease, resorte } from "../lib3d/poses.js";

export type Plano3DProps = {
  tipo: "gancho" | "giro";
  cuadros: number;
  semilla: number;
  icono: Icono; // icono protagonista (según el nicho)
  luz1: string; // color de luz principal (zafiro por defecto)
  luz2: string; // acento puntual (naranja o cian)
  camara?: "dolly" | "orbita" | "inclinacion";
};

const FichaH: React.FC<{ icono: Icono; vidrio: boolean; pos: [number, number, number]; rot: [number, number, number]; escala?: number; brillo?: number; color?: THREE.Color | string }> = ({ icono, vidrio, pos, rot, escala = 1, brillo = 1, color = "#9CC4FF" }) => {
  const cuerpo = useMemo(geoFicha, []);
  const ico = useMemo(() => geoIcono(icono), [icono]);
  return (
    <group position={pos} rotation={rot} scale={escala}>
      <mesh geometry={cuerpo} position={[0, 0, -0.17]}>
        {vidrio ? (
          <meshPhysicalMaterial color="#CFE4FF" transmission={1} thickness={0.8} roughness={0.05} ior={1.45} clearcoat={1} iridescence={0.3} />
        ) : (
          <meshPhysicalMaterial color="#B9C0CA" metalness={0.93} roughness={0.15} clearcoat={1} clearcoatRoughness={0.06} />
        )}
      </mesh>
      <mesh geometry={ico} position={[0, 0, 0.3]}>
        <meshStandardMaterial color="#EAF2FF" emissive={color} emissiveIntensity={1.15 * brillo} toneMapped={false} />
      </mesh>
    </group>
  );
};

const Camara: React.FC<{ cuadros: number; modo: string; giro: boolean }> = ({ cuadros, modo, giro }) => {
  const f = useCurrentFrame();
  const { camera } = useThree();
  const t = f / Math.max(1, cuadros - 1);
  // La cámara nunca se queda quieta: siempre hay dolly + algo de órbita o inclinación.
  const dist = interpolate(t, [0, 1], giro ? [9.6, 7.8] : [9.8, 7.6]);
  const ang = modo === "orbita" || giro ? interpolate(t, [0, 1], giro ? [-0.9, 0.7] : [-0.35, 0.3]) : interpolate(t, [0, 1], [-0.12, 0.12]);
  const alto = modo === "inclinacion" ? interpolate(t, [0, 1], [2.2, -0.4]) : 0.4 + Math.sin(t * Math.PI) * 0.3;
  camera.position.set(Math.sin(ang) * dist, alto, Math.cos(ang) * dist);
  camera.lookAt(0, 0, 0);
  (camera as THREE.PerspectiveCamera).rotation.z += Math.sin(t * Math.PI) * 0.04;
  return null;
};

const Polvo: React.FC<{ semilla: number; color: string }> = ({ semilla, color }) => {
  const f = useCurrentFrame();
  const tex = useMemo(texturaPunto, []);
  const geo = useMemo(() => {
    const r = mulberry32(semilla);
    const n = 600;
    const p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      p[i * 3] = (r() - 0.5) * 14;
      p[i * 3 + 1] = (r() - 0.5) * 20;
      p[i * 3 + 2] = -10 + r() * 14;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    return g;
  }, [semilla]);
  return (
    <points geometry={geo} position={[0, f * 0.006, 0]} rotation={[0, f * 0.0025, 0]}>
      <pointsMaterial map={tex} color={color} size={0.09} sizeAttenuation transparent opacity={0.8} depthWrite={false} toneMapped={false} />
    </points>
  );
};

export const Plano3D: React.FC<Plano3DProps> = ({ tipo, cuadros, semilla, icono, luz1, luz2, camara = "dolly" }) => {
  const f = useCurrentFrame();
  const r = useMemo(() => mulberry32(semilla), [semilla]);
  const t = f / Math.max(1, cuadros - 1);
  // Satélites: otras fichas con otros iconos, a distinta profundidad (salen de foco).
  const satelites = useMemo(() => {
    const otros = ICONOS.filter((i) => i !== icono);
    return Array.from({ length: 6 }, (_, i) => ({
      icono: otros[i % otros.length],
      pos: [(r() - 0.5) * 7, (r() - 0.5) * 10, -2 - r() * 7] as [number, number, number],
      fase: r() * 6,
      vel: 0.5 + r(),
      vidrio: r() > 0.5,
    }));
  }, [icono, r]);
  const fondo = useMemo<[string, string, string]>(() => ["#0A1430", "#05070B", "#0B0F17"], []);

  // Gancho: la ficha protagonista llega desde el fondo girando y frena con un pequeño rebote.
  // Giro (micro-giro a mitad del video): la luz cambia de color y la ficha da media vuelta.
  const llegada = resorte(t * 1.6);
  const heroPos: [number, number, number] =
    tipo === "gancho" ? [interpolate(llegada, [0, 1], [1.8, 0]), interpolate(llegada, [0, 1], [-1.6, -0.2]), interpolate(llegada, [0, 1], [-14, 0.2])] : [0, -0.2 + Math.sin(t * Math.PI) * 0.2, -0.4];
  const heroRot: [number, number, number] =
    tipo === "gancho" ? [0.15, interpolate(llegada, [0, 1], [3.4, 0.25]) + t * 0.3, interpolate(llegada, [0, 1], [0.6, 0.04])] : [0.12, interpolate(ease(t), [0, 1], [-Math.PI, 0.2]), 0.03];
  const mezcla = tipo === "giro" ? ease(Math.min(1, Math.max(0, (t - 0.35) / 0.3))) : 0;
  const c1 = new THREE.Color(luz1).lerp(new THREE.Color(luz2), mezcla * 0.85);

  return (
    <AbsoluteFill style={{ background: "#05070B" }}>
      <ThreeCanvas width={1080} height={1920} camera={{ fov: 38, position: [0, 0, 9], near: 0.1, far: 80 }} gl={{ antialias: true }}>
        <Entorno fondo={fondo} />
        <Camara cuadros={cuadros} modo={camara} giro={tipo === "giro"} />
        <fog attach="fog" args={["#05070B", 9, 22]} />
        <ambientLight intensity={0.1} />
        <pointLight position={[-3, 3, 4]} intensity={80} color={c1} />
        <pointLight position={[4, -2, 2]} intensity={tipo === "giro" ? 20 + mezcla * 50 : 26} color={luz2} />
        <spotLight position={[0, 8, 2]} angle={0.4} penumbra={0.8} intensity={45} color={c1} />
        <FichaH icono={icono} vidrio pos={heroPos} rot={heroRot} escala={1.25} brillo={1 + mezcla * 0.3} color={c1.clone().lerp(new THREE.Color("#FFFFFF"), 0.35)} />
        {satelites.map((s, i) => (
          <FichaH
            key={i}
            icono={s.icono}
            vidrio={s.vidrio}
            pos={[s.pos[0], s.pos[1] + Math.sin(f / 20 + s.fase) * 0.15, s.pos[2]]}
            rot={[0.2 * Math.sin(f / 25 + s.fase), (f / 90) * s.vel + s.fase, 0.08]}
            brillo={0.55}
            color={c1}
          />
        ))}
        <Polvo semilla={semilla + 1} color="#9CC4FF" />
        <EffectComposer multisampling={0}>
          <DepthOfField focusDistance={0.012} focalLength={0.03} bokehScale={5} />
          <Bloom luminanceThreshold={0.62} luminanceSmoothing={0.2} intensity={0.85} mipmapBlur />
          <Noise opacity={0.06} blendFunction={BlendFunction.OVERLAY} />
          <Vignette offset={0.25} darkness={0.8} />
        </EffectComposer>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

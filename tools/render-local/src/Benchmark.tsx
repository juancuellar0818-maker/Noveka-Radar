// Escena de prueba de la Fase 1A: ficha de vidrio con icono que brilla (bloom),
// profundidad de campo, partículas y cámara en movimiento continuo (dolly + órbita).
// Todo es determinista (sin Math.random ni reloj): el mismo cuadro sale igual siempre.
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, Easing, interpolate, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Bloom, DepthOfField, EffectComposer, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export const W = 1080;
export const H = 1920;
export const FPS = 30;
const ease = Easing.bezier(0.16, 1, 0.3, 1);

// Pseudoaleatorio con semilla (determinista).
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rounded(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2);
  s.lineTo(w / 2 - r, -h / 2);
  s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r);
  s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  s.lineTo(-w / 2 + r, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  s.lineTo(-w / 2, -h / 2 + r);
  s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  return s;
}

// Fondo con degradado (textura generada en código) + entorno para reflejos.
// También escribe en la consola del navegador qué GPU usó WebGL (el benchmark lo lee).
const Entorno: React.FC = () => {
  const { gl, scene } = useThree();
  const [h] = useState(() => delayRender("entorno"));
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 256;
    const g = c.getContext("2d")!;
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#0A1430");
    grad.addColorStop(0.55, "#05070B");
    grad.addColorStop(1, "#0B0F17");
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    scene.background = tex;
    const ctx = gl.getContext();
    const ext = ctx.getExtension("WEBGL_debug_renderer_info");
    const gpu = ext ? ctx.getParameter(ext.UNMASKED_RENDERER_WEBGL) : ctx.getParameter(ctx.RENDERER);
    console.log("NOVEKA_GPU " + String(gpu));
    continueRender(h);
  }, [gl, scene, h]);
  return null;
};

const Ficha: React.FC<{ pos: [number, number, number]; color: string; vidrio?: boolean; giro: number; fase: number }> = ({ pos, color, vidrio, giro, fase }) => {
  const f = useCurrentFrame();
  const cuerpo = useMemo(() => new THREE.ExtrudeGeometry(rounded(1.4, 1.4, 0.42), { depth: 0.34, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.09, bevelSegments: 8, curveSegments: 20 }), []);
  const icono = useMemo(() => {
    const b = rounded(0.86, 0.6, 0.22);
    const cola = new THREE.Shape();
    cola.moveTo(-0.24, -0.3);
    cola.lineTo(-0.36, -0.48);
    cola.lineTo(-0.04, -0.3);
    return new THREE.ExtrudeGeometry([b, cola], { depth: 0.1, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3, curveSegments: 14 });
  }, []);
  const y = Math.sin(f / 17 + fase) * 0.1;
  return (
    <group position={[pos[0], pos[1] + y, pos[2]]} rotation={[0.22 * Math.sin(f / 23 + fase), (f / 90) * giro + fase, 0.08]}>
      <mesh geometry={cuerpo} position={[0, 0, -0.17]}>
        {vidrio ? (
          <meshPhysicalMaterial color={color} transmission={1} thickness={0.7} roughness={0.06} ior={1.45} clearcoat={1} iridescence={0.3} />
        ) : (
          <meshPhysicalMaterial color={color} metalness={0.92} roughness={0.16} clearcoat={1} clearcoatRoughness={0.08} />
        )}
      </mesh>
      <mesh geometry={icono} position={[0, 0.03, 0.27]}>
        <meshStandardMaterial color="#EAF2FF" emissive="#60A5FA" emissiveIntensity={vidrio ? 2.2 : 0.4} toneMapped={false} />
      </mesh>
    </group>
  );
};

const Particulas: React.FC = () => {
  const f = useCurrentFrame();
  const geo = useMemo(() => {
    const r = mulberry32(7);
    const n = 700;
    const p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      p[i * 3] = (r() - 0.5) * 12;
      p[i * 3 + 1] = (r() - 0.5) * 18;
      p[i * 3 + 2] = -8 + r() * 12;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    return g;
  }, []);
  return (
    <points geometry={geo} position={[0, f * 0.006, 0]} rotation={[0, f * 0.002, 0]}>
      <pointsMaterial color="#9CC4FF" size={0.035} sizeAttenuation transparent opacity={0.75} toneMapped={false} />
    </points>
  );
};

const Camara: React.FC<{ duracion: number }> = ({ duracion }) => {
  const f = useCurrentFrame();
  const { camera } = useThree();
  const t = interpolate(f, [0, duracion], [0, 1], { easing: ease, extrapolateRight: "clamp" });
  const ang = interpolate(t, [0, 1], [-0.32, 0.22]);
  const dist = interpolate(t, [0, 1], [9.2, 6.6]);
  camera.position.set(Math.sin(ang) * dist, 0.5 + 0.35 * t, Math.cos(ang) * dist);
  camera.lookAt(0, 0, 0);
  return null;
};

export const Benchmark: React.FC<{ duracion: number }> = ({ duracion }) => (
  <AbsoluteFill style={{ background: "#05070B" }}>
    <ThreeCanvas width={W} height={H} camera={{ fov: 38, position: [0, 0, 9], near: 0.1, far: 60 }} gl={{ antialias: true }}>
      <Entorno />
      <Camara duracion={duracion} />
      <ambientLight intensity={0.12} />
      <pointLight position={[-3, 3, 4]} intensity={70} color="#3B82F6" />
      <pointLight position={[4, -2, 2]} intensity={28} color="#F59E0B" />
      <Ficha pos={[0, 0, 0]} color="#BFE3FF" vidrio giro={1.1} fase={0} />
      <Ficha pos={[-1.9, 2.3, -2.2]} color="#C0C6D0" giro={-0.8} fase={1.3} />
      <Ficha pos={[1.9, -2.2, -1.2]} color="#1D4ED8" giro={0.9} fase={2.1} />
      <Ficha pos={[2.3, 2.7, -4.5]} color="#60A5FA" giro={0.6} fase={0.7} />
      <Ficha pos={[-2.4, -2.8, -3.4]} color="#E5E7EB" giro={-1} fase={2.8} />
      <Particulas />
      <EffectComposer multisampling={0}>
        <DepthOfField focusDistance={0.012} focalLength={0.03} bokehScale={5} />
        <Bloom luminanceThreshold={0.55} luminanceSmoothing={0.2} intensity={1.3} mipmapBlur />
        <Vignette offset={0.25} darkness={0.75} />
      </EffectComposer>
    </ThreeCanvas>
  </AbsoluteFill>
);

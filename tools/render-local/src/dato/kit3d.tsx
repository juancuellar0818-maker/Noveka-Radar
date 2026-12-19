// Kit 3D de los datos curiosos: el mismo motor aprobado del Anuncio Pro (three.js + @remotion/three, luz
// motivada con luz de borde, sombras de contacto, bloom, profundidad de campo, grano y viñeta), pensado
// para que cada video arme su tema desde cero con piezas con volumen. Todo es determinista (sin reloj).
import React, { useLayoutEffect, useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { Bloom, DepthOfField, EffectComposer, Noise, Vignette } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import * as THREE from "three";
import { mulberry32 } from "../comun3d";

export const W = 1080, H = 1920;
export type V3 = [number, number, number];
export type Cam = { pos: V3; look: V3; fov: number; roll?: number; foco?: V3; bokeh?: number };

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const lerpV = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const suave = (k: number) => { const x = cl(k); return x * x * x * (x * (x * 6 - 15) + 10); };      // smootherstep
export const salida = (k: number) => 1 - Math.pow(1 - cl(k), 3);                                         // easeOutCubic
export const entra = (k: number) => Math.pow(cl(k), 3);
/** Rampa con asentamiento: sobrepasa un poco y se acomoda (anticipación + follow-through). */
export const resorte = (k: number) => { const x = cl(k); return 1 - Math.exp(-6 * x) * Math.cos(11 * x); };
/** Cámara entre dos poses con easing; `ant` mete una anticipación (retrocede un poco antes de entrar). */
export function entreCamaras(a: Cam, b: Cam, k: number, ant = 0): Cam {
  const q = suave(k);
  const retro = ant ? -ant * Math.sin(Math.min(1, k * 3) * Math.PI) * (1 - k) : 0;
  const pos = lerpV(a.pos, b.pos, q);
  const look = lerpV(a.look, b.look, q);
  if (retro) { const d = [pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]]; pos[0] += d[0] * -retro; pos[1] += d[1] * -retro; pos[2] += d[2] * -retro; }
  return { pos, look, fov: lerp(a.fov, b.fov, q), roll: lerp(a.roll ?? 0, b.roll ?? 0, q), foco: b.foco ? lerpV(a.foco ?? b.foco, b.foco, q) : a.foco, bokeh: lerp(a.bokeh ?? 3, b.bokeh ?? 3, q) };
}

function camaraThree(cam: Cam) {
  const c = new THREE.PerspectiveCamera(cam.fov, W / H, 0.01, 200);
  const r = cam.roll ?? 0;
  c.position.set(...cam.pos);
  c.up.set(Math.sin(r), Math.cos(r), 0);
  c.lookAt(...cam.look);
  c.updateMatrixWorld();
  c.updateProjectionMatrix();
  return c;
}
/** Punto 3D → píxeles del cuadro (para que las etiquetas sigan a la estructura que nombran). */
export function proyectar(cam: Cam, p: V3) {
  const v = new THREE.Vector3(...p).project(camaraThree(cam));
  return { x: (v.x * 0.5 + 0.5) * W, y: (-v.y * 0.5 + 0.5) * H, z: v.z };
}

const Camara: React.FC<{ cam: Cam }> = ({ cam }) => {
  const { camera, gl } = useThree();
  useLayoutEffect(() => {
    gl.localClippingEnabled = true;
    const c = camera as THREE.PerspectiveCamera;
    c.fov = cam.fov; c.near = 0.01; c.far = 200;
    const r = cam.roll ?? 0;
    c.position.set(...cam.pos);
    c.up.set(Math.sin(r), Math.cos(r), 0);
    c.lookAt(...cam.look);
    c.updateProjectionMatrix();
  });
  return null;
};

export type Luz = { llave?: V3; colorLlave?: string; intLlave?: number; rim?: V3; colorRim?: string; intRim?: number; ambiente?: string; intAmb?: number; relleno?: string };

/** Escena con luz de estudio motivada, post (bloom, profundidad de campo, grano, viñeta) y fondo degradado. */
export const Escena: React.FC<{ cam: Cam; luz?: Luz; fondo?: [string, string]; bloom?: number; grano?: number; vineta?: number; sombra?: { y: number; escala?: number; opacidad?: number } | null; niebla?: [string, number, number]; children: React.ReactNode }> = ({ cam, luz = {}, fondo = ["#0B0F17", "#05070B"], bloom = 0.5, grano = 0.12, vineta = 0.68, sombra = null, niebla, children }) => {
  const L = { llave: [3, 4, 4] as V3, colorLlave: "#DCEBFF", intLlave: 2, rim: [-3, 2, -3] as V3, colorRim: "#60A5FA", intRim: 10, ambiente: "#16203A", intAmb: 0.3, ...luz };
  const fondoTex = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 32; c.height = 512; const g = c.getContext("2d")!;
    const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, fondo[0]); gr.addColorStop(1, fondo[1]);
    g.fillStyle = gr; g.fillRect(0, 0, 32, 512);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, [fondo[0], fondo[1]]);
  const foco = cam.foco ?? cam.look;
  return (
    <ThreeCanvas width={W} height={H} shadows gl={{ antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping, outputColorSpace: THREE.SRGBColorSpace }} camera={{ fov: cam.fov, position: [0, 0, 6] }}>
      <primitive object={fondoTex} attach="background" />
      <Camara cam={cam} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={1.0} color={L.colorLlave} position={[2, 5, 3]} rotation-x={Math.PI / 2} scale={[6, 3, 1]} />
        <Lightformer form="rect" intensity={1.2} color={L.colorRim} position={[-5, 1, -3]} rotation-y={Math.PI / 2} scale={[3, 6, 1]} />
        <Lightformer form="rect" intensity={0.5} color="#FFFFFF" position={[4, 0, 3]} rotation-y={-Math.PI / 2} scale={[2, 5, 1]} />
      </Environment>
      <ambientLight color={L.ambiente} intensity={L.intAmb} />
      <directionalLight position={L.llave} intensity={L.intLlave} color={L.colorLlave} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} shadow-radius={6} />
      <spotLight position={L.rim} angle={0.7} penumbra={0.9} intensity={L.intRim} color={L.colorRim} distance={30} decay={1.4} />
      {niebla && <fog attach="fog" args={niebla} />}
      {children}
      {sombra && <ContactShadows position={[0, sombra.y, 0]} opacity={sombra.opacidad ?? 0.7} scale={sombra.escala ?? 8} blur={2.8} far={3} resolution={512} color="#000000" frames={Infinity} />}
      <EffectComposer multisampling={0}>
        <DepthOfField target={foco} focalLength={0.05} bokehScale={cam.bokeh ?? 3} />
        <Bloom luminanceThreshold={0.9} luminanceSmoothing={0.25} intensity={bloom} mipmapBlur radius={0.6} />
        <Noise opacity={grano} blendFunction={BlendFunction.OVERLAY} />
        <Vignette offset={0.25} darkness={vineta} />
      </EffectComposer>
    </ThreeCanvas>
  );
};

// ── Texturas procedurales (canvas) ──
export function texCanvas(w: number, h: number, dibujar: (g: CanvasRenderingContext2D, w: number, h: number) => void, opts: { repeat?: [number, number]; srgb?: boolean } = {}) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d")!; dibujar(g, w, h);
  const t = new THREE.CanvasTexture(c);
  if (opts.srgb !== false) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (opts.repeat) t.repeat.set(...opts.repeat);
  t.anisotropy = 4;
  return t;
}
/** Ruido de grano fino para rugosidad / relieve (escala de grises). */
export function texRuido(semilla: number, w = 256, contraste = 0.5) {
  return texCanvas(w, w, (g) => {
    const r = mulberry32(semilla); const d = g.createImageData(w, w);
    for (let i = 0; i < w * w; i++) { const v = 128 + (r() - 0.5) * 255 * contraste; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 255; }
    g.putImageData(d, 0, 0);
  }, { srgb: false });
}
export const texPunto = (() => { let t: THREE.Texture | null = null; return () => t ?? (t = texCanvas(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.3, "rgba(255,255,255,0.5)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); })); })();

// ── Partículas con intención (deterministas, derivan lento con el tiempo) ──
export const Particulas: React.FC<{ n: number; semilla: number; caja: [V3, V3]; t: number; color?: string; tam?: number; deriva?: V3; opacidad?: number; brillo?: number }> = ({ n, semilla, caja, t, color = "#CFE3FF", tam = 0.05, deriva = [0, 0.05, 0], opacidad = 0.6, brillo = 1 }) => {
  const geo = useMemo(() => {
    const r = mulberry32(semilla); const p = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) p[i * 3 + k] = lerp(caja[0][k], caja[1][k], r());
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); return g;
  }, [n, semilla]); // eslint-disable-line
  const pos = geo.attributes.position as THREE.BufferAttribute; const base = useMemo(() => Float32Array.from(pos.array as Float32Array), [geo]); // eslint-disable-line
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) {
    const ext = caja[1][k] - caja[0][k]; let v = base[i * 3 + k] + deriva[k] * t + Math.sin(t * 0.7 + i * 1.7 + k) * 0.02;
    v = caja[0][k] + ((((v - caja[0][k]) % ext) + ext) % ext); (pos.array as Float32Array)[i * 3 + k] = v;
  }
  pos.needsUpdate = true;
  return <points geometry={geo}><pointsMaterial map={texPunto()} color={new THREE.Color(color).multiplyScalar(brillo)} size={tam} sizeAttenuation transparent opacity={opacidad} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></points>;
};

// ── Rayos de luz y fotones ──
const _y = new THREE.Vector3(0, 1, 0);
function orientar(a: V3, b: V3) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); const d = B.clone().sub(A); const len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(_y, d.clone().normalize());
  return { pos: A.clone().add(B).multiplyScalar(0.5).toArray() as V3, q, len };
}
/** Punto a lo largo de una polilínea (k de 0 a 1). */
export function puntoEn(pts: V3[], k: number): V3 {
  const L = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2])); const tot = L.reduce((a, b) => a + b, 0);
  let d = cl(k) * tot;
  for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) return lerpV(pts[i], pts[i + 1], L[i] ? cl(d / L[i]) : 0); d -= L[i]; }
  return pts.at(-1)!;
}
/** Rayo con núcleo brillante y halo, dibujado hasta `k` (0–1) a lo largo de la polilínea. */
export const Rayo3D: React.FC<{ pts: V3[]; k: number; color: string; ancho?: number; intensidad?: number; halo?: number; k0?: number }> = ({ pts, k, color, ancho = 0.02, intensidad = 3, halo = 4, k0 = 0 }) => {
  if (k <= 0) return null;
  const L = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2])); const tot = L.reduce((a, b) => a + b, 0);
  const d0 = cl(k0) * tot, d1 = cl(k) * tot; let acc = 0; const segs: React.ReactNode[] = [];
  const nucleo = new THREE.Color(color).lerp(new THREE.Color("#FFFFFF"), 0.55).multiplyScalar(intensidad);
  const aura = new THREE.Color(color).multiplyScalar(intensidad * 0.6);
  for (let i = 0; i < L.length; i++) {
    const a = Math.max(acc, d0), b = Math.min(acc + L[i], d1); acc += L[i];
    if (b <= a) continue;
    const pa = lerpV(pts[i], pts[i + 1], (a - (acc - L[i])) / L[i]), pb = lerpV(pts[i], pts[i + 1], (b - (acc - L[i])) / L[i]);
    const o = orientar(pa, pb);
    segs.push(<group key={i} position={o.pos} quaternion={o.q}>
      <mesh scale={[ancho, o.len, ancho]}><cylinderGeometry args={[1, 1, 1, 8]} /><meshBasicMaterial color={nucleo} toneMapped={false} /></mesh>
      <mesh scale={[ancho * halo, o.len, ancho * halo]}><cylinderGeometry args={[1, 1, 1, 12]} /><meshBasicMaterial color={aura} transparent opacity={0.16} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>
    </group>);
  }
  return <group>{segs}</group>;
};
/** Fotón: esfera emisiva con estela corta, en una polilínea. */
export const Foton3D: React.FC<{ pts: V3[]; k: number; color: string; r?: number; estela?: number; intensidad?: number }> = ({ pts, k, color, r = 0.04, estela = 0.12, intensidad = 4 }) => {
  if (k <= 0 || k >= 1) return null;
  const p = puntoEn(pts, k); const c = new THREE.Color(color).lerp(new THREE.Color("#FFFFFF"), 0.6).multiplyScalar(intensidad);
  return <group>
    <mesh position={p}><sphereGeometry args={[r, 16, 16]} /><meshBasicMaterial color={c} toneMapped={false} /></mesh>
    <sprite position={p} scale={[r * 6, r * 6, 1]}><spriteMaterial map={texPunto()} color={new THREE.Color(color).multiplyScalar(1.6)} transparent opacity={0.65} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>
    {estela > 0 && <Rayo3D pts={[puntoEn(pts, Math.max(0, k - estela)), p]} k={1} color={color} ancho={r * 0.55} intensidad={intensidad * 0.7} halo={3} />}
  </group>;
};
/** Destello de absorción o rebote (anillo que se abre) una vez a partir de t0. */
export const Destello3D: React.FC<{ p: V3; t: number; t0: number; color: string; r?: number; dur?: number }> = ({ p, t, t0, color, r = 0.3, dur = 0.55 }) => {
  const e = cl((t - t0) / dur); if (e <= 0 || e >= 1) return null;
  const c = new THREE.Color(color).multiplyScalar(3);
  return <group position={p}>
    <sprite scale={[r * (1 + e * 2.5), r * (1 + e * 2.5), 1]}><spriteMaterial map={texPunto()} color={c} transparent opacity={1 - e} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>
  </group>;
};

/** Haz de luz volumétrico falso: cono aditivo con degradado, para luz que entra por una ventana o desde el sol. */
export const HazVolumen: React.FC<{ de: V3; a: V3; r0: number; r1: number; color: string; opacidad?: number }> = ({ de, a, r0, r1, color, opacidad = 0.12 }) => {
  const o = orientar(de, a);
  const alfa = useMemo(() => texCanvas(8, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#FFFFFF"); gr.addColorStop(1, "#000000"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, { srgb: false }), []);
  return <group position={o.pos} quaternion={o.q}>
    <mesh><cylinderGeometry args={[r1, r0, o.len, 40, 1, true]} /><meshBasicMaterial color={color} alphaMap={alfa} transparent opacity={opacidad} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} toneMapped={false} /></mesh>
  </group>;
};

/** Zoom de escala sin saltos: la distancia al punto mirado cambia en escala logarítmica (velocidad aparente constante). */
export function zoomLog(a: Cam, b: Cam, k: number, curva?: (k: number) => number, curvaGiro?: (k: number) => number): Cam {
  const q = curva ? curva(k) : suave(k), g = curvaGiro ? curvaGiro(k) : q;
  const look = lerpV(a.look, b.look, g);
  const da = new THREE.Vector3(...a.pos).sub(new THREE.Vector3(...a.look)), db = new THREE.Vector3(...b.pos).sub(new THREE.Vector3(...b.look));
  const la = da.length(), lb = db.length();
  const dir = da.clone().normalize().lerp(db.clone().normalize(), g).normalize();
  const d = Math.exp(lerp(Math.log(la), Math.log(lb), q));
  const pos: V3 = [look[0] + dir.x * d, look[1] + dir.y * d, look[2] + dir.z * d];
  return { pos, look, fov: lerp(a.fov, b.fov, q), foco: b.foco ? lerpV(a.foco ?? b.foco, b.foco, q) : a.foco, bokeh: lerp(a.bokeh ?? 3, b.bokeh ?? 3, q) };
}

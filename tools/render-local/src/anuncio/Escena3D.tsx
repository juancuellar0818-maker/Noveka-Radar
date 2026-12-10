// Plano 3D del Anuncio Pro: estudio con luz principal, relleno y contraluz (rim), entorno de
// softboxes para reflejos, oclusión ambiental, sombras de contacto, profundidad de campo,
// aberración cromática sutil, grano y viñeta. El brillo sale de la luz y del bloom.
import React, { useLayoutEffect, useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { Bloom, ChromaticAberration, DepthOfField, EffectComposer, N8AO, Noise, Vignette } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import * as THREE from "three";
import { clamp, mezclar, paramsModelo, rng, W, H } from "./diseno.js";
import { Celular, CajaCelular, Comanda, Etiqueta, Hamburguesa, TazonTinte, Tijeras, texturaPantalla } from "./modelos3d";
import { dibujarVitrina, cuando } from "./visuales2d";
import { Ctx, ease, hexA, rect, tramo } from "./ui";

const FOV = 30;
/** Tamaño aproximado (ancho, alto) de cada sujeto para encuadrarlo en su rectángulo. */
function tamSujeto(p: any): [number, number] {
  const m = p.modelo ?? {};
  switch (p.sujeto) {
    case "celular": return p.visual === "celular-vibra" ? [m.alto * 0.72, m.alto * 0.7] : [m.ancho * 1.15, m.alto * 1.08];
    case "caja-celular": return [m.ancho * 1.5, m.alto * 1.25];
    case "hamburguesa": return [m.radio * 2.3, 1.7];
    case "comanda": return [m.ancho * 1.5, m.largo + 0.7];
    case "etiqueta": return [m.ancho * 1.4, m.alto + 1.2];
    case "tazon-tinte": return [m.radio * 2.25, m.alto * 1.9 + 0.25];
    case "tijeras": return [m.largo * 0.95, m.largo * 0.95 + 0.25];
    default: return [1.5, 1.5];
  }
}

/** Pose de cámara del plano: una sola curva de inicio a fin, diseñada para su duración. */
function poseCamara(p: any, u: number) {
  const a = p.anim; const k = ease(a.easing, u);
  let az = mezclar(a.ang0, a.ang1, k) * 0.5, el = mezclar(a.elev0, a.elev1, k), dist = 1, lat = 0, yaw = 0;
  const elBase = p.sujeto === "caja-celular" ? 34 : p.visual === "celular-vibra" ? 52 : 0; // la caja y el celular acostado se miran desde arriba
  switch (a.tipo) {
    case "giro-revela": az = 0; yaw = mezclar(a.ang0, a.ang1, ease("back-suave", u)) * 1.4; break; // gira el objeto, no la cámara
    case "dolly-arco": dist = mezclar(1.18, 0.96, k); break;
    case "grua-baja": el = mezclar(Math.max(18, a.elev1 + 8), -4, k); break;
    case "push-macro": dist = mezclar(1.25, 0.82, k); az *= 0.4; break;
    case "orbita-corta": az = mezclar(a.ang0, a.ang1, k) * 0.8; break;
    case "elevacion": el = mezclar(-6, Math.max(14, a.elev1), k); break;
    case "inclinacion-luz": az *= 0.3; el = mezclar(a.elev0, a.elev0 + 4, k); break;
    case "travelling-lateral": lat = mezclar(-0.35, 0.35, k); az *= 0.3; break;
  }
  if (a.secundarias?.includes("deriva")) { az += u * 3; el += u * 1.5; }
  return { az, el: el + elBase, dist, lat, yaw };
}

const Camara: React.FC<{ p: any; u: number; caja: ReturnType<typeof rect>; foco: THREE.Vector3 }> = ({ p, u, caja, foco }) => {
  const { camera } = useThree();
  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = FOV; cam.near = 0.05; cam.far = 80;
    const [sw, sh] = tamSujeto(p);
    const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const dH = (sh * 0.5) / tan * (H / caja.h);
    const dW = (sw * 0.5) / (tan * (W / H)) * (W / caja.w);
    const pose = poseCamara(p, u);
    const d = Math.max(dH, dW) * pose.dist;
    const az = THREE.MathUtils.degToRad(pose.az), el = THREE.MathUtils.degToRad(pose.el);
    cam.position.set(Math.sin(az) * Math.cos(el) * d + pose.lat, Math.sin(el) * d + foco.y, Math.cos(az) * Math.cos(el) * d);
    cam.lookAt(foco.x + pose.lat, foco.y, foco.z);
    // Desplaza el lente para que el sujeto quede en el centro de su rectángulo del layout.
    cam.setViewOffset(W, H, W / 2 - caja.cx, H / 2 - caja.cy, W, H);
    cam.updateProjectionMatrix();
  });
  return null;
};

/** Fondo con intención (nunca negro con estrellas). */
const Fondo3D: React.FC<{ tipo: string; ctx: Ctx; suelo: number; vitrina?: number }> = ({ tipo, ctx, suelo, vitrina }) => {
  const { paleta, p } = ctx;
  const nicho = ctx.p.nicho;
  const grad = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 64; c.height = 512; const g = c.getContext("2d")!;
    const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, paleta.fondo[0]); gr.addColorStop(0.55, paleta.fondo[1]); gr.addColorStop(1, paleta.superficie);
    g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
  }, [paleta]);
  const bokeh = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 1024; const g = c.getContext("2d")!; const r = rng(p.semilla + 5);
    g.fillStyle = paleta.fondo[1]; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 26; i++) { const x = r() * 1024, y = 200 + r() * 600, rad = 30 + r() * 90; const col = r() > 0.5 ? paleta.acento : r() > 0.5 ? "#FFD8A8" : "#C7D7FF"; const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, hexA(col, 0.55)); gr.addColorStop(1, hexA(col, 0)); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill(); }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
  }, [paleta, p.semilla]);
  const madera = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 1024; const g = c.getContext("2d")!; const r = rng(p.semilla + 6);
    g.fillStyle = nicho === "comida-rapida" ? "#3A2418" : "#1B1D22"; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 160; i++) { g.strokeStyle = `rgba(${nicho === "comida-rapida" ? "255,210,160" : "255,255,255"},${0.02 + r() * 0.05})`; g.lineWidth = 1 + r() * 3; g.beginPath(); const y = r() * 1024; g.moveTo(0, y); g.bezierCurveTo(300, y + (r() - 0.5) * 40, 700, y + (r() - 0.5) * 40, 1024, y + (r() - 0.5) * 20); g.stroke(); }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(3, 3); return tx;
  }, [nicho, p.semilla]);
  const vitrinaTex = useMemo(() => { const c = document.createElement("canvas"); c.width = 1024; c.height = 1024; const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx; }, []);
  if (vitrina !== undefined) { const g = (vitrinaTex.image as HTMLCanvasElement).getContext("2d")!; dibujarVitrina(g, 1024, 1024, paleta.acento, vitrina); vitrinaTex.needsUpdate = true; }

  const pared = tipo === "ambiente-local" ? bokeh : grad;
  return (
    <group>
      <mesh position={[0, 4, -9]}><planeGeometry args={[40, 26]} /><meshBasicMaterial map={pared} toneMapped={false} /></mesh>
      {vitrina !== undefined && <mesh position={[0, suelo + 2.0, -2.4]}><planeGeometry args={[6, 4]} /><meshBasicMaterial map={vitrinaTex} transparent opacity={0.85} toneMapped={false} /></mesh>}
      {tipo !== "degradado" && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, suelo, 0]} receiveShadow>
          <planeGeometry args={[40, 40]} />
          <meshPhysicalMaterial color={tipo === "estudio-infinito" ? paleta.superficie : "#FFFFFF"} map={tipo === "estudio-infinito" ? null : madera} roughness={tipo === "superficie" ? 0.55 : 0.85} clearcoat={tipo === "superficie" ? 0.3 : 0} />
        </mesh>
      )}
      <fog attach="fog" args={[paleta.fondo[1], 9, 22]} />
    </group>
  );
};

export const Escena3D: React.FC<{ ctx: Ctx; caja: ReturnType<typeof rect> }> = ({ ctx, caja }) => {
  const { p, t, u, paleta } = ctx;
  const m = p.modelo;
  const luz = p.luz ?? { lado: 1, altura: 0.7, rimFuerza: 3, temperatura: "neutra" };
  const pose = poseCamara(p, u);
  const temp = { fria: "#DCE8FF", neutra: "#FFFFFF", calida: "#FFE6C7" }[luz.temperatura as "fria"] ?? "#FFFFFF";
  const recorre = p.anim.secundarias?.includes("luz-recorre") || p.anim.tipo === "inclinacion-luz";
  const azLuz = recorre ? mezclar(-0.9, 0.9, ease("cubic-inout", u)) * luz.lado : 0.6 * luz.lado;
  const suelo = p.sujeto === "hamburguesa" ? -0.56 : p.sujeto === "comanda" ? -(m.largo * 0.6) - 0.2 : p.sujeto === "etiqueta" ? -m.alto / 2 - 0.6 : p.sujeto === "tazon-tinte" ? -m.alto * 0.6 : p.sujeto === "tijeras" ? -0.78 : -0.95;
  const pantalla = useMemo(() => (p.sujeto === "celular" ? texturaPantalla(m, paleta.acento, p.visual === "chat-vidrio" ? "chat" : p.visual === "celular-vibra" ? "aviso" : "fondo", p.textos ?? {}) : null), [p.sujeto, p.visual, m, paleta.acento, p.textos]);
  const movil = useMemo(() => paramsModelo("celular", rng(p.semilla + 77)), [p.semilla]);
  const aviso = useMemo(() => (p.visual === "hamburguesa-arma" ? texturaPantalla(movil, paleta.acento, "chat") : null), [p.visual, movil, paleta.acento]);

  let sujeto: React.ReactNode = null;
  let foco = new THREE.Vector3(0, 0, 0);
  if (p.sujeto === "celular" && p.visual === "celular-vibra") {
    // El celular está boca arriba en el mesón y vibra una vez cuando entra el mensaje (amortiguado).
    const tV = cuando(ctx, "vibra", 0.2);
    const dt = Math.max(0, t - tV);
    const vib = t >= tV ? Math.exp(-4.5 * dt) * Math.sin(dt * 70) : 0;
    sujeto = <group position={[vib * 0.025, suelo + m.grosor / 2 + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0.35 * luz.lado + vib * 0.05 + THREE.MathUtils.degToRad(pose.yaw) * 0.4]}><Celular m={m} colorK={0} pantalla={pantalla} semilla={p.semilla} /></group>;
    foco = new THREE.Vector3(0, suelo, 0);
  } else if (p.sujeto === "celular") {
    const tAzul = p.visual === "producto-color" ? cuando(ctx, "azul", 0.6) : -1;
    const colorK = p.visual === "producto-color" ? tramo(t, tAzul - 0.2, 0.7, "cubic-inout") : 1;
    const base = p.visual === "chat-vidrio" ? -0.35 : p.visual === "producto-cierre" ? Math.PI + 0.55 * luz.lado : Math.PI - 0.25;
    sujeto = <group rotation={[0.06, base + THREE.MathUtils.degToRad(pose.yaw), (luz.lado * 0.05)]}><Celular m={m} colorK={colorK} pantalla={pantalla} semilla={p.semilla} /></group>;
  } else if (p.sujeto === "caja-celular") {
    const abre = ease("bezier-noveka", clamp((t - 0.25) / Math.max(0.8, ctx.dur * 0.6)));
    // La caja descansa sobre el mostrador con la tapa arriba; la tapa sube y se inclina hacia atrás.
    sujeto = <group position={[0, -0.95 + m.fondo * 0.5, 0]} rotation={[-Math.PI / 2, 0, THREE.MathUtils.degToRad(pose.yaw) * 0.5 + 0.25 * luz.lado]}><CajaCelular m={m} abre={abre} semilla={p.semilla} acento={paleta.acento} /></group>;
    foco = new THREE.Vector3(0, -0.6, 0);
  } else if (p.sujeto === "hamburguesa") {
    const arma = p.visual === "hamburguesa-arma" ? clamp(t / (ctx.dur * 0.97)) : 1;
    const base = p.visual === "producto-cierre" ? 0.7 : 0;
    sujeto = <group rotation={[0, base + THREE.MathUtils.degToRad(pose.yaw), 0]}><Hamburguesa m={m} arma={arma} semilla={p.semilla} /></group>;
    foco = new THREE.Vector3(0, 0.1, 0);
  } else if (p.sujeto === "comanda") {
    const sale = ease("cubic-inout", clamp((t - 0.1) / (ctx.dur * 0.75)));
    sujeto = <group rotation={[0, THREE.MathUtils.degToRad(pose.yaw) * 0.6 - 0.15 * luz.lado, 0]}><Comanda m={m} sale={sale} semilla={p.semilla} texto={["SÁB 7:00 P. M.", "Mesa 4 · Pedido #24"]} /></group>;
    foco = new THREE.Vector3(0, 0, 0.2);
  } else if (p.sujeto === "etiqueta") {
    // Se balancea una sola vez y se asienta (amortiguado, no en bucle).
    const amort = Math.exp(-3.2 * t) * Math.cos(t * 4.2);
    sujeto = <group position={[0, -0.4, 0]} rotation={[0, m.giro0 * amort + THREE.MathUtils.degToRad(pose.yaw) * 0.4, 0.12 * amort]}><Etiqueta m={m} semilla={p.semilla} precio={p.textos?.precio ?? "$1.299.000"} texto={p.textos?.producto} acento={paleta.acento} /></group>;
    foco = new THREE.Vector3(0, -0.3, 0);
  }

  if (p.sujeto === "tazon-tinte") {
    // La brocha remueve la mezcla una sola vez a lo largo del plano.
    const mezcla = ease("cubic-inout", clamp(t / (ctx.dur * 0.9)));
    sujeto = <group position={[0, -m.alto * 0.6, 0]} rotation={[0, THREE.MathUtils.degToRad(pose.yaw) * 0.5 + 0.4 * luz.lado, 0]}><TazonTinte m={m} mezcla={mezcla} semilla={p.semilla} /></group>;
    foco = new THREE.Vector3(0, -m.alto * 0.1, 0);
  } else if (p.sujeto === "tijeras") {
    // Se abren una vez y quedan entreabiertas: el gesto de cortar, sin repetirse.
    const abre = ease("back-suave", clamp((t - 0.2) / 0.9)) * (1 - 0.45 * ease("cubic-inout", clamp((t - 1.3) / 0.8)));
    sujeto = <group rotation={[0.35, -0.5 * luz.lado + THREE.MathUtils.degToRad(pose.yaw) * 0.4, 0.95]}><Tijeras m={m} abre={abre} semilla={p.semilla} /></group>;
    foco = new THREE.Vector3(0, 0, 0);
  }

  const vitrina = p.visual === "caja-abre" ? clamp(t / (ctx.dur * 0.7)) : undefined;
  return (
    <ThreeCanvas width={W} height={H} shadows gl={{ antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping, outputColorSpace: THREE.SRGBColorSpace }} camera={{ fov: FOV, position: [0, 0, 6] }}>
      <color attach="background" args={[paleta.fondo[0]]} />
      <Camara p={p} u={u} caja={caja} foco={foco} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={1.3} color={temp} position={[0, 5, 1]} rotation-x={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={1.4} color={temp} position={[-5 * luz.lado, 1, 2]} rotation-y={Math.PI / 2 * luz.lado} scale={[4, 6, 1]} />
        <Lightformer form="rect" intensity={1.8} color={paleta.acento} position={[5 * luz.lado, 1, -3]} rotation-y={-Math.PI / 2 * luz.lado} scale={[2, 6, 1]} />
        <Lightformer form="ring" intensity={0.8} color="#FFFFFF" position={[0, 0, 6]} scale={3} />
      </Environment>
      <directionalLight position={[Math.sin(azLuz) * 4, 3 + luz.altura * 3, Math.cos(azLuz) * 4]} intensity={2.0} color={temp} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-radius={6} />
      <hemisphereLight args={[temp, paleta.fondo[0], 0.35]} />
      {/* Contraluz que dibuja el borde */}
      <spotLight position={[-2.8 * luz.lado, 2.2, -3.2]} angle={0.55} penumbra={0.8} intensity={luz.rimFuerza * 12} color={new THREE.Color(paleta.acento).lerp(new THREE.Color("#FFFFFF"), 0.45)} distance={14} decay={1.6} />
      <Fondo3D tipo={p.fondo3d ?? "estudio-infinito"} ctx={ctx} suelo={suelo} vitrina={vitrina} />
      {sujeto}
      {aviso && (
        <group position={[2.1, suelo + 0.04, -2.2]} rotation={[-Math.PI / 2, 0, 0.5]}>
          <Celular m={movil} colorK={0} pantalla={aviso} semilla={p.semilla + 77} />
        </group>
      )}
      <ContactShadows position={[0, suelo + 0.002, 0]} opacity={0.65} scale={8} blur={2.6} far={2.5} resolution={512} color="#000000" frames={Infinity} />
      <EffectComposer multisampling={0}>
        <N8AO aoRadius={0.6} intensity={2.2} distanceFalloff={0.6} quality="medium" />
        <DepthOfField target={[foco.x, foco.y, foco.z]} focalLength={0.04} bokehScale={2.6} />
        <Bloom luminanceThreshold={0.85} luminanceSmoothing={0.2} intensity={0.45} mipmapBlur radius={0.55} />
        <ChromaticAberration offset={new THREE.Vector2(0.0005, 0.0004) as any} radialModulation={false} modulationOffset={0} />
        <Noise opacity={0.035} blendFunction={BlendFunction.OVERLAY} />
        <Vignette offset={0.28} darkness={0.62} />
      </EffectComposer>
    </ThreeCanvas>
  );
};

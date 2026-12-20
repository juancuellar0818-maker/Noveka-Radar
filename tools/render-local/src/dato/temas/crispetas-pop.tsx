// Tema: ¿por qué explota una crispeta? (Por qué pasa · cualquier cosa). Modelado desde cero para este video.
// Estructuras según la ficha visual (storyboards/datos/crispetas-pop.json → ficha): grano de maíz, gotica de agua,
// almidón, vapor, cáscara y crispeta. El grano se ve gigante; agua, vapor y almidón son esquemáticos.
import React from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Etiqueta } from "../recetas";
import { cl, Cam, entreCamaras, Escena, lerp, Particulas, proyectar, resorte, salida, suave, texCanvas, texPunto, texRuido, V3 } from "../kit3d";
import { mulberry32 } from "../../comun3d";

type C = { t: number; u: number; dur: number; p: any; plan: any };
const unica = <T,>(f: () => T) => { let v: T | null = null; return () => v ?? (v = f()); };
const AMBAR = "#E0A43A", CREMA = "#FFF4DC", AGUA = "#7CC4FF", CALOR = "#FF7A2E", MARFIL = "#FFF6E6";
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>{children}</svg>;

// ── Grano: gota achatada con la punta (donde iba pegado a la mazorca) hacia abajo ──
const PERFIL: [number, number][] = [[0.0, -0.62], [0.12, -0.6], [0.22, -0.5], [0.36, -0.25], [0.46, 0.05], [0.5, 0.3], [0.47, 0.5], [0.36, 0.66], [0.18, 0.75], [0.0, 0.77]];
const perfilSuave = (esc = 1) => { const pts = new THREE.SplineCurve(PERFIL.map(([r, y]) => new THREE.Vector2(r * esc, y * esc))).getPoints(64); pts[0].x = 0; pts[pts.length - 1].x = 0; return pts; };
const geoGrano = (esc = 1) => { const g = new THREE.LatheGeometry(perfilSuave(esc), 96); g.scale(1, 1, 0.68); g.computeVertexNormals(); return g; };
const GEO_GRANO = unica(() => {
  const g = geoGrano(1), p = g.attributes.position, c = new Float32Array(p.count * 3), a = new THREE.Color(AMBAR), punta = new THREE.Color("#F6E7B8"), col = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); col.copy(a).lerp(punta, cl((-y - 0.35) / 0.25)).multiplyScalar(0.92 + 0.12 * cl((y + 0.2) / 0.9)); c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b; }
  g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g;
});
const GEO_ALMIDON = unica(() => geoGrano(0.86));
// Mitades de la cáscara para el momento en que revienta (corte vertical en z = 0).
const GEO_MITAD = unica(() => [0, Math.PI].map((t0) => { const g = new THREE.LatheGeometry(perfilSuave(1), 48, t0, Math.PI); g.scale(1, 1, 0.68); g.computeVertexNormals(); return g; }));
const tVetas = unica(() => texCanvas(256, 512, (g, w, h) => { const r = mulberry32(7); g.fillStyle = "#888"; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(${r() > 0.5 ? "255,255,255" : "30,30,30"},${0.15 + r() * 0.2})`; g.lineWidth = 1 + r() * 3; const x = r() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (r() - 0.5) * 30, h / 3, x + (r() - 0.5) * 30, h * 0.66, x + (r() - 0.5) * 20, h); g.stroke(); } }, { srgb: false }));

// ── Crispeta: racimo de burbujas de almidón con relieve; `k` es cuánto se ha inflado ──
const GEO_COPO = unica(() => {
  const r = mulberry32(31), partes: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 16; i++) {
    const g = new THREE.SphereGeometry(0.28 + r() * 0.2, 36, 24), p = g.attributes.position, a1 = r() * 6, a2 = r() * 6;
    for (let j = 0; j < p.count; j++) { const v = new THREE.Vector3().fromBufferAttribute(p, j); const n = 1 + 0.07 * Math.sin(v.x * 9 + a1) * Math.sin(v.y * 8 + a2) + 0.03 * Math.sin(v.z * 17 + a1); v.multiplyScalar(n); p.setXYZ(j, v.x, v.y, v.z); }
    g.computeVertexNormals();
    const th = r() * Math.PI * 2, ph = Math.acos(lerp(-0.4, 1, r())), d = 0.35 + r() * 0.35;
    g.translate(Math.cos(th) * Math.sin(ph) * d, Math.cos(ph) * d * 0.9 + 0.25, Math.sin(th) * Math.sin(ph) * d); partes.push(g);
  }
  return mergeGeometries(partes);
});
const tRug = unica(() => texRuido(41, 256, 0.6));
const Crispeta: React.FC<{ k: number; caliente?: number }> = ({ k, caliente = 0 }) => {
  const s = 0.15 + 0.85 * salida(k);
  const col = new THREE.Color(CREMA).lerp(new THREE.Color("#FFE0A0"), caliente);
  return <group>
    <mesh geometry={GEO_COPO()} scale={[s, s, s]} castShadow receiveShadow><meshPhysicalMaterial color={col} roughness={0.75} roughnessMap={tRug()} bumpMap={tRug()} bumpScale={0.6} sheen={0.6} sheenColor={new THREE.Color("#FFFFFF")} emissive={new THREE.Color(CALOR)} emissiveIntensity={0.25 * caliente} /></mesh>
    {/* Restos de cáscara pegados a la base. */}
    {[0, 1].map((i) => <mesh key={i} geometry={GEO_MITAD()[i]} position={[0, -0.08, 0]} rotation={[i ? -0.9 : 0.9, 0, 0]} scale={[0.62, 0.42, 0.62]}><meshPhysicalMaterial color={AMBAR} roughness={0.25} clearcoat={1} side={THREE.DoubleSide} /></mesh>)}
  </group>;
};

// ── Olla caliente: hierro oscuro con el centro al rojo, brillo de aceite ──
const tOlla = unica(() => texCanvas(512, 512, (g, w) => {
  const r = mulberry32(3); g.fillStyle = "#1A1512"; g.fillRect(0, 0, w, w);
  const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, "rgba(255,110,40,0.85)"); gr.addColorStop(0.45, "rgba(170,50,15,0.45)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(255,${150 + r() * 80},90,${r() * 0.12})`; g.fillRect(r() * w, r() * w, 1 + r() * 2, 1 + r() * 2); }
}));
const LUZ = { llave: [2.5, 4, 3] as V3, colorLlave: "#FFE6C4", intLlave: 2.4, rim: [-3, 1.5, -2.5] as V3, colorRim: CALOR, intRim: 12, ambiente: "#3A2418", intAmb: 0.5, relleno: "#24141A" };
const Cocina: React.FC<{ cam: Cam; t: number; calor?: number; children: React.ReactNode; bloom?: number }> = ({ cam, t, calor = 1, children, bloom = 0.6 }) => (
  <Escena cam={cam} luz={LUZ} fondo={["#2A140C", "#07050A"]} bloom={bloom} grano={0.12} vineta={0.66}>
    <mesh position={[0, -0.62, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><circleGeometry args={[4.5, 96]} /><meshPhysicalMaterial color="#2A221C" map={tOlla()} emissiveMap={tOlla()} emissive={new THREE.Color("#FF6A2A")} emissiveIntensity={0.22 * calor} roughness={0.6} clearcoat={0.2} clearcoatRoughness={0.6} /></mesh>
    <Particulas n={90} semilla={5} caja={[[-2.5, -0.6, -2], [2.5, 2.5, 2]]} t={t} color="#FFC48A" tam={0.02} deriva={[0, 0.12, 0]} opacidad={0.45} />
    {children}
  </Escena>
);

/** El grano entero: cáscara ámbar; con `xray` se vuelve translúcida y deja ver almidón y gota de agua. */
const Grano: React.FC<{ t: number; tiembla?: number; xray?: number; gota?: number; vapor?: number; presion?: number }> = ({ t, tiembla = 0, xray = 0, gota = 1, vapor = 0, presion = 0 }) => {
  const jx = tiembla * 0.025 * Math.sin(t * 47), jz = tiembla * 0.02 * Math.sin(t * 39 + 1);
  const inf = 1 + 0.07 * presion + 0.02 * presion * Math.sin(t * 30);
  const trans = xray > 0.01;
  return <group position={[jx, 0, jz]} rotation={[0, 0, tiembla * 0.04 * Math.sin(t * 31)]} scale={[inf, inf, inf]}>
    <mesh geometry={GEO_GRANO()} castShadow renderOrder={3}><meshPhysicalMaterial vertexColors roughness={0.22} clearcoat={1} clearcoatRoughness={0.1} bumpMap={tVetas()} bumpScale={0.4} transparent={trans} opacity={1 - 0.72 * xray} depthWrite={!trans} emissive={new THREE.Color(CALOR)} emissiveIntensity={0.18 * presion} /></mesh>
    {trans && <mesh geometry={GEO_ALMIDON()} renderOrder={1}><meshPhysicalMaterial color="#F3E6C4" roughness={0.8} bumpMap={tRug()} bumpScale={0.5} transparent opacity={0.55 * xray} depthWrite={false} emissive={new THREE.Color("#FFD9A0")} emissiveIntensity={0.15 + 0.4 * presion} /></mesh>}
    {trans && gota > 0.01 && <mesh position={[0, 0.12, 0]} scale={0.17 * gota} renderOrder={2}><sphereGeometry args={[1, 40, 28]} /><meshPhysicalMaterial color={AGUA} roughness={0.05} clearcoat={1} emissive={new THREE.Color("#3E9BEA")} emissiveIntensity={0.9} transparent opacity={xray} /></mesh>}
    {trans && vapor > 0 && Array.from({ length: 28 }, (_, i) => { const r = mulberry32(60 + i); const a = t * (1.2 + r()) + r() * 6.28, rr = 0.06 + vapor * (0.08 + r() * 0.12), y = 0.12 + (r() - 0.5) * 0.4 * vapor;
      return <sprite key={i} position={[Math.cos(a) * rr, y, Math.sin(a) * rr * 0.6]} scale={[0.08 + 0.05 * vapor, 0.08 + 0.05 * vapor, 1]} renderOrder={4}><spriteMaterial map={texPunto()} color="#FFFFFF" transparent opacity={0.5 * vapor * xray} depthWrite={false} /></sprite>; })}
  </group>;
};
// Chorro de vapor que sale de golpe (el "pop").
const Chorro: React.FC<{ k: number; de: V3; dir: V3; n?: number; esc?: number }> = ({ k, de, dir, n = 30, esc = 1 }) => <>{k > 0 && k < 1 && Array.from({ length: n }, (_, i) => { const r = mulberry32(500 + i); const kk = cl(k * 1.4 - r() * 0.4); if (kk <= 0 || kk >= 1) return null; const d = esc * salida(kk) * (0.6 + r() * 0.9);
  return <sprite key={i} position={[de[0] + dir[0] * d + (r() - 0.5) * 0.3 * kk, de[1] + dir[1] * d + (r() - 0.5) * 0.2 * kk, de[2] + dir[2] * d + (r() - 0.5) * 0.3 * kk]} scale={[esc * (0.12 + 0.35 * kk), esc * (0.12 + 0.35 * kk), 1]}><spriteMaterial map={texPunto()} color="#FFFFFF" transparent opacity={0.6 * (1 - kk)} depthWrite={false} /></sprite>; })}</>;

const CAM0: Cam = { pos: [1.91, 1.0, 5.77], look: [0.25, -0.05, 0], fov: 38, foco: [0, 0, 0], bokeh: 2.2 };

// 1. Gancho: el grano tiembla en la olla caliente al lado de una crispeta ya reventada.
const Olla: React.FC<{ c: C }> = ({ c }) => {
  const cam = entreCamaras(CAM0, { pos: [1.56, 0.82, 5.08], look: [0.25, -0.05, 0], fov: 38, foco: [0, 0, 0], bokeh: 2.4 }, c.u);
  return <Cocina cam={cam} t={c.t}>
    <Grano t={c.t} tiembla={0.6 + 0.4 * c.u} />
    <group position={[0.78, -0.3, -0.55]} rotation={[0.2, 0.6, 0.1]} scale={0.5}><Crispeta k={1} /></group>
  </Cocina>;
};
// 2. Contexto: el grano se vuelve translúcido; adentro, la gotica de agua rodeada de almidón.
const Corte: React.FC<{ c: C }> = ({ c }) => {
  const xr = suave(cl((c.t - 0.2) / 1.0));
  const cam = entreCamaras({ pos: [1.57, 0.66, 4.55], look: [0, 0.05, 0], fov: 36, foco: [0, 0.1, 0], bokeh: 2.6 }, { pos: [0.88, 0.38, 3.5], look: [0, 0.08, 0], fov: 36, foco: [0, 0.12, 0], bokeh: 3 }, c.u);
  const pG = proyectar(cam, [0.12, 0.2, 0.08]), pA = proyectar(cam, [-0.3, -0.2, 0.2]);
  return <>
    <Cocina cam={cam} t={c.t} calor={0.8}><Grano t={c.t} tiembla={0.4} xray={xr} gota={0.3 + 0.7 * resorte(cl((c.t - 0.6) / 0.8))} /></Cocina>
    <Svg>
      <Etiqueta x={pG.x} y={pG.y} lx={Math.min(740, pG.x + 160)} ly={Math.max(660, pG.y - 260)} texto="gotica de agua" k={cl((c.t - 1.0) / 0.5)} color="#BFE3FF" ancla="centro" />
      <Etiqueta x={pA.x} y={pA.y} lx={Math.max(240, pA.x - 140)} ly={Math.min(1110, pA.y + 260)} texto="almidón" k={cl((c.t - 1.8) / 0.5)} color={MARFIL} ancla="centro" />
    </Svg>
  </>;
};
// 3. Escalada: la gota hierve y se vuelve vapor; la cáscara se estira con la presión.
const Vapor: React.FC<{ c: C }> = ({ c }) => {
  const k = cl(c.t / (c.dur * 0.9));
  const cam = entreCamaras({ pos: [0.88, 0.38, 3.5], look: [0, 0.08, 0], fov: 36, foco: [0, 0.12, 0], bokeh: 3 }, { pos: [-0.7, 0.55, 3.32], look: [0, 0.08, 0], fov: 36, foco: [0, 0.1, 0], bokeh: 3.2 }, c.u);
  const pV = proyectar(cam, [0.1, 0.3, 0.1]), pC = proyectar(cam, [-0.45, 0.25, 0.12]);
  return <>
    <Cocina cam={cam} t={c.t} calor={1}><Grano t={c.t} tiembla={0.5 + k} xray={1} gota={1 - salida(k)} vapor={suave(k)} presion={suave(k)} /></Cocina>
    <Svg>
      <Etiqueta x={pV.x} y={pV.y} lx={Math.min(740, pV.x + 150)} ly={Math.max(660, pV.y - 260)} texto="vapor" k={cl((c.t - 0.9) / 0.5)} color={MARFIL} ancla="centro" />
      <Etiqueta x={pC.x} y={pC.y} lx={Math.max(240, pC.x - 120)} ly={Math.min(1110, pC.y + 280)} texto="cáscara" k={cl((c.t - 2.2) / 0.5)} color="#FFD27A" ancla="centro" />
    </Svg>
  </>;
};
// 4. Revelación: a unos 180 grados la cáscara se rompe de golpe, en cámara lenta.
const Rompe: React.FC<{ c: C }> = ({ c }) => {
  const t0 = 0.55, k = cl((c.t - t0) / 1.6), abre = salida(k);
  const cam = entreCamaras({ pos: [-0.94, 0.71, 4.48], look: [0, 0.08, 0], fov: 36, foco: [0, 0.1, 0], bokeh: 3 }, { pos: [-1.42, 1.15, 6.14], look: [0, 0.2, 0], fov: 38, foco: [0, 0.2, 0], bokeh: 2.4 }, suave(c.u));
  const pC = proyectar(cam, [0.1, -0.25, 0.3 + 0.25 * abre]);
  return <>
    <Cocina cam={cam} t={c.t} bloom={0.6 + 0.35 * cl(1 - Math.abs(c.t - t0) / 0.6)}>
      {k <= 0 ? <Grano t={c.t} tiembla={1.4} xray={1 - cl(c.t / 0.4) * 0.6} vapor={1} presion={1} gota={0} />
        : <>
          {[0, 1].map((i) => <mesh key={i} geometry={GEO_MITAD()[i]} rotation={[(i ? -1 : 1) * abre * 0.9, 0, (i ? 0.2 : -0.2) * abre]} position={[0, -0.4 * abre * 0.2, 0]}><meshPhysicalMaterial color={AMBAR} roughness={0.22} clearcoat={1} side={THREE.DoubleSide} /></mesh>)}
          <group position={[0, 0.05, 0]}><Crispeta k={k * 0.35} caliente={1 - k} /></group>
          <Chorro k={cl(k * 1.3)} de={[0, 0.3, 0]} dir={[0.1, 1, 0.3]} />
        </>}
    </Cocina>
    <Svg><Etiqueta x={pC.x} y={pC.y} lx={Math.max(240, pC.x - 160)} ly={Math.min(1110, pC.y + 300)} texto="cáscara" k={cl((c.t - 1.2) / 0.5)} color="#FFD27A" ancla="centro" /></Svg>
  </>;
};
// 5. El almidón se infla como espuma blanca y se endurece al enfriarse: queda la crispeta.
const Espuma: React.FC<{ c: C }> = ({ c }) => {
  const k = 0.55 + 0.45 * salida(cl(c.t / (c.dur * 0.7)));
  const cam = entreCamaras({ pos: [-1.42, 1.15, 6.14], look: [0, 0.2, 0], fov: 38, foco: [0, 0.2, 0], bokeh: 2.4 }, { pos: [1.42, 1.72, 6.86], look: [0, 0.3, 0], fov: 38, foco: [0, 0.3, 0], bokeh: 2.2 }, suave(c.u));
  const pA = proyectar(cam, [0.35, 0.65, 0.3]), pK = proyectar(cam, [-0.4, 0.1, 0.3]);
  return <>
    <Cocina cam={cam} t={c.t} calor={0.7}><group rotation={[0, c.t * 0.25, 0]}><Crispeta k={k} caliente={cl(1 - c.t / (c.dur * 0.8))} /></group></Cocina>
    <Svg>
      <Etiqueta x={pA.x} y={pA.y} lx={Math.min(740, pA.x + 130)} ly={Math.max(660, pA.y - 240)} texto="almidón" k={cl((c.t - 0.4) / 0.5)} color={MARFIL} ancla="centro" />
      <Etiqueta x={pK.x} y={pK.y} lx={Math.max(240, pK.x - 130)} ly={Math.min(1110, pK.y + 260)} texto="crispeta" k={cl((c.t - 1.6) / 0.5)} color="#FFD27A" ancla="centro" />
    </Svg>
  </>;
};
// 6. Remate: la crispeta salta soltando vapor (el pop) y vuelve el plano del gancho con el grano al lado.
const Remate: React.FC<{ c: C }> = ({ c }) => {
  // "El pop" en cámara lenta: el grano revienta y el vapor sale a chorro; luego la cámara se acerca a la crispeta.
  const t0 = 1.45, k = cl((c.t - t0) / 3.2), abre = salida(cl((c.t - t0) / 1.2));
  const cerca = suave(cl((c.t - 5.0) / 3.0));
  const cam = entreCamaras({ pos: [0.6, 0.55, 4.3], look: [0, 0.15, 0], fov: 36, foco: [0, 0.15, 0], bokeh: 2.6 }, { pos: [0.95, 0.95, 3.9], look: [0, 0.4, 0], fov: 36, foco: [0, 0.3, 0], bokeh: 2.8 }, 0.4 * cl(c.t / 5) + 0.6 * cerca);
  const pV = proyectar(cam, [0.2, 1.05, 0.25]);
  return <>
    <Cocina cam={cam} t={c.t} bloom={0.6 + 0.3 * cl(1 - Math.abs(c.t - t0) / 0.6)}>
      {k <= 0 ? <Grano t={c.t} tiembla={1.2} presion={1} />
        : <>
          {[0, 1].map((i) => <mesh key={i} geometry={GEO_MITAD()[i]} rotation={[(i ? -1 : 1) * abre * 1.0, 0, (i ? 0.25 : -0.25) * abre]} position={[0, -0.08 * abre, 0]} scale={1 - 0.3 * abre}><meshPhysicalMaterial color={AMBAR} roughness={0.22} clearcoat={1} side={THREE.DoubleSide} /></mesh>)}
          <group position={[0, 0.05, 0]} rotation={[0, c.t * 0.2, 0]} scale={0.48}><Crispeta k={0.2 + 0.8 * salida(k)} caliente={1 - k} /></group>
          <Chorro k={cl((c.t - t0) / 5.2)} de={[0, 0.3, 0]} dir={[0.15, 1, 0.25]} n={60} esc={1.3} />
        </>}
    </Cocina>
    <Svg><Etiqueta x={pV.x} y={pV.y} lx={Math.min(740, pV.x + 120)} ly={Math.max(660, pV.y - 220)} texto="vapor" k={cl((c.t - 3.4) / 0.4) * (1 - cl((c.t - 6.4) / 0.4))} color={MARFIL} ancla="centro" /></Svg>
  </>;
};

export const ESCENAS: Record<string, React.FC<{ c: C }>> = { olla: Olla, corte: Corte, vapor: Vapor, rompe: Rompe, espuma: Espuma, remate: Remate };

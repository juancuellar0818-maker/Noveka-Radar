// Tema: "Los romanos vomitaban en el vomitorio" ¿Mito o verdad? (Mito o verdad · civilizaciones). Modelado desde cero.
// Estructuras según la ficha visual (storyboards/datos/vomitorio-romano.json → ficha): vomitorio (pasillo abovedado),
// anfiteatro elíptico, gradas y público. El anfiteatro es genérico, no una copia del Coliseo; el público es esquemático.
import React, { useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Etiqueta } from "../recetas";
import { cl, Cam, entreCamaras, Escena, lerp, Particulas, proyectar, salida, suave, texCanvas, texPunto, texRuido, V3 } from "../kit3d";
import { mulberry32 } from "../../comun3d";

type C = { t: number; u: number; dur: number; p: any; plan: any };
const unica = <T,>(f: () => T) => { let v: T | null = null; return () => v ?? (v = f()); };
const PIEDRA = "#D9CBB0", ARENA = "#E7D3A6", SOL = "#FFD9A0", MARFIL = "#FFF4E0";
const TUNICAS = ["#8C5A3C", "#B9824F", "#6E7B5A", "#A34E3A", "#C9B48A", "#5B6C7E", "#7A4B5E", "#D8C7A3", "#94683F"];
const PIELES = ["#C89270", "#A8714F", "#E0B48E", "#8A5A3E"];
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>{children}</svg>;

// ── Texturas: bloques de travertino con juntas, losas gastadas y fachada de arcos ──
const tBloques = unica(() => texCanvas(512, 512, (g, w, h) => {
  const r = mulberry32(5); g.fillStyle = "#8F8574"; g.fillRect(0, 0, w, h);
  const fila = 64;
  for (let y = 0, f = 0; y < h; y += fila, f++) for (let x = (f % 2) * -70; x < w; x += 140) {
    const v = 200 + r() * 40; g.fillStyle = `rgb(${v},${v * 0.93},${v * 0.8})`; g.fillRect(x + 3, y + 3, 134, fila - 6);
    for (let k = 0; k < 14; k++) { g.fillStyle = `rgba(90,75,55,${0.15 + r() * 0.25})`; g.beginPath(); g.ellipse(x + r() * 134, y + r() * fila, 1 + r() * 5, 1 + r() * 2, 0, 0, Math.PI * 2); g.fill(); }
  }
}));
const tLosas = unica(() => texCanvas(512, 512, (g, w, h) => {
  const r = mulberry32(9); g.fillStyle = "#6E655A"; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 128) for (let x = 0; x < w; x += 128) { const v = 150 + r() * 50; g.fillStyle = `rgb(${v},${v * 0.92},${v * 0.8})`; g.fillRect(x + 4 + r() * 4, y + 4 + r() * 4, 116, 116); }
  for (let k = 0; k < 400; k++) { g.fillStyle = `rgba(40,30,20,${r() * 0.18})`; g.fillRect(r() * w, r() * h, 2 + r() * 8, 1 + r() * 3); }
}, { repeat: [2, 6] }));
const tFachada = unica(() => texCanvas(512, 512, (g, w, h) => {
  const r = mulberry32(13); g.fillStyle = "#CDBB98"; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(120,100,70,${r() * 0.18})`; g.fillRect(r() * w, r() * h, 2 + r() * 6, 1 + r() * 2); }
  // Tres pisos de arcos; el de arriba es un muro con ventanas pequeñas.
  const pisos = [[60, 200], [220, 360]];
  for (const [y0, y1] of pisos) {
    g.fillStyle = "#3A2A1E"; g.beginPath(); const cx = w / 2, aw = 150; g.moveTo(cx - aw / 2, y1); g.lineTo(cx - aw / 2, y0 + aw / 2); g.arc(cx, y0 + aw / 2, aw / 2, Math.PI, 0); g.lineTo(cx + aw / 2, y1); g.fill();
    g.fillStyle = "rgba(255,210,150,0.25)"; g.fillRect(cx - aw / 2, y1 - 30, aw, 30);
    g.fillStyle = "#B8A580"; g.fillRect(0, y1, w, 14); g.fillRect(40, y0, 30, y1 - y0); g.fillRect(w - 70, y0, 30, y1 - y0);
  }
  g.fillStyle = "#3A2A1E"; g.fillRect(w / 2 - 40, 410, 80, 60);
  g.fillStyle = "#B8A580"; g.fillRect(0, 380, w, 12); g.fillRect(0, 495, w, 17);
}, { repeat: [44, 1] }));
const tArena = unica(() => texCanvas(512, 512, (g, w, h) => { const r = mulberry32(21); g.fillStyle = ARENA; g.fillRect(0, 0, w, h); for (let k = 0; k < 3000; k++) { g.fillStyle = `rgba(${r() > 0.5 ? "150,120,80" : "255,245,220"},${r() * 0.25})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3); } }, { repeat: [4, 4] }));
const tRug = unica(() => texRuido(31, 256, 0.6));

// ── Anfiteatro: cuenco de gradas (perfil escalonado girado y estirado en elipse) ──
const EX = 1.38;                                   // estiramiento en x: planta elíptica
const R0 = 2.0, Y0 = 0.45, PASO_R = 0.17, PASO_Y = 0.15, N_GRADAS = 12;
const radioGrada = (i: number) => R0 + PASO_R * (i + 0.55);
const alturaGrada = (i: number) => Y0 + PASO_Y * (i + 1);
const enElipse = (r: number, th: number, y: number): V3 => [EX * r * Math.cos(th), y, r * Math.sin(th)];
const GEO_CUENCO = unica(() => {
  const pts: THREE.Vector2[] = [new THREE.Vector2(R0, 0), new THREE.Vector2(R0, Y0)];
  for (let i = 0; i < N_GRADAS; i++) { const r = R0 + PASO_R * i, y = Y0 + PASO_Y * i; pts.push(new THREE.Vector2(r + 0.001, y + PASO_Y), new THREE.Vector2(r + PASO_R, y + PASO_Y)); }
  const rf = R0 + PASO_R * N_GRADAS, yf = Y0 + PASO_Y * N_GRADAS;
  pts.push(new THREE.Vector2(rf + 0.05, yf + 0.25), new THREE.Vector2(rf + 0.3, yf + 0.25), new THREE.Vector2(rf + 0.3, 0));
  const g = new THREE.LatheGeometry(pts, 160); g.scale(EX, 1, 1); g.computeVertexNormals(); return g;
});
const R_FACH = R0 + PASO_R * N_GRADAS + 0.3, H_FACH = Y0 + PASO_Y * N_GRADAS + 0.25;
// Bocas de los vomitorios: a media altura de las gradas, repartidas alrededor.
const BOCAS = [0.35, 1.15, 1.95, 2.75, 3.55, 4.35, 5.15, 5.95];
const GRADA_BOCA = 5;
const bocaPos = (th: number, dy = 0): V3 => enElipse(radioGrada(GRADA_BOCA), th, alturaGrada(GRADA_BOCA) + dy);
const cercaDeBoca = (th: number, i: number) => i >= GRADA_BOCA - 2 && i <= GRADA_BOCA + 1 && BOCAS.some((b) => Math.abs(Math.atan2(Math.sin(th - b), Math.cos(th - b))) < 0.1);

// Persona esquemática: túnica cónica y cabeza; altura 1 (se escala en cada escena).
const GEO_TUNICA = unica(() => { const g = new THREE.CylinderGeometry(0.15, 0.24, 0.74, 10, 1); g.translate(0, 0.37, 0); return g; });
const GEO_CABEZA = unica(() => { const g = new THREE.SphereGeometry(0.12, 12, 8); g.translate(0, 0.86, 0); return g; });
function pintar(g: THREE.BufferGeometry, col: THREE.Color) { const n = g.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b; } g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g; }
// Público sentado en las gradas (una sola malla), con huecos junto a las bocas.
const GEO_SENTADOS = unica(() => {
  const r = mulberry32(55), partes: THREE.BufferGeometry[] = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  const tun = new THREE.CylinderGeometry(0.15, 0.24, 0.5, 6, 1).translate(0, 0.25, 0), cab = new THREE.SphereGeometry(0.12, 6, 4).translate(0, 0.62, 0);
  for (let i = 0; i < N_GRADAS; i++) {
    const rr = radioGrada(i), n = Math.round(150 + i * 9);
    for (let k = 0; k < n; k++) {
      const th = (k + r() * 0.6) / n * Math.PI * 2; if (cercaDeBoca(th, i) || r() < 0.18) continue;
      const [x, y, z] = enElipse(rr + (r() - 0.5) * 0.03, th, alturaGrada(i));
      const esc = 0.13 + r() * 0.03; p.set(x, y, z); q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -th + Math.PI / 2 + Math.PI); s.set(esc, esc, esc); m.compose(p, q, s);
      partes.push(pintar(tun.clone().applyMatrix4(m), new THREE.Color(TUNICAS[Math.floor(r() * TUNICAS.length)]).multiplyScalar(0.85 + r() * 0.25)));
      partes.push(pintar(cab.clone().applyMatrix4(m), new THREE.Color(PIELES[Math.floor(r() * PIELES.length)])));
    }
  }
  return mergeGeometries(partes);
});
const Persona: React.FC<{ p: V3; rumbo: number; esc: number; t: number; i: number; anda?: number }> = ({ p, rumbo, esc, t, i, anda = 1 }) => {
  const r = mulberry32(900 + i), tun = TUNICAS[Math.floor(r() * TUNICAS.length)], piel = PIELES[Math.floor(r() * PIELES.length)], fase = r() * 6.28;
  const bob = anda * Math.abs(Math.sin(t * 7 + fase)) * 0.05;
  return <group position={[p[0], p[1] + bob * esc, p[2]]} rotation={[0, rumbo, anda * 0.06 * Math.sin(t * 7 + fase)]} scale={esc}>
    <mesh geometry={GEO_TUNICA()} castShadow><meshStandardMaterial color={tun} roughness={0.9} /></mesh>
    <mesh geometry={GEO_CABEZA()} castShadow><meshStandardMaterial color={piel} roughness={0.7} /></mesh>
  </group>;
};

// Boca de un vomitorio: hueco oscuro en las gradas con sus muros laterales y su arco.
const Boca: React.FC<{ th: number }> = ({ th }) => {
  const [x, y, z] = bocaPos(th);
  return <group position={[x, y, z]} rotation={[0, Math.atan2(x, z) + Math.PI, 0]}>
    <mesh position={[0, -0.16, 0]}><boxGeometry args={[0.36, 0.34, 0.5]} /><meshStandardMaterial color="#120C08" roughness={1} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * 0.21, -0.06, 0]}><boxGeometry args={[0.06, 0.26, 0.54]} /><meshStandardMaterial color={PIEDRA} map={tBloques()} roughness={0.85} /></mesh>)}
    <mesh position={[0, 0.06, 0.26]}><boxGeometry args={[0.48, 0.05, 0.06]} /><meshStandardMaterial color={PIEDRA} map={tBloques()} roughness={0.85} /></mesh>
  </group>;
};

const LUZ_TARDE = { llave: [6, 7, 3] as V3, colorLlave: SOL, intLlave: 2.6, rim: [-6, 3, -4] as V3, colorRim: "#FFB27A", intRim: 4, ambiente: "#5A4636", intAmb: 0.55, relleno: "#2B2F45" };
const Anfiteatro: React.FC<{ cam: Cam; t: number; children?: React.ReactNode; bloom?: number }> = ({ cam, t, children, bloom = 0.35 }) => (
  <Escena cam={cam} luz={LUZ_TARDE} fondo={["#F1B27C", "#3B2A3E"]} bloom={bloom} grano={0.1} vineta={0.62} niebla={["#C9906A", 9, 26]}>
    <mesh position={[0, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[40, 64]} /><meshStandardMaterial color="#9C7B5A" map={tArena()} roughness={1} /></mesh>
    <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[EX, 1, 1]}><circleGeometry args={[R0, 96]} /><meshStandardMaterial color={ARENA} map={tArena()} roughness={1} /></mesh>
    <mesh geometry={GEO_CUENCO()} receiveShadow castShadow><meshStandardMaterial color={PIEDRA} map={tBloques()} roughnessMap={tRug()} roughness={0.85} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, H_FACH / 2, 0]} scale={[EX, 1, 1]}><cylinderGeometry args={[R_FACH + 0.01, R_FACH + 0.01, H_FACH, 160, 1, true]} /><meshStandardMaterial color="#E9DCC0" map={tFachada()} roughness={0.9} side={THREE.DoubleSide} /></mesh>
    <mesh geometry={GEO_SENTADOS()}><meshStandardMaterial vertexColors roughness={0.9} /></mesh>
    {BOCAS.map((th) => <Boca key={th} th={th} />)}
    <Particulas n={120} semilla={61} caja={[[-6, 0.2, -4], [6, 3.5, 4]]} t={t} color="#FFE3BE" tam={0.03} deriva={[0.03, 0.01, 0.0]} opacidad={0.35} />
    {children}
  </Escena>
);

// Flujo de público por una boca: sale del pasillo y se reparte por las gradas cercanas (o al revés si sale).
function flujo(th: number, t: number, n: number, semilla: number, vel = 1, sale = false) {
  const r = mulberry32(semilla), out: { p: V3; rumbo: number; i: number }[] = [];
  for (let k = 0; k < n; k++) {
    const t0 = k * 0.22 + r() * 0.15, dur = 2.2 + r() * 0.8; let u = (t * vel - t0) / dur; if (u < 0 || u > 1) { if (u > 1 && !sale) u = 1; else continue; }
    if (sale) u = 1 - u;
    const grada = GRADA_BOCA - 2 + Math.floor(r() * 5), dth = (r() > 0.5 ? 1 : -1) * (0.05 + r() * 0.22);
    const atras = enElipse(radioGrada(GRADA_BOCA) + 0.12, th, alturaGrada(GRADA_BOCA) - 0.3), a = bocaPos(th, -0.12), b = bocaPos(th, 0);
    const fin = enElipse(radioGrada(grada), th + dth, alturaGrada(grada));
    let p: V3, dir: V3;
    if (u < 0.35) { const k2 = u / 0.35; p = [lerp(atras[0], a[0], k2), lerp(atras[1], a[1], k2), lerp(atras[2], a[2], k2)]; dir = [a[0] - atras[0], 0, a[2] - atras[2]]; }
    else if (u < 0.5) { const k2 = (u - 0.35) / 0.15; p = [lerp(a[0], b[0], k2), lerp(a[1], b[1], k2), lerp(a[2], b[2], k2)]; dir = [b[0] - a[0], 0, b[2] - a[2]]; }
    else { const k2 = suave((u - 0.5) / 0.5); const mth = th + dth * k2, rr = lerp(radioGrada(GRADA_BOCA) - 0.05, radioGrada(grada), k2); p = enElipse(rr, mth, lerp(b[1], fin[1], k2)); dir = [Math.cos(mth + Math.sign(dth) * Math.PI / 2) * EX, 0, Math.sin(mth + Math.sign(dth) * Math.PI / 2)]; }
    if (sale) dir = [-dir[0], 0, -dir[2]];
    out.push({ p, rumbo: Math.atan2(dir[0], dir[2]), i: semilla * 100 + k });
  }
  return out;
}

// ── Pasillo abovedado (interior del vomitorio) ──
const LARGO = 7, ANCHO = 1.3, MURO = 1.0, BOVEDA = ANCHO / 2;
// Medio cilindro con el eje en z y la mitad hacia arriba (y ≥ 0).
const GEO_BOVEDA = unica(() => { const g = new THREE.CylinderGeometry(BOVEDA, BOVEDA, LARGO, 40, 1, true, 0, Math.PI); g.rotateX(Math.PI / 2); g.rotateZ(Math.PI / 2); return g; });
const Pasillo: React.FC<{ cam: Cam; t: number; children?: React.ReactNode; luzBoca?: number }> = ({ cam, t, children, luzBoca = 1 }) => {
  const tB = useMemo(() => { const x = tBloques().clone(); x.repeat.set(5, 1.2); x.needsUpdate = true; return x; }, []);
  const tV = useMemo(() => { const x = tBloques().clone(); x.repeat.set(5, 1.5); x.needsUpdate = true; return x; }, []);
  const boca = LARGO / 2;
  return (
    <Escena cam={cam} luz={{ llave: [0, 1.4, boca - 0.3], colorLlave: SOL, intLlave: 0.5, rim: [0, 1.2, boca + 1], colorRim: "#FFC88A", intRim: 3 * luzBoca, ambiente: "#3A2C22", intAmb: 0.32, relleno: "#1A1410" }} fondo={["#2A1E16", "#0E0A08"]} bloom={0.45} grano={0.14} vineta={0.72}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[ANCHO, LARGO]} /><meshStandardMaterial color="#B8AA90" map={tLosas()} roughness={0.95} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * ANCHO / 2, MURO / 2, 0]} rotation={[0, -s * Math.PI / 2, 0]}><planeGeometry args={[LARGO, MURO]} /><meshStandardMaterial color={PIEDRA} map={tB} roughness={1} metalness={0} /></mesh>)}
      <mesh position={[0, MURO, 0]} geometry={GEO_BOVEDA()}><meshStandardMaterial color={PIEDRA} map={tV} roughness={0.9} side={THREE.BackSide} /></mesh>
      {[-2.4, -1.2, 0, 1.2, 2.4].map((z) => <mesh key={z} position={[0, MURO, z]}><torusGeometry args={[BOVEDA - 0.02, 0.05, 8, 32, Math.PI]} /><meshStandardMaterial color="#C8B894" map={tBloques()} roughness={0.9} /></mesh>)}
      {/* Boca iluminada: se ven las gradas y la arena al otro lado. */}
      <mesh position={[0, (MURO + BOVEDA) / 2, boca + 0.02]} rotation={[0, Math.PI, 0]}><planeGeometry args={[ANCHO, MURO + BOVEDA]} /><meshBasicMaterial map={tVista()} toneMapped={false} color={new THREE.Color("#FFFFFF").multiplyScalar(0.62 + 0.12 * luzBoca)} /></mesh>
      <mesh position={[0, MURO + BOVEDA + 0.2, boca]}><boxGeometry args={[ANCHO + 0.4, 0.5, 0.2]} /><meshStandardMaterial color={PIEDRA} map={tBloques()} /></mesh>
      <sprite position={[0, 0.8, boca - 0.2]} scale={[1.4, 1.4, 1]}><spriteMaterial map={texPunto()} color={new THREE.Color(SOL).multiplyScalar(1.2 * luzBoca)} transparent opacity={0.35} depthWrite={false} toneMapped={false} /></sprite>
      <Particulas n={160} semilla={71} caja={[[-0.6, 0.05, -3], [0.6, 1.5, boca]]} t={t} color="#FFE2B8" tam={0.012} deriva={[0.005, 0.01, 0.02]} opacidad={0.6} />
      {children}
    </Escena>
  );
};
// Lo que se ve por la boca: cielo de tarde, gradas al fondo con gente y la arena.
const tVista = unica(() => texCanvas(512, 768, (g, w, h) => {
  const cielo = g.createLinearGradient(0, 0, 0, h * 0.4); cielo.addColorStop(0, "#FFE7C2"); cielo.addColorStop(1, "#FFD39A"); g.fillStyle = cielo; g.fillRect(0, 0, w, h);
  const r = mulberry32(3);
  for (let i = 0; i < 10; i++) { const y = h * 0.28 + i * 26; g.fillStyle = i % 2 ? "#E2C89C" : "#D5B98C"; g.fillRect(0, y, w, 26); for (let k = 0; k < 40; k++) { if (r() < 0.25) continue; g.fillStyle = TUNICAS[Math.floor(r() * TUNICAS.length)]; g.fillRect(k * 13 + r() * 4, y + 6, 7, 16); g.fillStyle = PIELES[0]; g.fillRect(k * 13 + r() * 4 + 1, y + 1, 5, 5); } }
  g.fillStyle = "#EED9AE"; g.fillRect(0, h * 0.62, w, h * 0.38);
}));

// 1. Gancho: dentro del pasillo abovedado, la luz al fondo; la cámara respira hacia la boca.
const Tunel: React.FC<{ c: C }> = ({ c }) => {
  const cam = entreCamaras({ pos: [0.22, 0.6, -3.3], look: [0, 0.75, 3.5], fov: 52, foco: [0, 0.8, 2.5], bokeh: 1.2 }, { pos: [0.0, 0.68, -1.5], look: [0, 0.8, 3.5], fov: 48, foco: [0, 0.8, 3], bokeh: 1.5 }, 0.5 * c.u + 0.5 * salida(c.u));
  // Siluetas que cruzan por la boca, a contraluz.
  const cruzan = Array.from({ length: 4 }, (_, i) => { const r = mulberry32(600 + i); const s = i % 2 ? 1 : -1; const x = s * (-0.9 + ((c.t * (0.45 + r() * 0.2) + i * 0.6) % 1.8)); return { p: [x, 0, 3.0 + r() * 0.3] as V3, rumbo: s * Math.PI / 2, i }; });
  return <Pasillo cam={cam} t={c.t} luzBoca={0.85 + 0.15 * Math.sin(c.t * 2)}>{cruzan.map((g) => <Persona key={g.i} p={g.p} rumbo={g.rumbo} esc={0.72} t={c.t} i={g.i + 80} />)}</Pasillo>;
};
// 2. Contexto: la cámara avanza por el vomitorio hacia la boca; etiqueta "vomitorio".
const Avanzar: React.FC<{ c: C }> = ({ c }) => {
  const k = 0.4 * c.u + 0.6 * suave(c.u);
  const cam = entreCamaras({ pos: [-0.12, 0.7, -2.2], look: [0.05, 0.85, 3.5], fov: 48, foco: [0, 0.8, 1.5], bokeh: 1.2 }, { pos: [0.1, 0.72, 0.2], look: [0, 0.8, 3.6], fov: 50, foco: [0, 0.8, 3.4], bokeh: 1.6 }, k);
  const pB = proyectar(cam, [ANCHO / 2 - 0.02, 1.05, -0.4 + 1.6 * k]);
  return <>
    <Pasillo cam={cam} t={c.t} luzBoca={0.9 + 0.1 * k} />
    <Svg><Etiqueta x={pB.x} y={pB.y} lx={Math.min(820, pB.x + 40)} ly={Math.max(640, pB.y - 260)} texto="vomitorio" k={cl((c.t - 0.4) / 0.6)} color={MARFIL} ancla="centro" /></Svg>
  </>;
};
// 3. Escalada: se sale por la boca a las gradas, la cámara sube y revela el anfiteatro entero.
const Revelar: React.FC<{ c: C }> = ({ c }) => {
  const th = BOCAS[1], b = bocaPos(th, 0.25), hacia = enElipse(0.2, th, 0.3);
  const k = suave(cl(c.t / (c.dur * 0.92)));
  const frente = enElipse(radioGrada(9), th + Math.PI, alturaGrada(9));
  const a: Cam = { pos: [b[0] * 0.9, b[1] + 0.05, b[2] * 0.9], look: [frente[0] * 0.6 + hacia[0] * 0.4, 1.6, frente[2] * 0.6 + hacia[2] * 0.4], fov: 52, foco: frente, bokeh: 0.6 };
  const z: Cam = { pos: [5.6, 8.6, 6.2], look: [0, 0.2, 0], fov: 40, foco: [0, 0.6, 0], bokeh: 0.4 };
  const cam = entreCamaras(a, z, k);
  const pA = proyectar(cam, [-EX * 1.0, 0.1, -0.6]), pG = proyectar(cam, enElipse(radioGrada(8), 3.9, alturaGrada(8)));
  return <>
    <Anfiteatro cam={cam} t={c.t} />
    <Svg>
      <Etiqueta x={pA.x} y={pA.y} lx={Math.max(240, pA.x - 60)} ly={Math.min(1120, pA.y + 250)} texto="anfiteatro" k={cl((c.t - c.dur * 0.55) / 0.5)} color={MARFIL} ancla="centro" />
      <Etiqueta x={pG.x} y={pG.y} lx={Math.min(840, pG.x + 80)} ly={Math.max(660, pG.y - 230)} texto="gradas" k={cl((c.t - c.dur * 0.72) / 0.5)} color={MARFIL} ancla="centro" />
    </Svg>
  </>;
};
// 4. Revelación (MITO): vista aérea que gira despacio; el público entra y sale por las bocas de los vomitorios.
const Mito: React.FC<{ c: C }> = ({ c }) => {
  // Desde las gradas, de lado: dos bocas de vomitorio con gente que entra y sale; la arena queda desenfocada al fondo.
  const th = BOCAS[2], b = bocaPos(th, 0.05), ojo = enElipse(radioGrada(GRADA_BOCA + 5), th - 0.32, alturaGrada(GRADA_BOCA + 5) + 0.65);
  const ojo2 = enElipse(radioGrada(GRADA_BOCA + 4), th - 0.24, alturaGrada(GRADA_BOCA + 4) + 0.55);
  const cam = entreCamaras({ pos: ojo, look: [b[0], b[1] - 0.05, b[2]], fov: 44, foco: b, bokeh: 1.6 }, { pos: ojo2, look: [b[0], b[1], b[2]], fov: 42, foco: b, bokeh: 1.8 }, suave(c.u));
  const gente = [...flujo(th, c.t + 0.8, 14, 21, 1.25, false), ...flujo(th, c.t + 0.4, 10, 22, 1.1, true), ...flujo(BOCAS[3], c.t + 0.5, 10, 23, 1.2, false)];
  const pB = proyectar(cam, bocaPos(th, -0.2)), pP = proyectar(cam, enElipse(radioGrada(GRADA_BOCA - 1), th + 0.12, alturaGrada(GRADA_BOCA - 1) + 0.1));
  return <>
    <Anfiteatro cam={cam} t={c.t}>{gente.map((g) => <Persona key={g.i} p={g.p} rumbo={g.rumbo} esc={0.2} t={c.t} i={g.i} />)}</Anfiteatro>
    <Svg>
      <Etiqueta x={pB.x} y={pB.y} lx={Math.max(240, Math.min(820, pB.x - 140))} ly={Math.min(1120, pB.y + 220)} texto="vomitorio" k={cl((c.t - 1.0) / 0.5)} color={MARFIL} ancla="centro" />
      <Etiqueta x={pP.x} y={pP.y} lx={Math.max(240, Math.min(820, pP.x + 140))} ly={Math.max(680, Math.min(1000, pP.y - 300))} texto="público" k={cl((c.t - 1.8) / 0.5)} color={MARFIL} ancla="centro" />
    </Svg>
  </>;
};
// 5. Brotar: primer plano de una boca desde la arena; la multitud sale a chorro y se reparte por las gradas.
const Brotar: React.FC<{ c: C }> = ({ c }) => {
  const th = BOCAS[0], b = bocaPos(th, 0.1), frente = enElipse(radioGrada(GRADA_BOCA) - 1.6, th, b[1] + 0.55);
  const cam = entreCamaras({ pos: [frente[0], frente[1], frente[2] + 0.35], look: b, fov: 42, foco: b, bokeh: 1.4 }, { pos: [frente[0] * 0.98, frente[1] + 0.2, frente[2] - 0.3], look: [b[0], b[1] + 0.05, b[2]], fov: 46, foco: b, bokeh: 1.4 }, c.u);
  const gente = flujo(th, c.t + 1.6, 44, 3, 1.7);
  const pB = proyectar(cam, bocaPos(th, 0.05)), pG = proyectar(cam, enElipse(radioGrada(GRADA_BOCA + 3), th + 0.1, alturaGrada(GRADA_BOCA + 3)));
  return <>
    <Anfiteatro cam={cam} t={c.t} bloom={0.3}>{gente.map((g) => <Persona key={g.i} p={g.p} rumbo={g.rumbo} esc={0.2} t={c.t} i={g.i} />)}</Anfiteatro>
    <Svg>
      <Etiqueta x={pB.x} y={pB.y} lx={Math.max(230, Math.min(850, pB.x - 120))} ly={Math.min(1120, pB.y + 240)} texto="vomitorio" k={cl((c.t - 0.5) / 0.5)} color={MARFIL} ancla="centro" />
      <Etiqueta x={pG.x} y={pG.y} lx={Math.max(230, Math.min(780, pG.x + 60))} ly={Math.max(700, pG.y - 240)} texto="gradas" k={cl((c.t - 1.4) / 0.5)} color={MARFIL} ancla="centro" />
    </Svg>
  </>;
};
// 6. Remate: el pasillo del gancho, ahora con el público caminando hacia la luz (cierra el bucle).
const Remate: React.FC<{ c: C }> = ({ c }) => {
  const cam = entreCamaras({ pos: [0.05, 0.66, -2.6], look: [0, 0.78, 3.5], fov: 48, foco: [0, 0.8, 1.4], bokeh: 1.2 }, { pos: [0.16, 0.62, -3.1], look: [0, 0.75, 3.5], fov: 50, foco: [0, 0.8, 1.6], bokeh: 1.2 }, c.u);
  const gente = Array.from({ length: 14 }, (_, i) => { const r = mulberry32(400 + i); const z = -0.2 + i * 0.42 + c.t * (0.5 + r() * 0.15); const x = (r() - 0.5) * (ANCHO - 0.4); return { p: [x, 0, z] as V3, i }; });
  return <Pasillo cam={cam} t={c.t}>{gente.map((g) => <Persona key={g.i} p={g.p} rumbo={0} esc={0.72} t={c.t} i={g.i + 50} />)}</Pasillo>;
};

export const ESCENAS: Record<string, React.FC<{ c: C }>> = { tunel: Tunel, avanzar: Avanzar, revelar: Revelar, mito: Mito, brotar: Brotar, remate: Remate };

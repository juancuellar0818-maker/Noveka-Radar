// Tema: ¿por qué las hojas son verdes? (Por qué pasa). Modelado desde cero en 3D para este video (three.js).
// Estructuras según la ficha visual (storyboards/datos/hojas-verdes.json → ficha): hoja con nervios, luz blanca,
// colores con su longitud de onda real (nmAColor), células con cloroplastos, cloroplasto de doble membrana con
// pilas de tilacoides (grana), moléculas de clorofila (anillo con magnesio y cola de fitol) en la membrana,
// luz azul y roja absorbidas, luz verde que rebota y llega a un ojo. Nada más.
import React, { useMemo } from "react";
import * as THREE from "three";
import { Etiqueta, nmAColor } from "../recetas";
import { cl, Cam, Destello3D, entreCamaras, Escena, Foton3D, lerp, Particulas, proyectar, Rayo3D, salida, suave, texCanvas, texPunto, V3 } from "../kit3d";
import { mulberry32 } from "../../comun3d";

type C = { t: number; u: number; dur: number; p: any; plan: any };
const ESPECTRO = [420, 460, 495, 535, 575, 610, 660];
const AZUL = nmAColor(460), VERDE = nmAColor(535), ROJO = nmAColor(660), SOL = "#FFF1CF";
const unica = <T,>(f: () => T) => { let v: T | null = null; return () => v ?? (v = f()); };

// ── Hoja: malla paramétrica (ancho lanceolado), cuenco transversal, arco y ondas; nervios en textura y relieve ──
const LARGO = 2.3;
const anchoHoja = (t: number) => 0.46 * Math.pow(Math.sin(Math.PI * cl(t)), 0.85) * (1 - 0.18 * t) + 0.004;
const puntoHoja = (u: number, t: number): V3 => {
  const w = anchoHoja(t), x = u * w;
  const z = -0.32 * u * u * w + 0.18 * Math.sin(Math.PI * t) - 0.12 * t * t + 0.012 * Math.sin(u * 9 + t * 20) * Math.abs(u);
  return [x, t * LARGO - LARGO / 2, z];
};
function geoHoja() {
  const g = new THREE.PlaneGeometry(1, 1, 48, 120), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const u = uv.getX(i) * 2 - 1, t = uv.getY(i); const q = puntoHoja(u, t); p.setXYZ(i, q[0], q[1], q[2]); }
  g.computeVertexNormals(); return g;
}
const dibujarNervios = (g: CanvasRenderingContext2D, w: number, h: number, modo: "color" | "relieve" | "luz") => {
  const r = mulberry32(21);
  if (modo === "color") { const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, "#1F7A35"); gr.addColorStop(0.55, "#3FA24F"); gr.addColorStop(1, "#7FD98C"); g.fillStyle = gr; }
  else g.fillStyle = modo === "relieve" ? "#7A7A7A" : "#1A1A1A";
  g.fillRect(0, 0, w, h);
  if (modo === "color") for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "10,60,20" : "170,240,160"},${0.04 + r() * 0.06})`; g.fillRect(r() * w, r() * h, 2 + r() * 3, 2 + r() * 3); }
  // red fina de nervillos (areolas)
  const fino = modo === "color" ? "rgba(190,245,170,0.22)" : modo === "relieve" ? "rgba(200,200,200,0.5)" : "rgba(120,140,60,0.5)";
  g.strokeStyle = fino; g.lineWidth = 1.2;
  for (let i = 0; i < 1400; i++) { const x = r() * w, y = r() * h, a = r() * Math.PI; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); g.stroke(); }
  // nervios laterales: nacen en la nervadura central y se curvan hacia el ápice y el borde
  const col = modo === "color" ? "rgba(205,250,175,0.75)" : modo === "relieve" ? "#E8E8E8" : "#C9D86A";
  for (let lado = -1; lado <= 1; lado += 2) for (let k = 0; k < 15; k++) {
    const y0 = h * (0.93 - k * 0.058); g.strokeStyle = col; g.lineWidth = 5 - k * 0.18;
    g.beginPath(); g.moveTo(w / 2, y0); g.bezierCurveTo(w / 2 + lado * w * 0.18, y0 - h * 0.03, w / 2 + lado * w * 0.36, y0 - h * 0.07, w / 2 + lado * w * 0.48, y0 - h * 0.13); g.stroke();
  }
  g.strokeStyle = col; g.lineWidth = 14; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 0); g.stroke();      // nervadura central
};
const tHojaColor = unica(() => texCanvas(512, 1024, (g, w, h) => dibujarNervios(g, w, h, "color")));
const tHojaRelieve = unica(() => texCanvas(512, 1024, (g, w, h) => dibujarNervios(g, w, h, "relieve"), { srgb: false }));
const tHojaLuz = unica(() => texCanvas(512, 1024, (g, w, h) => dibujarNervios(g, w, h, "luz")));
const GEO_HOJA = unica(geoHoja);

const Hoja: React.FC<{ brillo?: number; luzVerde?: number; pos?: V3; rot?: V3; esc?: number }> = ({ brillo = 0.5, luzVerde = 0, pos = [0, 0, 0], rot = [0, 0, 0], esc = 1 }) => {
  const peciolo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, -LARGO / 2, 0.02), new THREE.Vector3(0.02, -LARGO / 2 - 0.25, 0.08), new THREE.Vector3(0.08, -LARGO / 2 - 0.55, 0.2)]), 24, 0.022, 10), []);
  return (
    <group position={pos} rotation={rot} scale={esc}>
      <mesh geometry={GEO_HOJA()} castShadow receiveShadow>
        <meshPhysicalMaterial map={tHojaColor()} bumpMap={tHojaRelieve()} bumpScale={1.4} roughness={0.42} clearcoat={0.55} clearcoatRoughness={0.3} sheen={0.4} sheenColor={new THREE.Color("#C8F5B0")}
          emissiveMap={tHojaLuz()} emissive={new THREE.Color("#B7E36A").lerp(new THREE.Color(VERDE), luzVerde)} emissiveIntensity={0.35 * brillo + 1.1 * luzVerde} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={peciolo} castShadow><meshPhysicalMaterial color="#4E8F3A" roughness={0.5} clearcoat={0.4} /></mesh>
    </group>
  );
};
// La hoja principal está inclinada hacia el sol; esta matriz da puntos de su superficie en el mundo.
const ROT_HOJA: V3 = [-0.25, 0.35, 0.16];
const M_HOJA = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...ROT_HOJA));
const enHoja = (u: number, t: number, sobre = 0.01): V3 => { const p = new THREE.Vector3(...puntoHoja(u, t)); p.z += sobre; p.applyMatrix4(M_HOJA); return [p.x, p.y, p.z]; };
const SOL_POS: V3 = [-0.75, 2.35, -1.6];

// Jardín de fondo: hojas lejanas (misma malla de este video, otra escala y giro), bokeh y polvo en el haz.
const Jardin: React.FC<{ t: number; sol: number }> = ({ t, sol }) => (
  <group>
    <Hoja pos={[1.5, 0.4, -2.6]} rot={[0.2, -0.6, -0.5]} esc={0.9} brillo={0.3} />
    <Hoja pos={[-1.7, -0.9, -2.2]} rot={[-0.3, 0.8, 0.6]} esc={0.8} brillo={0.3} />
    <Hoja pos={[-0.95, -1.75, 1.7]} rot={[0.5, 0.3, 0.9]} esc={0.55} brillo={0.5} />
    {[[2.6, 2.2, -5, "#9BE37A", 1.6], [-2.8, 1.1, -5.4, "#F2E6A6", 2.2], [3.2, -1.6, -5.2, "#5FBF6A", 1.8], [-3.4, -2.4, -5, "#B5F09A", 1.4], [0.4, 3.2, -6, "#FFF1CF", 2.4]].map((b, i) => (
      <sprite key={i} position={[b[0] as number, b[1] as number, b[2] as number]} scale={[b[4] as number, b[4] as number, 1]}><spriteMaterial map={texPunto()} color={b[3] as string} transparent opacity={0.28 * sol} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>
    ))}
    <mesh position={SOL_POS}><sphereGeometry args={[0.16, 32, 32]} /><meshBasicMaterial color={new THREE.Color(SOL).multiplyScalar(3 * sol)} toneMapped={false} /></mesh>
    <sprite position={SOL_POS} scale={[1.2, 1.2, 1]}><spriteMaterial map={texPunto()} color={new THREE.Color(SOL).multiplyScalar(1.3)} transparent opacity={0.6 * sol} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>
    <directionalLight position={SOL_POS} intensity={3.2 * sol} color={SOL} castShadow />
    <pointLight position={[1.4, -0.6, 2.6]} intensity={1.4} color="#7FB8FF" distance={8} decay={1.4} />
    <Particulas n={120} semilla={13} caja={[[-2, -1.4, -0.8], [1.6, 2.6, 1.6]]} t={t} color={SOL} tam={0.025} deriva={[0.03, 0.04, 0]} opacidad={0.75 * sol} />
  </group>
);
const LUZ_DIA = { llave: [-1.6, 3.4, -1.6] as V3, colorLlave: SOL, intLlave: 0.6, rim: [-2.2, 2.2, -2.6] as V3, colorRim: "#FFE6A8", intRim: 30, ambiente: "#1D3A2A", intAmb: 0.55 };
const FONDO_DIA: [string, string] = ["#0F2A22", "#05070B"];
const MundoHoja: React.FC<{ cam: Cam; t: number; sol?: number; brillo?: number; luzVerde?: number; children?: React.ReactNode }> = ({ cam, t, sol = 1, brillo = 0.6, luzVerde = 0, children }) => (
  <Escena cam={cam} luz={LUZ_DIA} fondo={FONDO_DIA} bloom={0.55} niebla={["#0A1A16", 6, 14]}>
    <Jardin t={t} sol={sol} />
    <Hoja rot={ROT_HOJA} brillo={brillo} luzVerde={luzVerde} />
    {children}
  </Escena>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>{children}</svg>;

// 1. Gancho: la hoja a contraluz del sol; la cámara se acerca y orbita un poco.
const CAM_H0: Cam = { pos: [2.0, -1.35, 7.4], look: [0.05, 0.5, 0], fov: 34, foco: [0, 0.1, 0.2], bokeh: 2.4 };
const CAM_H1: Cam = { pos: [0.4, -0.3, 4.1], look: [-0.05, 0.15, 0], fov: 34, foco: [0, 0.15, 0.2], bokeh: 2.6 };
// Arranca ya en movimiento (curva que sale rápido) para que el cuadro 0 no se vea quieto.
const HojaSol: React.FC<{ c: C }> = ({ c }) => <MundoHoja cam={entreCamaras(CAM_H0, CAM_H1, 0.5 * c.u + 0.5 * Math.pow(c.u, 0.6))} t={c.t} />;

// 2. Luz blanca: un haz sale del sol y se abre en siete colores (420 a 660 nm) que caen sobre la hoja.
const PARTE: V3 = [-0.42, 1.55, -0.7];
const LuzBlanca: React.FC<{ c: C }> = ({ c }) => {
  const cam = entreCamaras(CAM_H1, { pos: [0.15, 0.0, 4.6], look: [-0.15, 0.75, 0], fov: 36, foco: [-0.3, 0.9, 0], bokeh: 2.0 }, c.u);
  const kB = salida(c.t / 0.9), kC = suave((c.t - 0.7) / 1.3);
  const dest = ESPECTRO.map((_, i) => enHoja((i - 3) * 0.24, 0.7 - Math.abs(i - 3) * 0.015, 0.02));
  const pP = proyectar(cam, PARTE), pB = proyectar(cam, [lerp(SOL_POS[0], PARTE[0], 0.55), lerp(SOL_POS[1], PARTE[1], 0.55), lerp(SOL_POS[2], PARTE[2], 0.55)]);
  return <>
    <MundoHoja cam={cam} t={c.t} brillo={0.5 + 0.4 * kC}>
      <Rayo3D pts={[SOL_POS, PARTE]} k={kB} color="#FFFFFF" ancho={0.03} intensidad={2.2} halo={3} />
      {ESPECTRO.map((nm, i) => <React.Fragment key={nm}><Rayo3D pts={[PARTE, dest[i]]} k={cl(kC * 1.1 - i * 0.015)} color={nmAColor(nm)} ancho={0.011} intensidad={2.1} halo={4} /><Destello3D p={dest[i]} t={c.t} t0={1.9 + i * 0.03} color={nmAColor(nm)} r={0.18} /></React.Fragment>)}
    </MundoHoja>
    <Svg>
      <Etiqueta x={pB.x} y={pB.y} lx={Math.min(800, pB.x + 200)} ly={Math.max(640, pB.y - 160)} texto="luz blanca" k={cl((c.t - 0.5) / 0.7)} color="#F8FAFC" ancla="centro" />
      {ESPECTRO.map((nm, i) => { const q = proyectar(cam, dest[i]); const k = [1, 3, 6].includes(i) ? cl((c.t - 1.9 - i * 0.07) / 0.4) : 0;
        return k > 0 ? <text key={nm} x={q.x + (i - 3) * 22} y={q.y + 64} textAnchor="middle" fill={nmAColor(nm)} opacity={k} fontFamily="Inter, system-ui" fontWeight={800} fontSize={42} style={{ filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.8))" }}>{nm} nm</text> : null; })}
      <Etiqueta x={pP.x} y={pP.y} lx={pP.x + 300} ly={pP.y - 140} texto="colores" k={cl((c.t - 2.1) / 0.7)} color={nmAColor(575)} ancla="centro" />
    </Svg>
  </>;
};

// ── Tejido de la hoja: células alargadas en filas con cloroplastos pegados a la pared ──
const CELDAS = (() => { const r = mulberry32(5), a: { x: number; z: number; h: number; r: number; cl: { a: number; y: number }[] }[] = [];
  for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) { const cls = Array.from({ length: 16 }, () => ({ a: r() * Math.PI * 2, y: (r() - 0.5) * 0.82 })); a.push({ x: (i - 3) * 0.32 + (j % 2) * 0.16 + (r() - 0.5) * 0.03, z: (j - 1.5) * 0.3 + (r() - 0.5) * 0.03, h: 1.05 + r() * 0.18, r: 0.135 + r() * 0.015, cl: cls }); }
  return a; })();
const tPared = unica(() => texCanvas(256, 256, (g, w) => { const r = mulberry32(9); g.fillStyle = "#808080"; g.fillRect(0, 0, w, w); for (let i = 0; i < 2600; i++) { const v = 100 + r() * 80; g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.arc(r() * w, r() * w, 1 + r() * 3, 0, 7); g.fill(); } }, { srgb: false }));
const Tejido: React.FC<{ resalta: number; t: number }> = ({ resalta, t }) => (
  <group>
    {CELDAS.map((c, i) => (
      <group key={i} position={[c.x, 0, c.z]}>
        <mesh castShadow receiveShadow><capsuleGeometry args={[c.r, c.h - 2 * c.r, 10, 28]} /><meshPhysicalMaterial color="#B9F2A6" roughness={0.25} transmission={0.55} thickness={0.2} ior={1.35} clearcoat={0.6} transparent opacity={0.62} bumpMap={tPared()} bumpScale={0.6} attenuationColor="#4FAF5A" attenuationDistance={0.6} /></mesh>
        {c.cl.map((q, k) => (
          <mesh key={k} position={[Math.cos(q.a) * c.r * 0.82, q.y * (c.h / 2 - c.r * 0.3), Math.sin(q.a) * c.r * 0.82]} rotation={[0, -q.a, 0.3 * Math.sin(k + t * 0.6)]} scale={[0.022, 0.04, 0.014]}>
            <sphereGeometry args={[1, 24, 16]} /><meshPhysicalMaterial color="#1E8C34" roughness={0.4} clearcoat={0.5} bumpMap={tMembrana()} bumpScale={1.2} emissive={new THREE.Color("#3BD35A")} emissiveIntensity={0.25 + 0.9 * resalta} />
          </mesh>
        ))}
      </group>
    ))}
  </group>
);
const ZoomCelula: React.FC<{ c: C }> = ({ c }) => {
  const cam = entreCamaras({ pos: [0.12, 0.95, 1.05], look: [0, 0.35, 0], fov: 38, foco: [0, 0.3, 0.3], bokeh: 4.5 }, { pos: [0.75, 0.25, 2.5], look: [0, 0, 0], fov: 34, foco: [0.0, 0.05, 0.3], bokeh: 3.2 }, c.u);
  const pC = proyectar(cam, [CELDAS[13].x, 0.32, CELDAS[13].z + CELDAS[13].r]);
  const cl0 = CELDAS[18], q0 = cl0.cl[2], pK = proyectar(cam, [cl0.x + Math.cos(q0.a) * cl0.r * 0.82, q0.y * (cl0.h / 2), cl0.z + Math.sin(q0.a) * cl0.r * 0.82]);
  return <>
    <Escena cam={cam} luz={{ llave: [-2, 3, 2.5], colorLlave: SOL, intLlave: 1.6, rim: [-2, 1.6, -2.5], colorRim: "#C8F5B0", intRim: 18, ambiente: "#173326", intAmb: 0.5 }} fondo={["#123526", "#05070B"]} bloom={0.5} niebla={["#0B1F18", 3, 7]}>
      <Tejido resalta={cl((c.t - 1.6) / 0.8)} t={c.t} />
      <Particulas n={70} semilla={17} caja={[[-1.3, -0.7, -0.6], [1.3, 0.9, 1.4]]} t={c.t} color="#D8FFC8" tam={0.012} opacidad={0.5} />
    </Escena>
    <Svg>
      <Etiqueta x={pC.x} y={pC.y} lx={Math.max(220, pC.x - 120)} ly={Math.max(640, pC.y - 260)} texto="célula" k={cl((c.t - 0.9) / 0.7)} color={c.plan.paleta.acento2} ancla="centro" />
      <Etiqueta x={pK.x} y={pK.y} lx={Math.min(800, pK.x + 220)} ly={Math.min(1180, Math.max(700, pK.y - 80))} texto="cloroplastos" k={cl((c.t - 1.7) / 0.7)} color="#8CE99A" ancla="centro" />
    </Svg>
  </>;
};

// ── Cloroplasto: doble membrana abierta en corte, estroma y pilas de tilacoides (grana) unidas por láminas ──
const PILAS = (() => { const r = mulberry32(31), a: { x: number; z: number; n: number }[] = []; for (let i = 0; i < 9; i++) a.push({ x: (i - 4) * 0.34 + (r() - 0.5) * 0.05, z: (i % 3 - 1) * 0.24 + (r() - 0.5) * 0.05, n: 6 + Math.floor(r() * 3) }); return a; })();
const DISCO_R = 0.12, DISCO_H = 0.026, PASO = 0.036;
const tMembrana = unica(() => texCanvas(256, 256, (g, w) => { const r = mulberry32(41); g.fillStyle = "#808080"; g.fillRect(0, 0, w, w); for (let i = 0; i < 4000; i++) { const v = 90 + r() * 110; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(r() * w, r() * w, 2, 2); } }, { srgb: false }));
const PLANO_CORTE = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0.02);
const Cloroplasto: React.FC<{ apilado: (pila: number, disco: number) => number; brillo: number; corte: number }> = ({ apilado, brillo, corte }) => {
  const cp = corte > 0 ? [PLANO_CORTE] : [];
  return (
    <group rotation={[0, 0, Math.PI / 2]}>
      <mesh scale={[1.75, 0.72, 0.8]} castShadow><sphereGeometry args={[1, 64, 40]} /><meshPhysicalMaterial color="#6FCB72" roughness={0.3} clearcoat={0.7} transparent opacity={0.55} side={THREE.DoubleSide} bumpMap={tMembrana()} bumpScale={0.3} clippingPlanes={cp} /></mesh>
      <mesh scale={[1.68, 0.66, 0.74]}><sphereGeometry args={[1, 64, 40]} /><meshPhysicalMaterial color="#3E9E4B" roughness={0.4} transparent opacity={0.45} side={THREE.DoubleSide} clippingPlanes={cp} /></mesh>
      <mesh scale={[1.6, 0.6, 0.68]}><sphereGeometry args={[1, 48, 32]} /><meshStandardMaterial color="#173F22" roughness={0.9} transparent opacity={0.35} side={THREE.BackSide} clippingPlanes={cp} /></mesh>
      {PILAS.map((p, i) => (
        <group key={i} position={[p.x, -((p.n - 1) * PASO) / 2, p.z]}>
          {Array.from({ length: p.n }, (_, d) => { const k = apilado(i, d); return k > 0 ? (
            <mesh key={d} position={[0, d * PASO + (1 - k) * 0.25, 0]} scale={[k, 1, k]} castShadow>
              <cylinderGeometry args={[DISCO_R, DISCO_R, DISCO_H, 48, 1]} /><meshPhysicalMaterial color="#2FAE48" bumpMap={tMembrana()} bumpScale={0.6} roughness={0.32} clearcoat={0.8} clearcoatRoughness={0.25} emissive={new THREE.Color("#5CF27A")} emissiveIntensity={0.15 + brillo} bumpMap={tMembrana()} bumpScale={0.15} />
            </mesh>) : null; })}
          {i < PILAS.length - 1 && apilado(i, 0) > 0.9 && <mesh position={[(PILAS[i + 1].x - p.x) / 2, PASO * 1.5, (PILAS[i + 1].z - p.z) / 2]} rotation={[0, -Math.atan2(PILAS[i + 1].z - p.z, PILAS[i + 1].x - p.x), 0]}>
            <boxGeometry args={[Math.hypot(PILAS[i + 1].x - p.x, PILAS[i + 1].z - p.z), 0.008, 0.05]} /><meshPhysicalMaterial color="#47C25E" roughness={0.4} emissive={new THREE.Color("#5CF27A")} emissiveIntensity={0.1 + brillo * 0.6} />
          </mesh>}
        </group>
      ))}
    </group>
  );
};
const LUZ_CLORO = { llave: [-2.5, 3, 3] as V3, colorLlave: "#FFF6DD", intLlave: 1.5, rim: [2.4, 1.6, -2.4] as V3, colorRim: "#9BE37A", intRim: 16, ambiente: "#12301F", intAmb: 0.5 };
const DentroCloroplasto: React.FC<{ c: C }> = ({ c }) => {
  const az = lerp(-0.45, 0.2, suave(c.u)), d = lerp(6.2, 4.6, suave(c.u));
  const cam: Cam = { pos: [Math.sin(az) * d, 0.5, Math.cos(az) * d], look: [0, 0, 0], fov: 34, foco: [0, 0, 0.1], bokeh: 2.2 };
  const rotZ = (q: V3): V3 => [-q[1], q[0], q[2]];
  const apil = (i: number, k: number) => salida(cl((c.t - 0.35 - i * 0.12 - k * 0.07) / 0.45));
  const pila = PILAS[4], pT = proyectar(cam, rotZ([pila.x, DISCO_R * 0.9, pila.z])), pF = proyectar(cam, rotZ([PILAS[6].x, 0, PILAS[6].z + DISCO_R * 0.8]));
  return <>
    <Escena cam={cam} luz={LUZ_CLORO} fondo={["#0E2B1F", "#05070B"]} bloom={0.55} sombra={{ y: -1.9, escala: 5, opacidad: 0.5 }}>
      <Particulas n={40} semilla={17} caja={[[-3.5, -2.5, -2], [3.5, 2.5, 5]]} t={c.t} color="#B9F2A6" tam={0.09} opacidad={0.3} />
      <Cloroplasto apilado={apil} brillo={0.4 * cl((c.t - 2.2) / 0.8)} corte={1} />
      <Particulas n={60} semilla={23} caja={[[-2, -0.8, -1], [2, 1, 1.6]]} t={c.t} color="#C8F5B0" tam={0.014} opacidad={0.45} />
    </Escena>
    <Svg>
      <Etiqueta x={pT.x} y={pT.y} lx={pT.x + 230} ly={pT.y - 120} texto="tilacoides" k={cl((c.t - 1.4) / 0.7)} color={c.plan.paleta.acento2} ancla="centro" />
      <Etiqueta x={pF.x} y={pF.y} lx={pF.x - 220} ly={pF.y + 140} texto="clorofila" k={cl((c.t - 2.3) / 0.7)} color="#8CE99A" ancla="centro" />
    </Svg>
  </>;
};

// ── Moléculas de clorofila en la membrana del tilacoide: anillo de cuatro pirroles, magnesio al centro, cola de fitol ──
const MOLS = (() => { const r = mulberry32(51), a: { x: number; z: number; g: number }[] = []; for (let i = 0; i < 7; i++) for (let j = 0; j < 5; j++) a.push({ x: (i - 3) * 0.22 + (r() - 0.5) * 0.05, z: (j - 2) * 0.22 + (r() - 0.5) * 0.05, g: r() * Math.PI }); return a; })();
const Molecula: React.FC<{ enc: number; giro: number }> = ({ enc, giro }) => {
  const cola = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.07, 0, 0), new THREE.Vector3(0.1, -0.06, 0.02), new THREE.Vector3(0.08, -0.13, -0.02), new THREE.Vector3(0.11, -0.2, 0.02), new THREE.Vector3(0.09, -0.27, 0)]), 32, 0.008, 8), []);
  const brillo = new THREE.Color("#5CF27A");
  return (
    <group rotation={[0, giro, 0]}>
      <group rotation={[-Math.PI / 2.4, 0, 0]}>
        {[0, 1, 2, 3].map((k) => { const a = (k * Math.PI) / 2 + Math.PI / 4; return <mesh key={k} position={[Math.cos(a) * 0.055, Math.sin(a) * 0.055, 0]} rotation={[0, 0, a]}><torusGeometry args={[0.024, 0.0065, 8, 5]} /><meshPhysicalMaterial color="#2E9C4A" roughness={0.3} clearcoat={0.8} emissive={brillo} emissiveIntensity={0.2 + 2.2 * enc} /></mesh>; })}
        <mesh><torusGeometry args={[0.056, 0.004, 8, 40]} /><meshPhysicalMaterial color="#3BB45A" roughness={0.3} emissive={brillo} emissiveIntensity={0.15 + 1.8 * enc} /></mesh>
        <mesh><sphereGeometry args={[0.017, 20, 16]} /><meshPhysicalMaterial color="#C9D4DA" metalness={0.8} roughness={0.25} emissive={new THREE.Color("#E6FFE0")} emissiveIntensity={0.1 + 1.5 * enc} /></mesh>
      </group>
      <mesh geometry={cola}><meshPhysicalMaterial color="#8AB86A" roughness={0.5} /></mesh>
    </group>
  );
};
// Superficie de la membrana del tilacoide: bicapa de lípidos vista desde arriba (cabezas esféricas apretadas).
const Lipidos: React.FC = () => {
  const ms = useMemo(() => { const r = mulberry32(61), a: THREE.Matrix4[] = []; for (let i = 0; i < 64; i++) for (let j = 0; j < 44; j++) { const x = -1.08 + i * 0.034 + (j % 2) * 0.017 + (r() - 0.5) * 0.006, z = -0.72 + j * 0.033 + (r() - 0.5) * 0.006; a.push(new THREE.Matrix4().compose(new THREE.Vector3(x, -0.03 + (r() - 0.5) * 0.004, z), new THREE.Quaternion(), new THREE.Vector3(1, 0.8, 1).multiplyScalar(0.85 + r() * 0.3))); } return a; }, []);
  const ref = React.useRef<THREE.InstancedMesh>(null);
  React.useLayoutEffect(() => { ms.forEach((m, i) => ref.current?.setMatrixAt(i, m)); if (ref.current) ref.current.instanceMatrix.needsUpdate = true; }, [ms]);
  return <instancedMesh ref={ref} args={[undefined, undefined, ms.length]} receiveShadow><sphereGeometry args={[0.0175, 10, 8]} /><meshPhysicalMaterial color="#2E9446" roughness={0.38} clearcoat={0.7} clearcoatRoughness={0.3} sheen={0.4} sheenColor={new THREE.Color("#B9F2A6")} /></instancedMesh>;
};
const Membrana: React.FC<{ enc: (i: number) => number }> = ({ enc }) => (
  <group>
    <mesh position={[0, -0.16, 0]} receiveShadow><boxGeometry args={[2.2, 0.26, 1.5]} /><meshPhysicalMaterial color="#1F7A35" roughness={0.45} clearcoat={0.6} bumpMap={tMembrana()} bumpScale={0.4} transparent opacity={0.92} /></mesh>
    <Lipidos />
    {MOLS.map((m, i) => <group key={i} position={[m.x, 0.03, m.z]}><Molecula enc={enc(i)} giro={m.g} /></group>)}
  </group>
);
const LLEGADAS = [3, 9, 16, 22, 27, 12, 30, 5];
const Absorbe: React.FC<{ c: C }> = ({ c }) => {
  const cam = entreCamaras({ pos: [0.3, 0.75, 1.35], look: [0, 0.02, 0], fov: 36, foco: [0, 0.04, 0.1], bokeh: 4 }, { pos: [-0.25, 0.6, 1.15], look: [0, 0.02, 0], fov: 36, foco: [0, 0.04, 0.05], bokeh: 4 }, c.u);
  const llega = (j: number) => 0.4 + j * 0.32;
  const colorDe = (j: number) => (j % 2 ? ROJO : AZUL);
  const caminos = LLEGADAS.map((m, j) => { const M = MOLS[m]; const de: V3 = [M.x - 0.9 + (j % 3) * 0.4, 1.4, M.z + 0.7]; return [de, [M.x, 0.03, M.z]] as V3[]; });
  const enc = (i: number) => { const j = LLEGADAS.indexOf(i); if (j < 0) return 0; const e = c.t - llega(j) - 0.55; return e < 0 ? 0 : Math.max(0, 1 - e / 0.9); };
  const pA = proyectar(cam, caminos[2][1]), pR = proyectar(cam, caminos[3][1]), pM = proyectar(cam, [MOLS[17].x, 0.05, MOLS[17].z]);
  return <>
    <Escena cam={cam} luz={LUZ_CLORO} fondo={["#0E2B1F", "#05070B"]} bloom={0.65} sombra={{ y: -1.2, escala: 6, opacidad: 0.55 }}>
      <Membrana enc={enc} />
      {caminos.map((pts, j) => { const k = cl((c.t - llega(j)) / 0.55); return <React.Fragment key={j}><Rayo3D pts={pts} k={k} k0={Math.max(0, k - 0.35)} color={colorDe(j)} ancho={0.006} intensidad={2.2} halo={4} /><Foton3D pts={pts} k={k} color={colorDe(j)} r={0.016} estela={0.2} intensidad={2.4} /><Destello3D p={pts[1]} t={c.t} t0={llega(j) + 0.55} color={colorDe(j)} r={0.16} /></React.Fragment>; })}
      <Particulas n={50} semilla={29} caja={[[-1, 0.1, -0.6], [1, 1, 0.9]]} t={c.t} color="#C8F5B0" tam={0.008} opacidad={0.4} />
    </Escena>
    <Svg>
      <Etiqueta x={pA.x} y={pA.y} lx={pA.x - 90} ly={Math.max(600, pA.y - 330)} texto="luz azul" k={cl((c.t - 0.9) / 0.6)} color={AZUL} ancla="centro" />
      <Etiqueta x={pR.x} y={pR.y} lx={pR.x + 90} ly={Math.max(600, pR.y - 420)} texto="luz roja" k={cl((c.t - 1.2) / 0.6)} color={ROJO} ancla="centro" />
      <Etiqueta x={pM.x} y={pM.y} lx={pM.x + 40} ly={pM.y + 300} texto="clorofila" k={cl((c.t - 1.8) / 0.6)} color="#8CE99A" ancla="centro" />
    </Svg>
  </>;
};

// ── Ojo humano (de quien mira la hoja): globo, iris café con fibras, pupila redonda, córnea y párpados ──
const tIrisCafe = unica(() => texCanvas(512, 512, (g, w) => { const r = mulberry32(61), c = w / 2; const gr = g.createRadialGradient(c, c, 0, c, c, c); gr.addColorStop(0, "#2A160A"); gr.addColorStop(0.3, "#7A4A22"); gr.addColorStop(0.7, "#9C6A35"); gr.addColorStop(0.95, "#3A220F"); gr.addColorStop(1, "#140A04"); g.fillStyle = gr; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 700; i++) { const a = r() * Math.PI * 2, r0 = c * (0.3 + r() * 0.1), r1 = c * (0.6 + r() * 0.38); g.strokeStyle = `rgba(${r() > 0.5 ? "40,20,6" : "230,180,110"},${0.08 + r() * 0.2})`; g.lineWidth = 0.6 + r() * 1.5; g.beginPath(); g.moveTo(c + Math.cos(a) * r0, c + Math.sin(a) * r0); g.lineTo(c + Math.cos(a) * r1, c + Math.sin(a) * r1); g.stroke(); }
  g.fillStyle = "#050302"; g.beginPath(); g.arc(c, c, c * 0.3, 0, 7); g.fill(); }));
const OjoHumano: React.FC<{ recibe: number; pos: V3; rot: V3; esc: number }> = ({ recibe, pos, rot, esc }) => (
  <group position={pos} rotation={rot} scale={esc}>
    <mesh><sphereGeometry args={[1, 48, 32]} /><meshPhysicalMaterial color="#EDE6DC" roughness={0.35} clearcoat={0.8} /></mesh>
    {/* Párpados: dos casquetes de piel que dejan la abertura almendrada del ojo. */}
    <mesh rotation={[0.45, 0, 0]}><sphereGeometry args={[1.07, 48, 24, 0, Math.PI * 2, 0, 0.78]} /><meshPhysicalMaterial color="#B98A72" roughness={0.62} sheen={0.5} sheenColor={new THREE.Color("#F2C9B0")} side={THREE.DoubleSide} /></mesh>
    <mesh rotation={[Math.PI - 0.5, 0, 0]}><sphereGeometry args={[1.07, 48, 24, 0, Math.PI * 2, 0, 0.72]} /><meshPhysicalMaterial color="#B98A72" roughness={0.62} sheen={0.5} sheenColor={new THREE.Color("#F2C9B0")} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0, 0.9]}><circleGeometry args={[0.46, 64]} /><meshPhysicalMaterial map={tIrisCafe()} roughness={0.45} emissiveMap={tIrisCafe()} emissive={new THREE.Color("#FFFFFF")} emissiveIntensity={0.55} /></mesh>
    <mesh position={[0, 0, 0.905]}><ringGeometry args={[0.15, 0.46, 64]} /><meshBasicMaterial color={new THREE.Color(VERDE).multiplyScalar(1.5)} transparent opacity={0.55 * recibe} toneMapped={false} /></mesh>
    <mesh position={[0, 0, 0.55]} scale={[0.5, 0.5, 0.5]}><sphereGeometry args={[1, 40, 24, 0, Math.PI * 2, 0, 0.9]} /><meshPhysicalMaterial transmission={1} roughness={0.02} thickness={0.1} ior={1.38} clearcoat={1} transparent opacity={0.4} /></mesh>
    <sprite position={[0, 0, 1.2]} scale={[1.4, 1.4, 1]}><spriteMaterial map={texPunto()} color={new THREE.Color(VERDE).multiplyScalar(1.6)} transparent opacity={0.6 * recibe} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>
  </group>
);

// 6. Rebota: sobre la hoja, el azul y el rojo se apagan; el verde rebota y llega a un ojo que se ilumina.
const OJO_POS: V3 = [0.36, -0.28, 2.0];
const Rebota: React.FC<{ c: C }> = ({ c }) => {
  const cam = entreCamaras({ pos: [0.2, 0.1, 4.6], look: [0.15, -0.15, 0.5], fov: 40, foco: [0.1, 0, 0.4], bokeh: 1.6 }, { pos: [-0.45, 0.35, 5.6], look: [0.3, -0.35, 0.8], fov: 40, foco: [0.4, -0.3, 0.9], bokeh: 1.6 }, c.u);
  const H0 = enHoja(-0.1, 0.55, 0.02), de: V3 = [-1.6, 2.4, 0.4];
  const kIn = salida(c.t / 0.9), kOut = suave((c.t - 1.1) / 1.4);
  const recibe = cl((c.t - 2.4) / 0.6);
  const pV = proyectar(cam, [lerp(H0[0], OJO_POS[0], 0.5), lerp(H0[1], OJO_POS[1], 0.5), lerp(H0[2], OJO_POS[2], 0.5)]), pO = proyectar(cam, OJO_POS);
  return <>
    <MundoHoja cam={cam} t={c.t} brillo={0.6} luzVerde={0.25 * recibe}>
      {[AZUL, VERDE, ROJO].map((col, i) => <Rayo3D key={i} pts={[[de[0] + (i - 1) * 0.06, de[1], de[2]], H0]} k={kIn} color={col} ancho={0.012} intensidad={2} halo={4} />)}
      <Destello3D p={H0} t={c.t} t0={0.9} color={AZUL} r={0.15} />
      <Destello3D p={H0} t={c.t} t0={1.25} color={ROJO} r={0.15} />
      <Rayo3D pts={[H0, OJO_POS]} k={kOut} color={VERDE} ancho={0.02} intensidad={2.6} halo={4} />
      <Foton3D pts={[H0, OJO_POS]} k={kOut} color={VERDE} r={0.04} estela={0.15} intensidad={2.6} />
      <OjoHumano recibe={recibe} pos={OJO_POS} rot={[0.05, -0.12, 0]} esc={0.17} />
    </MundoHoja>
    <Svg>
      <Etiqueta x={pV.x} y={pV.y} lx={pV.x + 170} ly={pV.y - 260} texto="luz verde" k={cl((c.t - 1.6) / 0.6)} color={VERDE} ancla="centro" />
      <Etiqueta x={pO.x} y={pO.y} lx={pO.x + 20} ly={pO.y - 200} texto="tu ojo" k={cl((c.t - 2.5) / 0.6)} color="#F8FAFC" ancla="centro" />
    </Svg>
  </>;
};

// 7. Remate: la hoja entera devuelve luz verde hacia quien mira y se ilumina.
const RemateHoja: React.FC<{ c: C }> = ({ c }) => {
  const cam = entreCamaras({ pos: [0.5, -0.4, 5.6], look: [0, 0.1, 0], fov: 34, foco: [0, 0.1, 0.2], bokeh: 2.2 }, { pos: [-0.35, -0.1, 3.5], look: [0, 0.2, 0], fov: 34, foco: [0, 0.2, 0.15], bokeh: 2.8 }, 0.6 * c.u + 0.4 * suave(c.u));
  const kV = suave((c.t - 0.4) / 1.6);
  const salidas = Array.from({ length: 9 }, (_, i) => { const a = enHoja(((i % 3) - 1) * 0.45, 0.25 + Math.floor(i / 3) * 0.25, 0.03); return [a, [a[0] * 1.6 + 0.1, a[1] * 1.3 - 0.2, 3.2]] as V3[]; });
  return <MundoHoja cam={cam} t={c.t} brillo={0.7} luzVerde={0.3 * kV}>
    {salidas.map((pts, i) => <React.Fragment key={i}><Rayo3D pts={pts} k={cl(kV * 1.2 - i * 0.03)} color={VERDE} ancho={0.007} intensidad={1.15} halo={3} /><Foton3D pts={pts} k={cl((c.t - 0.6 - i * 0.12) / 1.4)} color={VERDE} r={0.03} intensidad={2} /></React.Fragment>)}
  </MundoHoja>;
};

export const ESCENAS: Record<string, React.FC<{ c: C }>> = {
  "hoja-sol": HojaSol, "luz-blanca": LuzBlanca, "zoom-celula": ZoomCelula, cloroplasto: DentroCloroplasto, absorbe: Absorbe, rebota: Rebota, "remate-hoja": RemateHoja,
};

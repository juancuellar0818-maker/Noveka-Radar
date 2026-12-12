// Kits de nicho para el set genérico (SetLocal): qué hay en el fondo (equipo), en la estantería,
// en la vitrina y en el mostrador de cada negocio. Receta desde cero: geometría simple + color,
// sin modelos guardados. Coordenadas locales en metros, piso (o repisa) en y = 0.
import React from "react";
import * as THREE from "three";

type V3 = [number, number, number];
const cacheM = new Map<string, THREE.Material>();
/** Material mate (o metálico satinado) por color, compartido entre cuadros del mismo render. */
export function mt(color: string, o: { rough?: number; metal?: number; emis?: string; emisI?: number; transp?: number } = {}) {
  const k = `${color}|${o.rough ?? 0.85}|${o.metal ?? 0}|${o.emis ?? ""}|${o.emisI ?? 0}|${o.transp ?? 1}`;
  if (!cacheM.has(k)) cacheM.set(k, new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.85, metalness: o.metal ?? 0, emissive: new THREE.Color(o.emis ?? "#000000"), emissiveIntensity: o.emisI ?? 0, transparent: (o.transp ?? 1) < 1, opacity: o.transp ?? 1, depthWrite: (o.transp ?? 1) >= 1 }));
  return cacheM.get(k)!;
}
const METAL = () => mt("#8E979F", { rough: 0.62, metal: 0.3 });
const OSCURO = () => mt("#24262C", { rough: 0.6, metal: 0.2 });

export const B: React.FC<{ p: V3; s: V3; c: string | THREE.Material; r?: V3; sombra?: boolean }> = ({ p, s, c, r, sombra = true }) => (
  <mesh position={p} rotation={r} material={typeof c === "string" ? mt(c) : c} castShadow={sombra} receiveShadow><boxGeometry args={s} /></mesh>
);
export const Cy: React.FC<{ p: V3; r1: number; r2?: number; h: number; c: string | THREE.Material; rot?: V3; seg?: number }> = ({ p, r1, r2, h, c, rot, seg = 20 }) => (
  <mesh position={p} rotation={rot} material={typeof c === "string" ? mt(c) : c} castShadow receiveShadow><cylinderGeometry args={[r1, r2 ?? r1, h, seg]} /></mesh>
);
export const Sp: React.FC<{ p: V3; r: number; c: string | THREE.Material; s?: V3 }> = ({ p, r, c, s }) => (
  <mesh position={p} scale={s} material={typeof c === "string" ? mt(c) : c} castShadow><sphereGeometry args={[r, 16, 12]} /></mesh>
);

const azar = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const pick = <T,>(xs: T[], i: number) => xs[Math.abs(i) % xs.length];

// ───── piezas reutilizables ─────
export const Pescado: React.FC<{ p: V3; rot?: number; esc?: number }> = ({ p, rot = 0, esc = 1 }) => (
  <group position={p} rotation={[0, rot, 0]} scale={esc}>
    <Sp p={[0, 0.045, 0]} r={1} c={mt("#C9D3DC", { rough: 0.35, metal: 0.25 })} s={[0.2, 0.05, 0.07]} />
    <Sp p={[0.03, 0.06, 0]} r={1} c={mt("#D65A4A", { rough: 0.5 })} s={[0.12, 0.025, 0.05]} />
    <mesh position={[-0.23, 0.045, 0]} rotation={[0, 0, Math.PI / 2]} material={mt("#A9B4BE")}><coneGeometry args={[0.05, 0.08, 4]} /></mesh>
    <Sp p={[0.16, 0.06, 0.035]} r={0.012} c="#111" />
  </group>
);
export const Tamal: React.FC<{ p: V3; rot?: number }> = ({ p, rot = 0 }) => (
  <group position={p} rotation={[0, rot, 0]}>
    <B p={[0, 0.05, 0]} s={[0.17, 0.1, 0.12]} c="#4E8A3A" />
    <B p={[0, 0.101, 0]} s={[0.012, 0.004, 0.125]} c="#E8DDBF" />
    <B p={[0, 0.101, 0]} s={[0.175, 0.004, 0.012]} c="#E8DDBF" />
  </group>
);
export const Disco: React.FC<{ p: V3; i: number; rot?: V3 }> = ({ p, i, rot }) => {
  const portadas = ["#E8573D", "#1D4ED8", "#F2C14E", "#2E9E6A", "#9C89B8", "#111827", "#E05D7A", "#F4A261"];
  return (
    <group position={p} rotation={rot}>
      <B p={[0, 0.15, 0]} s={[0.3, 0.3, 0.012]} c={pick(portadas, i)} />
      <Cy p={[0, 0.15 + (azar(i) - 0.5) * 0.1, 0.0065]} r1={0.06} h={0.002} c={pick(["#F8FAFC", "#111827", "#FDE68A"], i + 3)} rot={[Math.PI / 2, 0, 0]} />
    </group>
  );
};
export const Reloj: React.FC<{ p: V3; t: number; i: number; r?: number }> = ({ p, t, i, r = 0.11 }) => {
  const a = -((t + i * 7.3) * 6) * (Math.PI / 180) * 6; // segundero (1 vuelta por minuto)
  const m = -((t / 60 + i * 0.37) * Math.PI * 2) / 3;
  return (
    <group position={p}>
      <Cy p={[0, r, 0]} r1={r} h={0.035} c={pick(["#8A5634", "#C2412D", "#2F5D8A", "#E9B949", "#3D7F4E"], i)} rot={[Math.PI / 2, 0, 0]} seg={28} />
      <Cy p={[0, r, 0.019]} r1={r * 0.84} h={0.004} c="#FBF7EE" rot={[Math.PI / 2, 0, 0]} seg={28} />
      <B p={[Math.sin(m) * r * 0.25, r + Math.cos(m) * r * 0.25, 0.024]} s={[0.012, r * 0.55, 0.004]} r={[0, 0, -m]} c="#1B1B22" />
      <B p={[Math.sin(a) * r * 0.32, r + Math.cos(a) * r * 0.32, 0.026]} s={[0.006, r * 0.7, 0.003]} r={[0, 0, -a]} c="#C2412D" />
    </group>
  );
};
export const Rollo: React.FC<{ p: V3; color: string; largo?: number; rot?: V3 }> = ({ p, color, largo = 0.62, rot = [0, 0, Math.PI / 2] }) => (
  <group position={p} rotation={rot}>
    <Cy p={[0, 0, 0]} r1={0.075} h={largo} c={color} />
    <Cy p={[0, 0, 0]} r1={0.02} h={largo + 0.04} c="#C9A27A" />
  </group>
);
export const Marco: React.FC<{ p: V3; w: number; h: number; c: string; foto: string; rot?: V3 }> = ({ p, w, h, c, foto, rot }) => (
  <group position={p} rotation={rot}>
    <B p={[0, h / 2, 0]} s={[w, h, 0.03]} c={c} />
    <B p={[0, h / 2, 0.016]} s={[w * 0.78, h * 0.78, 0.004]} c={foto} />
    <Sp p={[0, h * 0.55, 0.02]} r={Math.min(w, h) * 0.14} c="#B07A52" s={[1, 1.15, 0.2]} />
  </group>
);
export const BolsaCafe: React.FC<{ p: V3; i: number }> = ({ p, i }) => (
  <group position={p}>
    <B p={[0, 0.11, 0]} s={[0.13, 0.22, 0.08]} c="#B98B5E" />
    <B p={[0, 0.12, 0.041]} s={[0.1, 0.08, 0.002]} c={pick(["#2E7D6B", "#8A2E1E", "#1B1B22"], i)} />
    <B p={[0, 0.225, 0]} s={[0.135, 0.02, 0.06]} c="#8E6A46" />
  </group>
);
export const Queso: React.FC<{ p: V3; i: number }> = ({ p, i }) => i % 2 ? (
  <Cy p={[p[0], p[1] + 0.05, p[2]]} r1={0.1} h={0.1} c="#F3E3A8" seg={22} />
) : (
  <B p={[p[0], p[1] + 0.05, p[2]]} s={[0.16, 0.1, 0.11]} c="#F7F3E6" />
);
export const Mata: React.FC<{ p: V3; i: number; marchita?: number; esc?: number }> = ({ p, i, marchita = 0, esc = 1 }) => {
  const verde = new THREE.Color(pick(["#3F8E4F", "#2F7A45", "#5AA05A"], i)).lerp(new THREE.Color("#7A5A2A"), marchita);
  return (
    <group position={p} scale={esc}>
      <Cy p={[0, 0.09, 0]} r1={0.11} r2={0.08} h={0.18} c={pick(["#C0603C", "#B5452F", "#D9A066"], i)} />
      <Sp p={[0, 0.3 - marchita * 0.08, 0]} r={0.16} c={mt("#" + verde.getHexString())} s={[1, 1 - marchita * 0.45, 1]} />
      {i % 3 === 0 && marchita < 0.5 && [0, 1, 2].map((k) => <mesh key={k} position={[Math.cos(k * 2.1) * 0.1, 0.38 + (k % 2) * 0.05, Math.sin(k * 2.1) * 0.1 + 0.05]} rotation={[0.4, k, 0]} material={mt("#D62839", { rough: 0.4 })}><coneGeometry args={[0.04, 0.07, 3]} /></mesh>)}
    </group>
  );
};
export const Camiseta: React.FC<{ p: V3; color: string; rot?: V3 }> = ({ p, color, rot }) => (
  <group position={p} rotation={rot}>
    <B p={[0, 0.02, 0]} s={[0.26, 0.04, 0.2]} c={color} />
  </group>
);
export const Arepa: React.FC<{ p: V3; tostada?: number }> = ({ p, tostada = 0 }) => (
  <Cy p={p} r1={0.07} h={0.02} c={mt("#" + new THREE.Color("#F2C14E").lerp(new THREE.Color("#B8742A"), tostada).getHexString())} seg={18} />
);
export const Bulto: React.FC<{ p: V3; c?: string; rot?: number }> = ({ p, c = "#C9B48A", rot = 0 }) => (
  <group position={p} rotation={[0, rot, 0]}>
    <Sp p={[0, 0.22, 0]} r={1} c={c} s={[0.28, 0.24, 0.2]} />
  </group>
);
export const CajaRegalo: React.FC<{ p: V3; i: number; derretido?: number }> = ({ p, i, derretido = 0 }) => (
  <group position={p}>
    <B p={[0, 0.05, 0]} s={[0.17, 0.1, 0.13]} c={pick(["#8A2E1E", "#E9C9A0", "#1B1B22", "#E05D7A"], i)} />
    <B p={[0, 0.101, 0]} s={[0.02, 0.004, 0.135]} c="#F2C14E" />
    {[0, 1, 2].map((k) => <Sp key={k} p={[-0.05 + k * 0.05, 0.115 - derretido * 0.01, 0]} r={0.02} c="#4A2A1A" s={[1 + derretido * 0.8, 1 - derretido * 0.6, 1 + derretido * 0.8]} />)}
  </group>
);

// ───── kits ─────
export type KitProps = { t: number; falla: number };
export type Kit = {
  clave: string;
  sub: string;
  /** Fondo izquierdo (donde la panadería tiene el horno), grupo en [-2.75, 0, -2.85]. */
  equipo: React.FC<KitProps>;
  /** Un objeto por casilla de la estantería del fondo (3 filas × 4). Origen = superficie de la repisa. */
  estante: (fila: number, i: number, t: number) => React.ReactNode;
  /** Un objeto por puesto de la vitrina (2 repisas × 9). Origen = superficie de la repisa. */
  vitrina: (rep: number, i: number, falla: number) => React.ReactNode;
  /** Exhibición encima del mostrador (origen = tablero del mostrador, x local −1.7..1.7). */
  mostrador: (t: number) => React.ReactNode;
  /** Luz cálida del equipo (fogón, horno, plancha) y vapor/humo. */
  luzEquipo?: { color: string; i: number; pos: V3 };
  vapor?: { pos: V3; base: number; color: string };
  particulas?: string;
};

const JUGO = ["#E8573D", "#F2A33A", "#F7C948", "#D62839", "#9BC53D"];
export const KITS: Record<string, Kit> = {
  jugos: {
    clave: "jugos", sub: "salpicón · jugos naturales",
    equipo: ({ t }) => (
      <group>
        <B p={[0, 0.45, 0]} s={[1.6, 0.9, 0.7]} c="#E9E3D3" />
        <B p={[0, 0.91, 0]} s={[1.66, 0.04, 0.74]} c="#3E8E9C" />
        {[-0.5, 0, 0.5].map((x, k) => (
          <group key={k} position={[x, 0.93, 0.05]}>
            <B p={[0, 0.06, 0]} s={[0.18, 0.12, 0.18]} c={OSCURO()} />
            <Cy p={[0, 0.27, 0]} r1={0.08} r2={0.065} h={0.3} c={mt("#DFF2F7", { rough: 0.1, transp: 0.35 })} />
            <Cy p={[0, 0.2 + 0.01 * Math.sin(t * 20 + k), 0]} r1={0.072} r2={0.066} h={0.16} c={pick(JUGO, k)} />
          </group>
        ))}
        {/* nevera de frutas */}
        <B p={[0.55, 1.6, -0.15]} s={[0.5, 1.3, 0.4]} c="#F4F1E8" />
        <B p={[0.55, 1.6, 0.06]} s={[0.4, 1.1, 0.01]} c={mt("#DFF2F7", { rough: 0.1, transp: 0.5 })} />
        {[0, 1, 2, 3].map((k) => <Sp key={k} p={[0.45 + (k % 2) * 0.2, 1.25 + Math.floor(k / 2) * 0.4, -0.1]} r={0.07} c={pick(JUGO, k + 1)} />)}
        {/* caneca de basura al lado */}
        <Cy p={[-1.05, 0.28, 0.25]} r1={0.2} r2={0.17} h={0.56} c="#2E7D6B" />
      </group>
    ),
    estante: (fila, i) => <group>{[0, 1, 2, 3, 4].map((k) => <Sp key={k} p={[-0.14 + (k % 3) * 0.13, 0.07 + Math.floor(k / 3) * 0.08, -0.04 + (k % 2) * 0.08]} r={0.065} c={pick(JUGO, i + fila + k)} />)}<B p={[0, 0.03, 0]} s={[0.5, 0.06, 0.32]} c="#B07A3E" /></group>,
    vitrina: (rep, i) => <group><Cy p={[0, 0.08, 0]} r1={0.045} r2={0.038} h={0.16} c={pick(JUGO, i + rep)} /><Cy p={[0, 0.165, 0]} r1={0.047} h={0.01} c={mt("#F8FAFC", { transp: 0.8 })} /></group>,
    mostrador: () => <group>{[0, 1, 2, 3, 4, 5].map((k) => <Sp key={k} p={[0.2 + (k % 3) * 0.16, 0.07, -0.1 + Math.floor(k / 3) * 0.16]} r={0.07} c={pick(JUGO, k)} />)}</group>,
    particulas: "#FFF4E0",
  },
  tamales: {
    clave: "tamales", sub: "tamales vallunos · por encargo",
    equipo: ({ t }) => (
      <group>
        <B p={[0, 0.4, 0]} s={[1.5, 0.8, 0.75]} c={mt("#B5452F")} />
        <B p={[0, 0.81, 0]} s={[1.55, 0.03, 0.8]} c={OSCURO()} />
        <Cy p={[-0.25, 1.15, 0.05]} r1={0.36} r2={0.33} h={0.65} c={METAL()} seg={28} />
        <Cy p={[-0.25, 1.49, 0.05]} r1={0.37} h={0.03} c={METAL()} seg={28} />
        <Sp p={[-0.25, 1.53, 0.05]} r={0.04} c={OSCURO()} />
        <Cy p={[0.45, 0.95, 0.1]} r1={0.2} h={0.25} c={METAL()} />
        {/* hojas de plátano colgando y anafe encendido */}
        <B p={[0.4, 1.85, -0.3]} s={[0.7, 0.5, 0.02]} c="#4E8A3A" r={[0, 0, 0.08 * Math.sin(t * 0.7)]} />
        <B p={[-0.25, 0.83, 0.05]} s={[0.5, 0.02, 0.5]} c={mt("#FF7A2A", { emis: "#FF6A1A", emisI: 0.8 + 0.2 * Math.sin(t * 9) })} />
      </group>
    ),
    estante: (fila, i) => <group>{[0, 1, 2].map((k) => <B key={k} p={[-0.15 + k * 0.15, 0.04 + (k % 2) * 0.02, 0]} s={[0.14, 0.08 + (k % 2) * 0.04, 0.28]} c={pick(["#4E8A3A", "#5C9A42", "#3F7A32"], k + i + fila)} />)}</group>,
    vitrina: (rep, i) => <Tamal p={[0, 0, 0]} rot={i * 0.7 + rep} />,
    mostrador: () => <group>{[0, 1, 2, 3, 4].map((k) => <Tamal key={k} p={[0.25 + (k % 3) * 0.19, (k > 2 ? 0.1 : 0), -0.08 + (k > 2 ? 0.08 : 0)]} rot={k} />)}</group>,
    luzEquipo: { color: "#FF8A3A", i: 2.2, pos: [-0.25, 0.9, 0.6] },
    vapor: { pos: [-0.25, 1.55, 0.05], base: 0.35, color: "#E8E4DE" },
    particulas: "#FFE6C4",
  },
  discos: {
    clave: "discos", sub: "salsa · vinilos · desde 1985",
    equipo: ({ t }) => (
      <group>
        <B p={[0, 0.45, 0]} s={[1.5, 0.9, 0.7]} c="#1B1B22" />
        <B p={[0, 0.91, 0]} s={[1.55, 0.03, 0.72]} c={mt("#8A5634")} />
        {[-0.35, 0.35].map((x, k) => (
          <group key={k} position={[x, 0.93, 0.02]}>
            <B p={[0, 0.03, 0]} s={[0.5, 0.06, 0.42]} c={OSCURO()} />
            <group position={[0, 0.07, 0]} rotation={[0, t * 3.5 + k, 0]}>
              <Cy p={[0, 0, 0]} r1={0.17} h={0.008} c="#0B0B0E" seg={32} />
              <Cy p={[0, 0.005, 0]} r1={0.05} h={0.004} c={k ? "#E8573D" : "#F2C14E"} />
            </group>
          </group>
        ))}
        {[-0.95, 0.95].map((x, k) => (
          <group key={k} position={[x * 0.85, 0, -0.1]}>
            <B p={[0, 0.65, 0]} s={[0.4, 1.3, 0.38]} c="#24262C" />
            <Cy p={[0, 0.45, 0.2]} r1={0.13} h={0.02} c="#3B3A4A" rot={[Math.PI / 2, 0, 0]} />
            <Cy p={[0, 0.95, 0.2]} r1={0.07} h={0.02} c="#3B3A4A" rot={[Math.PI / 2, 0, 0]} />
          </group>
        ))}
      </group>
    ),
    estante: (fila, i) => <group>{[0, 1, 2].map((k) => <Disco key={k} i={fila * 5 + i * 3 + k} p={[-0.14 + k * 0.14, 0, 0.02 - k * 0.04]} rot={[-0.08, 0, 0]} />)}</group>,
    vitrina: (rep, i) => <group rotation={[-1.2, 0, 0]} scale={0.55}><Disco i={i + rep * 9} p={[0, 0, 0]} /></group>,
    mostrador: () => <group>{[0, 1, 2, 3].map((k) => <Disco key={k} i={k + 11} p={[0.2 + k * 0.08, 0.005 + k * 0.004, 0]} rot={[-Math.PI / 2, 0, 0.3 * k]} />)}</group>,
    particulas: "#FFD9A0",
  },
  relojeria: {
    clave: "relojeria", sub: "reparación de relojes · desde 1979",
    equipo: ({ t }) => (
      <group>
        <B p={[0, 0.42, 0]} s={[1.5, 0.84, 0.7]} c={mt("#7A4426")} />
        <B p={[0, 0.85, 0]} s={[1.55, 0.03, 0.74]} c="#2F5D8A" />
        <Cy p={[0.4, 1.15, -0.1]} r1={0.015} h={0.6} c={METAL()} rot={[0, 0, 0.3]} />
        <mesh position={[0.3, 1.42, 0.02]} rotation={[0.3, 0, 0.5]} material={mt("#2E7D6B")}><coneGeometry args={[0.13, 0.15, 18, 1, true]} /></mesh>
        <pointLight position={[0.28, 1.3, 0.05]} color="#FFE3A3" intensity={1.4} distance={1.4} decay={2} />
        <Cy p={[-0.1, 0.95, 0.1]} r1={0.09} h={0.012} c={mt("#DFF2F7", { rough: 0.1, transp: 0.4 })} rot={[0.4, 0, 0]} />
        {[0, 1, 2, 3].map((k) => <Reloj key={k} t={t} i={k + 20} r={0.045} p={[-0.55 + k * 0.17, 0.87, 0.1]} />)}
        <Reloj t={t} i={33} r={0.22} p={[0, 1.6, -0.3]} />
      </group>
    ),
    estante: (fila, i, t) => <Reloj t={t} i={fila * 4 + i} r={0.1 + ((fila + i) % 3) * 0.02} p={[0, 0, 0]} />,
    vitrina: (rep, i) => <group><Cy p={[0, 0.02, 0]} r1={0.04} h={0.03} c={pick(["#E9B949", "#C9D3DC", "#1B1B22"], i + rep)} seg={18} /><B p={[0, 0.006, 0]} s={[0.022, 0.01, 0.16]} c={pick(["#5B4636", "#1B1B22"], i)} /></group>,
    mostrador: () => <group>{[0, 1, 2].map((k) => <B key={k} p={[0.25 + k * 0.2, 0.015, 0]} s={[0.12, 0.03, 0.18]} c={mt("#2F5D8A")} />)}</group>,
    particulas: "#FFE6C4",
  },
  pescaderia: {
    clave: "pescaderia", sub: "pescado fresco del Pacífico",
    equipo: () => (
      <group>
        <B p={[0, 0.42, 0]} s={[1.55, 0.84, 0.75]} c={METAL()} />
        <B p={[0, 0.88, 0]} s={[1.45, 0.08, 0.65]} c={mt("#EAF4F8", { rough: 0.3 })} />
        {[0, 1, 2, 3, 4].map((k) => <Pescado key={k} p={[-0.55 + k * 0.27, 0.92, -0.1 + (k % 2) * 0.18]} rot={0.3 * (k % 2 ? 1 : -1)} esc={1.2} />)}
        <Cy p={[0.65, 1.2, -0.25]} r1={0.02} h={0.6} c={METAL()} />
        <B p={[-0.9, 0.3, 0.2]} s={[0.3, 0.6, 0.3]} c="#F4F1E8" />
      </group>
    ),
    estante: (fila, i) => fila === 0 ? <group><B p={[0, 0.14, 0]} s={[0.5, 0.28, 0.34]} c="#F7F7F2" /><B p={[0, 0.285, 0]} s={[0.52, 0.02, 0.36]} c="#3E8E9C" /></group> : <group><Cy p={[-0.1, 0.12, 0]} r1={0.11} r2={0.09} h={0.24} c={pick(["#1D4ED8", "#E8573D", "#F2C14E"], i + fila)} /><Cy p={[0.15, 0.1, 0]} r1={0.08} h={0.2} c="#F4F1E8" /></group>,
    vitrina: (rep, i) => rep === 0 ? <B p={[0, 0.03, 0]} s={[0.2, 0.06, 0.6]} c={mt("#EAF4F8", { rough: 0.3 })} /> : <Pescado p={[0, 0, 0]} rot={Math.PI / 2 + (i % 2) * 0.2} esc={0.7} />,
    mostrador: () => <group><B p={[0.5, 0.03, 0]} s={[0.8, 0.06, 0.45]} c={mt("#EAF4F8", { rough: 0.3 })} />{[0, 1, 2].map((k) => <Pescado key={k} p={[0.3 + k * 0.2, 0.06, 0]} rot={Math.PI / 2} esc={0.8} />)}</group>,
    particulas: "#E0F2FE",
  },
  estampados: {
    clave: "estampados", sub: "estampados · camisetas · gorras",
    equipo: ({ falla }) => (
      <group>
        <B p={[0, 0.42, 0]} s={[1.5, 0.84, 0.72]} c="#3B3A4A" />
        <B p={[0, 0.86, 0]} s={[1.55, 0.03, 0.75]} c="#E9B949" />
        <B p={[-0.15, 0.95, 0.05]} s={[0.55, 0.12, 0.45]} c={OSCURO()} />
        <B p={[-0.15, 1.02, 0.05]} s={[0.5, 0.02, 0.4]} c="#F8FAFC" />
        <B p={[-0.15, 1.28 - falla * 0.12, 0.05]} s={[0.55, 0.08, 0.45]} c={METAL()} />
        <Cy p={[-0.15, 1.5, -0.15]} r1={0.03} h={0.45} c={OSCURO()} />
        <B p={[-0.15, 1.72, -0.05]} s={[0.04, 0.04, 0.4]} c={OSCURO()} />
        <B p={[0.5, 1.0, 0]} s={[0.32, 0.25, 0.28]} c="#E8573D" />
        {[0, 1, 2].map((k) => <Camiseta key={k} p={[0.5, 1.13 + k * 0.045, 0]} color={pick(["#F8FAFC", "#1D4ED8", "#F2C14E"], k)} />)}
      </group>
    ),
    estante: (fila, i) => <group>{[0, 1, 2, 3].map((k) => <Camiseta key={k} p={[0, k * 0.045, 0]} color={pick(["#F8FAFC", "#1D4ED8", "#E8573D", "#2E9E6A", "#111827", "#F2C14E", "#E05D7A"], fila * 3 + i + k)} />)}</group>,
    vitrina: (rep, i) => <group rotation={[0, 0.2 * (i % 2), 0]}><B p={[0, 0.06, 0]} s={[0.12, 0.12, 0.12]} c={pick(["#F8FAFC", "#111827", "#E8573D"], i + rep)} /><B p={[0, 0.125, 0.04]} s={[0.12, 0.01, 0.06]} c={pick(["#F8FAFC", "#111827", "#E8573D"], i + rep + 1)} /></group>,
    mostrador: () => <group>{[0, 1, 2].map((k) => <Camiseta key={k} p={[0.4, k * 0.045, 0]} color={pick(["#F2C14E", "#F8FAFC", "#1D4ED8"], k)} />)}</group>,
    particulas: "#FFF4E0",
  },
  quesos: {
    clave: "quesos", sub: "quesos · cuajada · quesillo",
    equipo: () => (
      <group>
        <B p={[0, 1.0, -0.05]} s={[1.3, 2.0, 0.65]} c="#F4F1E8" />
        <B p={[0, 1.05, 0.28]} s={[1.1, 1.6, 0.02]} c={mt("#DFF2F7", { rough: 0.1, transp: 0.35 })} />
        {[0, 1, 2].map((f) => <group key={f}><B p={[0, 0.55 + f * 0.5, 0]} s={[1.1, 0.02, 0.5]} c={mt("#C9D3DC", { rough: 0.6, metal: 0.2 })} />{[0, 1, 2, 3].map((k) => <Queso key={k} i={k + f} p={[-0.4 + k * 0.27, 0.56 + f * 0.5, 0.02]} />)}</group>)}
        <B p={[0, 1.95, 0.3]} s={[1.2, 0.18, 0.04]} c="#2E7D6B" />
      </group>
    ),
    estante: (fila, i) => <group>{[0, 1].map((k) => <Queso key={k} i={i + k + fila} p={[-0.11 + k * 0.22, 0, 0]} />)}</group>,
    vitrina: (rep, i) => <Queso i={i + rep} p={[0, 0, 0]} />,
    mostrador: () => <group><B p={[0.45, 0.04, 0]} s={[0.4, 0.08, 0.28]} c="#F7F3E6" /><B p={[0.45, 0.005, 0]} s={[0.55, 0.01, 0.38]} c="#8A5634" /></group>,
    particulas: "#FFF4E0",
  },
  lechona: {
    clave: "lechona", sub: "lechona tolimense · por encargo",
    equipo: ({ t }) => (
      <group>
        <B p={[0, 0.75, -0.05]} s={[1.5, 1.5, 0.7]} c={METAL()} />
        <B p={[0, 0.85, 0.31]} s={[1.1, 0.8, 0.02]} c={OSCURO()} />
        <B p={[0, 0.85, 0.325]} s={[0.8, 0.5, 0.01]} c={mt("#FF9A4A", { emis: "#FF7A2A", emisI: 0.9 + 0.1 * Math.sin(t * 6) })} />
        <B p={[0, 1.3, 0.33]} s={[1.0, 0.04, 0.05]} c={OSCURO()} />
        <Cy p={[0.6, 1.62, -0.1]} r1={0.08} h={0.25} c={METAL()} />
      </group>
    ),
    estante: (fila, i) => <group><Cy p={[-0.1, 0.09, 0]} r1={0.16} r2={0.14} h={0.18} c={pick(["#B5452F", "#8E979F", "#2E7D6B"], i + fila)} /><Cy p={[0.16, 0.01, 0]} r1={0.12} h={0.02} c="#F4F1E8" /></group>,
    vitrina: (rep, i) => rep === 0 ? <Cy p={[0, 0.02, 0]} r1={0.08} h={0.04} c="#F4F1E8" /> : (i === 4 ? null : <group><Cy p={[0, 0.02, 0]} r1={0.08} h={0.02} c="#F4F1E8" /><Sp p={[0, 0.05, 0]} r={0.05} c="#C9853F" s={[1, 0.5, 1]} /></group>),
    mostrador: () => <group><B p={[0.45, 0.01, 0]} s={[0.8, 0.02, 0.45]} c={METAL()} /><Sp p={[0.45, 0.1, 0]} r={1} c={mt("#B9733A", { rough: 0.55 })} s={[0.34, 0.12, 0.16]} /><Sp p={[0.82, 0.12, 0]} r={0.09} c={mt("#B9733A", { rough: 0.55 })} /></group>,
    luzEquipo: { color: "#FF8A3A", i: 2.0, pos: [0, 0.9, 0.9] },
    particulas: "#FFE6C4",
  },
  telas: {
    clave: "telas", sub: "telas · satines · encajes",
    equipo: () => (
      <group>
        <B p={[0.1, 0.42, 0]} s={[1.6, 0.84, 0.75]} c={mt("#8A5634")} />
        <B p={[0.1, 0.85, 0]} s={[1.6, 0.02, 0.75]} c="#F2E6D2" />
        <B p={[0.1, 0.865, 0.1]} s={[1.2, 0.01, 0.45]} c="#2F6DB5" />
        <B p={[0.1, 0.875, 0.35]} s={[1.5, 0.006, 0.04]} c="#F2C14E" />
        <Rollo p={[-0.55, 0.95, -0.15]} color="#2F6DB5" largo={0.7} rot={[0, 0, Math.PI / 2]} />
        <Cy p={[0.6, 0.9, 0.15]} r1={0.04} h={0.06} c="#F2C14E" />
      </group>
    ),
    estante: (fila, i) => <group>{[0, 1].map((k) => <Rollo key={k} p={[0, 0.08 + k * 0.15, 0.06 - k * 0.12]} largo={0.62} color={pick(["#D62839", "#2F6DB5", "#F2C14E", "#2E9E6A", "#9C89B8", "#F4A261", "#111827", "#F8FAFC", "#E05D7A"], fila * 4 + i * 2 + k)} rot={[0, Math.PI / 2, Math.PI / 2]} />)}</group>,
    vitrina: (rep, i) => <Rollo p={[0, 0.08, 0]} largo={0.16} color={pick(["#D62839", "#2F6DB5", "#F2C14E", "#2E9E6A", "#9C89B8"], i + rep)} rot={[0, 0, 0]} />,
    mostrador: () => <group><Rollo p={[0.45, 0.08, 0]} color="#9C89B8" largo={0.7} /></group>,
    particulas: "#FFF4E0",
  },
  marcos: {
    clave: "marcos", sub: "marquetería · fotos · espejos",
    equipo: () => (
      <group>
        <B p={[0, 0.42, 0]} s={[1.55, 0.84, 0.75]} c={mt("#7A4426")} />
        <B p={[0, 0.85, 0]} s={[1.6, 0.03, 0.78]} c="#C98B55" />
        <B p={[-0.35, 1.0, 0]} s={[0.4, 0.26, 0.4]} c="#2F5D8A" />
        <B p={[-0.35, 1.2, 0.05]} s={[0.04, 0.24, 0.3]} c={METAL()} r={[0, 0, 0.4]} />
        {[0, 1, 2, 3].map((k) => <B key={k} p={[0.4, 0.89 + k * 0.035, -0.1 + k * 0.03]} s={[0.8, 0.03, 0.05]} c={pick(["#C2412D", "#1B1B22", "#E9B949", "#8A5634"], k)} />)}
      </group>
    ),
    estante: (fila, i) => <Marco p={[0, 0, 0.05]} w={0.3 + ((i + fila) % 3) * 0.06} h={0.34 + ((i * 2 + fila) % 2) * 0.08} c={pick(["#C2412D", "#1B1B22", "#E9B949", "#8A5634", "#F8FAFC"], fila * 4 + i)} foto={pick(["#9FC5E8", "#F4C98E", "#BFDDCB", "#E6B28C"], i + fila)} rot={[-0.1, 0, 0]} />,
    vitrina: (rep, i) => <B p={[0, 0.02, 0]} s={[0.04, 0.04, 0.5]} c={pick(["#C2412D", "#1B1B22", "#E9B949", "#8A5634", "#F8FAFC"], i + rep)} />,
    mostrador: () => <Marco p={[0.45, 0, -0.05]} w={0.4} h={0.32} c="#8A5634" foto="#F4C98E" rot={[-0.2, 0, 0]} />,
    particulas: "#FFF4E0",
  },
  cafe: {
    clave: "cafe", sub: "café de origen · tostado aquí",
    equipo: ({ t }) => (
      <group>
        <B p={[0, 0.35, 0]} s={[1.0, 0.7, 0.6]} c={OSCURO()} />
        <Cy p={[0, 0.92, 0]} r1={0.3} h={0.75} c={mt("#5B3A22", { rough: 0.5, metal: 0.3 })} rot={[0, 0, Math.PI / 2]} seg={28} />
        <Cy p={[0.39, 0.92, 0]} r1={0.24} h={0.04} c={METAL()} rot={[0, 0, Math.PI / 2]} />
        <mesh position={[-0.1, 1.42, 0]} material={METAL()}><coneGeometry args={[0.2, 0.3, 18]} /></mesh>
        <Cy p={[0.75, 0.45, 0.1]} r1={0.32} h={0.12} c={METAL()} />
        <Cy p={[0.75, 0.52, 0.1]} r1={0.29} h={0.03} c="#4A2A1A" />
        <B p={[0.75, 0.56, 0.1]} s={[0.5, 0.02, 0.03]} c={METAL()} r={[0, t * 1.5, 0]} />
        <Bulto p={[-0.75, 0, 0.25]} c="#C9B48A" rot={0.3} />
        <Bulto p={[-0.62, 0.38, 0.2]} c="#BCA57A" rot={-0.2} />
      </group>
    ),
    estante: (fila, i) => <group>{[0, 1, 2].map((k) => <BolsaCafe key={k} i={k + i + fila} p={[-0.16 + k * 0.16, 0, 0]} />)}</group>,
    vitrina: (rep, i) => <group><Cy p={[0, 0.07, 0]} r1={0.05} h={0.14} c={mt("#DFF2F7", { rough: 0.1, transp: 0.4 })} /><Cy p={[0, 0.05, 0]} r1={0.045} h={0.1} c={pick(["#4A2A1A", "#6B4A33", "#3A2216"], i + rep)} /></group>,
    mostrador: () => <group>{[0, 1, 2].map((k) => <BolsaCafe key={k} i={k} p={[0.25 + k * 0.17, 0, 0]} />)}</group>,
    luzEquipo: { color: "#FFB36B", i: 1.2, pos: [0, 1.0, 0.6] },
    vapor: { pos: [-0.1, 1.6, 0], base: 0.2, color: "#9A8F86" },
    particulas: "#FFE6C4",
  },
  chocolates: {
    clave: "chocolates", sub: "bombones artesanales",
    equipo: () => (
      <group>
        <B p={[0, 0.42, 0]} s={[1.5, 0.84, 0.72]} c={mt("#8A5634")} />
        <B p={[0, 0.86, 0]} s={[1.55, 0.04, 0.75]} c={mt("#E9E6E1", { rough: 0.35 })} />
        <Cy p={[-0.35, 1.0, 0]} r1={0.2} h={0.22} c={METAL()} />
        <Cy p={[-0.35, 1.1, 0]} r1={0.18} h={0.02} c="#4A2A1A" />
        <B p={[0.35, 0.89, 0.05]} s={[0.5, 0.02, 0.35]} c="#4A2A1A" />
        {[0, 1, 2, 3, 4, 5].map((k) => <Sp key={k} p={[0.17 + (k % 3) * 0.18, 0.91, -0.05 + Math.floor(k / 3) * 0.18]} r={0.03} c="#3A2216" />)}
      </group>
    ),
    estante: (fila, i) => <group>{[0, 1].map((k) => <CajaRegalo key={k} i={i + k + fila} p={[-0.1 + k * 0.2, k * 0.0, 0]} />)}</group>,
    vitrina: (rep, i, falla) => <CajaRegalo i={i + rep * 2} p={[0, 0, 0]} derretido={falla} />,
    mostrador: () => <group>{[0, 1].map((k) => <CajaRegalo key={k} i={k + 3} p={[0.35 + k * 0.22, 0, 0]} />)}</group>,
    particulas: "#FFE6C4",
  },
  panalera: {
    clave: "panalera", sub: "pañales · teteros · ropa de bebé",
    equipo: () => (
      <group>
        <B p={[0, 0.42, 0]} s={[1.2, 0.84, 0.6]} c="#F4F1E8" />
        <B p={[-0.2, 0.86, 0]} s={[0.6, 0.06, 0.45]} c={mt("#DCEFF5", { rough: 0.3 })} />
        <Cy p={[-0.2, 1.0, -0.15]} r1={0.02} h={0.25} c={METAL()} />
        <B p={[-0.2, 1.1, -0.07]} s={[0.03, 0.03, 0.18]} c={METAL()} />
        <B p={[0.35, 0.9, 0.0]} s={[0.45, 0.08, 0.5]} c="#9FC5E8" />
        <B p={[0, 1.6, -0.25]} s={[0.5, 0.6, 0.03]} c={mt("#DFF2F7", { rough: 0.05, metal: 0.4 })} />
      </group>
    ),
    estante: (fila, i) => <B p={[0, 0.15, 0]} s={[0.5, 0.3, 0.3]} c={pick(["#9FC5E8", "#F4C2D7", "#BFE3C0", "#FDE68A"], fila + i)} />,
    vitrina: (rep, i) => <group><Cy p={[0, 0.06, 0]} r1={0.03} h={0.12} c={mt("#F8FAFC", { transp: 0.85 })} /><Cy p={[0, 0.135, 0]} r1={0.02} r2={0.03} h={0.03} c={pick(["#9FC5E8", "#F4C2D7", "#FDE68A"], i + rep)} /></group>,
    mostrador: () => <group><B p={[0.45, 0.06, 0]} s={[0.35, 0.12, 0.25]} c="#F4C2D7" /><B p={[0.75, 0.05, 0]} s={[0.2, 0.1, 0.2]} c="#9FC5E8" /></group>,
    particulas: "#FFF4E0",
  },
  arepas: {
    clave: "arepas", sub: "arepas de choclo · desde las 5 a.m.",
    equipo: ({ t }) => (
      <group>
        <B p={[0, 0.42, 0]} s={[1.5, 0.84, 0.7]} c={mt("#B5452F")} />
        <B p={[-0.15, 0.88, 0.02]} s={[1.0, 0.06, 0.6]} c={OSCURO()} />
        {[0, 1, 2, 3, 4, 5].map((k) => <Arepa key={k} p={[-0.5 + (k % 3) * 0.33, 0.92, -0.12 + Math.floor(k / 3) * 0.26]} tostada={0.25 + 0.1 * (k % 2)} />)}
        <B p={[-0.15, 0.86, 0.02]} s={[1.0, 0.02, 0.6]} c={mt("#FF7A2A", { emis: "#FF6A1A", emisI: 0.5 + 0.15 * Math.sin(t * 7) })} />
        <group position={[0.6, 0.86, -0.1]}>
          <Cy p={[0, 0.12, 0]} r1={0.08} h={0.24} c={METAL()} />
          <mesh position={[0, 0.33, 0]} material={METAL()}><coneGeometry args={[0.14, 0.18, 16]} /></mesh>
        </group>
      </group>
    ),
    estante: (fila, i) => fila === 0 ? <Bulto p={[0, 0, 0]} c="#E9D9A6" rot={i} /> : <group>{[0, 1, 2].map((k) => <Sp key={k} p={[-0.12 + k * 0.12, 0.05, 0]} r={1} c="#F2C14E" s={[0.04, 0.04, 0.12]} />)}</group>,
    vitrina: (rep, i) => <group>{[0, 1].map((k) => <Arepa key={k} p={[0, 0.012 + k * 0.022, 0]} tostada={0.3} />)}</group>,
    mostrador: () => <group>{[0, 1, 2, 3].map((k) => <Arepa key={k} p={[0.4, 0.012 + k * 0.022, 0]} tostada={0.3} />)}<B p={[0.4, 0.002, 0]} s={[0.3, 0.004, 0.3]} c="#F4F1E8" /></group>,
    luzEquipo: { color: "#FF8A3A", i: 1.6, pos: [-0.15, 1.0, 0.6] },
    vapor: { pos: [-0.15, 0.95, 0.02], base: 0.25, color: "#E8E4DE" },
    particulas: "#FFE6C4",
  },
  vivero: {
    clave: "vivero", sub: "matas · materas · abonos",
    equipo: () => (
      <group>
        <B p={[0, 0.42, 0]} s={[1.5, 0.84, 0.7]} c={mt("#7A4426")} />
        <B p={[0, 0.86, 0]} s={[1.55, 0.03, 0.74]} c="#6B4A33" />
        <Mata p={[-0.45, 0.87, 0]} i={0} />
        <Cy p={[0.15, 0.95, 0.05]} r1={0.12} r2={0.09} h={0.16} c="#C0603C" />
        <Cy p={[0.15, 1.02, 0.05]} r1={0.11} h={0.02} c="#3A2416" />
        <Bulto p={[0.55, 0.87, -0.1]} c="#5B3A22" rot={0.4} />
        <Bulto p={[-0.85, 0, 0.3]} c="#5B3A22" rot={0.1} />
        <Mata p={[0.9, 0, 0.3]} i={3} esc={1.5} />
      </group>
    ),
    estante: (fila, i) => <Mata p={[0, 0, 0]} i={fila * 4 + i} esc={0.9} />,
    vitrina: (rep, i) => <Mata p={[0, 0, 0]} i={i + rep} esc={0.45} />,
    mostrador: () => <group><Mata p={[0.4, 0, 0]} i={6} esc={0.8} /><Mata p={[0.75, 0, 0.05]} i={3} esc={0.6} /></group>,
    particulas: "#F0FFF0",
  },
};

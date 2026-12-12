// Set 3D de la panadería de barrio (receta desde cero: geometría simple + texturas de canvas).
// Zonas: calle/fachada (z 4..10), entrada (z ~4), mostrador y vitrina (z ~-0.6), horno (fondo izq.),
// estantería de pan (fondo), puerta a la trastienda (fondo der.). Unidades en metros, piso en y = 0.
// Estilo: colorido y cálido, estilizado (no fotorrealista), coherente con los personajes 2D.
import React, { useMemo } from "react";
import * as THREE from "three";
import { mulberry32 } from "../comun3d";
import { RecetaSet, recetaSet } from "./receta";
import { texBaldosa, texCielo, texHaz, texLadrillo, texLetrero, texMadera, texPared, texRadial, texToldo } from "./texturas";

export type Hora = "madrugada" | "manana" | "dia" | "tarde" | "noche";

/** Zonas del set con un punto de interés (para el storyboard y la cámara). */
export const ZONAS = {
  calle: { centro: [0, 1.4, 7.5], desc: "Calle y fachada desde la acera de enfrente" },
  entrada: { centro: [0, 1.3, 4], desc: "Puerta de la panadería" },
  mostrador: { centro: [-0.8, 1.2, -0.6], desc: "Mostrador con caja" },
  vitrina: { centro: [2.1, 0.9, -0.6], desc: "Vitrina de vidrio con el pan del día" },
  horno: { centro: [-2.7, 0.9, -2.9], desc: "Horno de ladrillo al fondo" },
  estanteria: { centro: [0.8, 1.6, -3.4], desc: "Estantería de canastos con pan" },
  trastienda: { centro: [3.2, 1.1, -3.4], desc: "Puerta a la trastienda" },
} as const;
export type Zona = keyof typeof ZONAS;

export const PALETA_HORA: Record<Hora, { cielo: [string, string]; niebla: string; sol: string; solI: number; amb: string; ambI: number; lamparaI: number }> = {
  madrugada: { cielo: ["#1B2550", "#6A6FA8"], niebla: "#3A3D66", sol: "#9DB4FF", solI: 0.45, amb: "#7380C0", ambI: 0.35, lamparaI: 4.2 },
  manana: { cielo: ["#8EC5E8", "#F7D9B5"], niebla: "#E9D3BA", sol: "#FFE2B8", solI: 2.2, amb: "#BFD6EA", ambI: 0.55, lamparaI: 2.2 },
  dia: { cielo: ["#6FB4E6", "#E9F2F7"], niebla: "#DCC9B6", sol: "#FFF1D6", solI: 2.6, amb: "#C9DDEE", ambI: 0.65, lamparaI: 1.6 },
  tarde: { cielo: ["#5C6FA8", "#F2A66B"], niebla: "#C99A7A", sol: "#FFB36B", solI: 2.3, amb: "#A6A7C9", ambI: 0.45, lamparaI: 3 },
  noche: { cielo: ["#0B1430", "#263760"], niebla: "#1B2240", sol: "#7F9BE0", solI: 0.5, amb: "#5A6AA8", ambI: 0.3, lamparaI: 5 },
};

const mat = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...o });

// ── Panes (de la receta del nicho: pandebono, pan aliñado, mogolla, croissant, pan de bono) ──
const PANES = [
  { tipo: "bola", color: "#D99A4E", esc: [0.075, 0.06, 0.075] },   // pandebono
  { tipo: "largo", color: "#C9853F", esc: [0.16, 0.06, 0.07] },    // pan aliñado
  { tipo: "bola", color: "#B9733A", esc: [0.09, 0.055, 0.09] },    // mogolla
  { tipo: "rosca", color: "#E0A85C", esc: [0.08, 0.03, 0.08] },    // rosca
  { tipo: "bola", color: "#F0D29A", esc: [0.07, 0.05, 0.07] },     // almojábana
];

export const Pan: React.FC<{ i: number; pos: [number, number, number]; rot?: number; quemado?: number }> = ({ i, pos, rot = 0, quemado = 0 }) => {
  const p = PANES[i % PANES.length];
  const color = useMemo(() => new THREE.Color(p.color).lerp(new THREE.Color("#2A1408"), quemado), [p.color, quemado]);
  const m = useMemo(() => mat({ color, roughness: 0.7 }), [color]);
  if (p.tipo === "rosca") return <mesh position={pos} rotation={[Math.PI / 2, 0, rot]} material={m} castShadow><torusGeometry args={[p.esc[0], p.esc[1], 10, 20]} /></mesh>;
  if (p.tipo === "largo") return <mesh position={pos} rotation={[0, rot, Math.PI / 2]} scale={[1, 1, 1]} material={m} castShadow><capsuleGeometry args={[p.esc[1], p.esc[0], 6, 12]} /></mesh>;
  return <mesh position={pos} scale={p.esc as any} material={m} castShadow><sphereGeometry args={[1, 18, 12]} /></mesh>;
};

const Caja: React.FC<{ pos: [number, number, number]; tam: [number, number, number]; m: THREE.Material; rot?: [number, number, number]; sombra?: boolean }> = ({ pos, tam, m, rot, sombra = true }) => (
  <mesh position={pos} rotation={rot} material={m} castShadow={sombra} receiveShadow><boxGeometry args={tam} /></mesh>
);

/** Haz de luz con volumen (cono aditivo, sin escribir profundidad). */
export const Haz: React.FC<{ desde: [number, number, number]; hacia: [number, number, number]; ancho: number; color: string; opacidad: number }> = ({ desde, hacia, ancho, color, opacidad }) => {
  const { pos, quat, largo } = useMemo(() => {
    const a = new THREE.Vector3(...desde), b = new THREE.Vector3(...hacia);
    const d = b.clone().sub(a);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.clone().normalize());
    return { pos: a.clone().add(d.multiplyScalar(0.5)), quat: q, largo: b.distanceTo(a) };
  }, [desde, hacia]);
  const m = useMemo(() => new THREE.MeshBasicMaterial({ color, map: texHaz(), transparent: true, opacity: opacidad, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }), [color, opacidad]);
  return <mesh position={pos} quaternion={quat} material={m}><cylinderGeometry args={[ancho * 0.35, ancho, largo, 24, 1, true]} /></mesh>;
};

/** Partículas deterministas (polvo, harina, vapor). Se mueven con t, sin bucles: cada una tiene su propia trayectoria. */
export const Particulas: React.FC<{ t: number; n: number; caja: [number, number, number, number, number, number]; color: string; tam: number; sube?: number; semilla: number; opacidad?: number }> = ({ t, n, caja, color, tam, sube = 0.03, semilla, opacidad = 0.7 }) => {
  const base = useMemo(() => {
    const r = mulberry32(semilla);
    return Array.from({ length: n }, () => [r(), r(), r(), r() * 6.28, 0.5 + r()]);
  }, [n, semilla]);
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const [x0, y0, z0, x1, y1, z1] = caja;
  const pos = new Float32Array(n * 3);
  base.forEach(([a, b, c, f, v], i) => {
    const h = (b * (y1 - y0) + t * sube * v) % (y1 - y0);
    pos[i * 3] = x0 + a * (x1 - x0) + Math.sin(t * 0.6 * v + f) * 0.08;
    pos[i * 3 + 1] = y0 + h;
    pos[i * 3 + 2] = z0 + c * (z1 - z0) + Math.cos(t * 0.5 * v + f) * 0.06;
  });
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const m = useMemo(() => new THREE.PointsMaterial({ color, size: tam, map: texRadial("p", "rgba(255,255,255,1)"), transparent: true, opacity: opacidad, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }), [color, tam, opacidad]);
  return <points geometry={geo} material={m} />;
};


/** Humo visible (mezcla normal, no aditiva): bocanadas que nacen en `desde`, suben, crecen y se desvanecen.
 *  Cada bocanada tiene su propio ciclo calculado con t (no hay bucle visible: fase y vida distintas). */
export const Humo: React.FC<{ t: number; desde: [number, number, number]; fuerza: number; semilla: number; color?: string; n?: number }> = ({ t, desde, fuerza, semilla, color = "#5E5754", n = 34 }) => {
  const base = useMemo(() => { const r = mulberry32(semilla); return Array.from({ length: n }, () => [r(), r(), r(), 2.4 + r() * 1.6]); }, [n, semilla]);
  const mats = useMemo(() => base.map(() => new THREE.SpriteMaterial({ map: texRadial("humo", "rgba(255,255,255,1)"), color, transparent: true, depthWrite: false, opacity: 0 })), [base, color]);
  if (fuerza <= 0.01) return null;
  return (
    <group position={desde}>
      {base.map(([a, b, c, vida], i) => {
        const fase = ((t + a * vida) % vida) / vida; // 0..1 de la vida de esta bocanada
        const y = fase * 2.4 * (0.8 + b * 0.4);
        const x = Math.sin(t * 0.7 + i) * 0.15 * fase + (c - 0.5) * 0.3 * fase;
        const z = 0.15 + fase * 0.6;
        const s = 0.35 + fase * 1.6;
        mats[i].opacity = fuerza * 0.85 * Math.sin(Math.PI * Math.min(1, fase * 1.15)) ;
        mats[i].rotation = a * 6 + t * 0.3;
        return <sprite key={i} position={[x, y, z]} scale={[s, s, s]} material={mats[i]} />;
      })}
    </group>
  );
};

export type EstadoSet = {
  t: number;
  hora: Hora;
  /** 0..1: el horno echa humo y el pan sale quemado (beat de la lucha). */
  hornoQuemado?: number;
  /** Cuántos panes hay en la vitrina (0..1): vacía en la lucha, llena al final. */
  vitrinaLlena?: number;
  /** Clientes en fila afuera (al final). */
  fila?: number;
  /** Letrero de la fachada. */
  nombre?: string;
  /** Receta de colores del local (si no viene, sale de la semilla). */
  receta?: RecetaSet;
  /** Interruptores para medir el costo de cada efecto. */
  efectos?: { particulas?: boolean; sombras?: boolean; humo?: boolean; post?: boolean };
};

/** Muro frontal del horno: 1,6 × 1,3 m, 0,55 m de fondo, con el arco de la boca calado. */
const geoMuroHorno = (() => {
  const sh = new THREE.Shape();
  sh.moveTo(-0.8, 0); sh.lineTo(0.8, 0); sh.lineTo(0.8, 1.3); sh.lineTo(-0.8, 1.3); sh.lineTo(-0.8, 0);
  const boca = new THREE.Path();
  boca.moveTo(-0.38, 0.6); boca.lineTo(-0.38, 0.86); boca.absarc(0, 0.86, 0.38, Math.PI, 0, true); boca.lineTo(0.38, 0.6); boca.lineTo(-0.38, 0.6);
  sh.holes.push(boca);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.55, bevelEnabled: false, curveSegments: 20 });
  return geo;
})();

export const SetPanaderia: React.FC<{ e: EstadoSet; semilla: number }> = ({ e, semilla }) => {
  const pal = PALETA_HORA[e.hora];
  const noche = e.hora === "noche" || e.hora === "madrugada";
  const rc = e.receta ?? recetaSet(semilla);
  const M = useMemo(() => ({
    piso: mat({ map: texBaldosa(rc.piso[0], rc.piso[1], semilla, [8, 9]), roughness: 0.6 }),
    pared: mat({ map: texPared(rc.pared, semilla + 1, [3, 1.4], { color: rc.azulejo, alto: 0.34 }) }),
    paredLado: mat({ map: texPared(rc.paredLado, semilla + 2, [3, 1.4], { color: rc.azulejo, alto: 0.34 }) }),
    techo: mat({ color: "#E8D2B4" }),
    fachada: mat({ map: texPared(rc.fachada, semilla + 4, [4, 2]) }),
    madera: mat({ map: texMadera(rc.madera, semilla + 5, [2, 1]), roughness: 0.65 }),
    maderaClara: mat({ map: texMadera("#C98B55", semilla + 6, [2, 1]), roughness: 0.7 }),
    ladrillo: mat({ map: texLadrillo(semilla + 7, [1.5, 1.2]) }),
    // metal satinado: con brillo duro el reflejo pasa de 1.0 y el ajuste de saturación lo vuelve verde
    metal: mat({ color: "#2D3A46", roughness: 0.62, metalness: 0.3 }),
    vidrio: new THREE.MeshPhysicalMaterial({ color: "#DFF2F7", roughness: 0.05, metalness: 0, transparent: true, opacity: 0.04, side: THREE.DoubleSide, depthWrite: false }),
    marcoVerde: mat({ color: rc.marco, roughness: 0.5 }),
    acera: mat({ map: texBaldosa("#BDB3A6", "#CFC6B8", semilla + 8, [10, 4]) }),
    asfalto: mat({ color: "#4A4E57", roughness: 0.95 }),
    toldo: mat({ map: texToldo(rc.toldo[0], rc.toldo[1]), side: THREE.DoubleSide }),
    letrero: mat({ map: texLetrero(e.nombre ?? "PANADERÍA", "del barrio · desde 1998", "#FBE7C2", "#8A2E1E"), emissive: new THREE.Color(noche ? "#FFE0A8" : "#000000"), emissiveIntensity: noche ? 0.35 : 0, emissiveMap: texLetrero(e.nombre ?? "PANADERÍA", "del barrio · desde 1998", "#FBE7C2", "#8A2E1E") }),
    canasto: mat({ color: "#B07A3E", roughness: 0.9 }),
    bandeja: mat({ color: "#9AA3AD", roughness: 0.3, metalness: 0.7 }),
    tela: mat({ color: "#F2E6D2" }),
    planta: mat({ color: "#3F8E4F" }),
    matera: mat({ color: "#C0603C" }),
    pantallaCaja: mat({ color: "#111", emissive: new THREE.Color("#7DD3FC"), emissiveIntensity: 0.6 }),
    bombillo: new THREE.MeshBasicMaterial({ color: "#FFE3A3" }),
    pantalla: mat({ color: "#2E7D6B", roughness: 0.5, side: THREE.DoubleSide }),
    hollin: mat({ color: "#2A1A14", roughness: 1, side: THREE.BackSide }),
    hollinPlano: mat({ color: "#2A1A14", roughness: 1 }),
    brasaFondo: new THREE.MeshBasicMaterial({ map: texRadial("brasa", "rgba(255,120,30,0.95)"), color: new THREE.Color("#FFFFFF").lerp(new THREE.Color("#7A2A10"), (e.hornoQuemado ?? 0) * 0.6), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
    brasaPiso: new THREE.MeshBasicMaterial({ map: texRadial("brasaPiso", "rgba(255,90,20,1)"), color: new THREE.Color("#FFFFFF").lerp(new THREE.Color("#6A2008"), (e.hornoQuemado ?? 0) * 0.6), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
    cielo: new THREE.MeshBasicMaterial({ map: texCielo(pal.cielo[0], pal.cielo[1]), fog: false }),
    casas: [mat({ color: "#7FB7A8" }), mat({ color: "#E9C46A" }), mat({ color: "#9C89B8" }), mat({ color: "#F4A261" })],
  }), [semilla, e.hora, e.nombre, e.hornoQuemado, noche, pal, rc]);

  const r = useMemo(() => mulberry32(semilla + 99), [semilla]);
  void r;
  const t = e.t;
  const llama = 0.85 + 0.15 * Math.sin(t * 7.3) * Math.sin(t * 3.1 + 1);
  const lleno = e.vitrinaLlena ?? 1;

  // Pan en la vitrina: dos repisas, se llena según `vitrinaLlena` (de izquierda a derecha).
  const panesVitrina: React.ReactNode[] = [];
  let n = 0;
  for (let rep = 0; rep < 2; rep++) for (let i = 0; i < 9; i++) {
    const frac = (rep * 9 + i) / 18;
    if (frac >= lleno) continue;
    panesVitrina.push(<Pan key={`v${n++}`} i={i + rep * 2} pos={[1.15 + i * 0.22, 0.52 + rep * 0.36, -0.55 + (i % 2) * 0.12]} rot={i} />);
  }
  // Canastos de la estantería del fondo
  const canastos: React.ReactNode[] = [];
  for (let fila = 0; fila < 3; fila++) for (let i = 0; i < 4; i++) {
    const x = -0.6 + i * 0.75, y = 0.95 + fila * 0.55, z = -3.35;
    canastos.push(
      <group key={`c${fila}${i}`} position={[x, y, z]}>
        <mesh material={M.canasto} castShadow receiveShadow><cylinderGeometry args={[0.26, 0.2, 0.16, 16]} /></mesh>
        {[0, 1, 2, 3, 4].map((k) => <Pan key={k} i={k + i + fila} pos={[-0.12 + (k % 3) * 0.12, 0.1 + Math.floor(k / 3) * 0.05, -0.04 + (k % 2) * 0.08]} rot={k} />)}
      </group>,
    );
  }
  // Fila de clientes afuera (siluetas simples de cartón pintado: se reemplazan por personajes 2D en la escena)
  return (
    <group>
      {/* cielo y fondo de calle */}
      <mesh position={[0, 12, 30]} rotation={[0, Math.PI, 0]} material={M.cielo}><planeGeometry args={[120, 40]} /></mesh>
      <mesh position={[0, 12, -30]} material={M.cielo}><planeGeometry args={[120, 40]} /></mesh>
      {/* casas de enfrente (la calle tiene vida: colores de barrio caleño) */}
      {[-9, -4.5, 0, 4.5, 9].map((x, i) => (
        <group key={i} position={[x, 0, 14]}>
          <Caja pos={[0, 2.2, 0]} tam={[4.3, 4.4, 2]} m={M.casas[i % 4]} />
          <Caja pos={[0, 4.55, 0.2]} tam={[4.6, 0.25, 2.4]} m={M.ladrillo} />
          <Caja pos={[-0.9, 1.1, -1.01]} tam={[0.9, 2.1, 0.05]} m={M.madera} />
          <Caja pos={[0.9, 2.6, -1.01]} tam={[1.1, 0.9, 0.05]} m={M.vidrio} sombra={false} />
          <Caja pos={[0.9, 2.6, -1.0]} tam={[1.2, 1.0, 0.03]} m={M.marcoVerde} />
        </group>
      ))}
      {/* calle y acera */}
      <mesh position={[0, -0.01, 10]} rotation={[-Math.PI / 2, 0, 0]} material={M.asfalto} receiveShadow><planeGeometry args={[40, 12]} /></mesh>
      <mesh position={[0, 0.06, 5.4]} rotation={[-Math.PI / 2, 0, 0]} material={M.acera} receiveShadow><planeGeometry args={[40, 2.8]} /></mesh>
      <Caja pos={[0, 0.03, 6.85]} tam={[40, 0.12, 0.15]} m={M.acera} />
      {/* poste de luz y matera */}
      <group position={[-3.2, 0, 6.3]}>
        <mesh material={M.metal} position={[0, 2.2, 0]} castShadow><cylinderGeometry args={[0.06, 0.08, 4.4, 10]} /></mesh>
        <mesh material={M.bombillo} position={[0.4, 4.3, 0]}><sphereGeometry args={[0.16, 12, 10]} /></mesh>
      </group>
      <group position={[2.6, 0.06, 5]}>
        <mesh material={M.matera} position={[0, 0.25, 0]} castShadow><cylinderGeometry args={[0.28, 0.22, 0.5, 16]} /></mesh>
        <mesh material={M.planta} position={[0, 0.75, 0]} castShadow><sphereGeometry args={[0.42, 14, 10]} /></mesh>
      </group>

      {/* ── fachada (pared con puerta y ventana grande) ── */}
      <group position={[0, 0, 4]}>
        <Caja pos={[-2.45, 1.7, 0]} tam={[3.1, 3.4, 0.2]} m={M.fachada} />
        <Caja pos={[3.6, 1.7, 0]} tam={[0.8, 3.4, 0.2]} m={M.fachada} />
        <Caja pos={[1.95, 0.45, 0]} tam={[2.5, 0.9, 0.2]} m={M.fachada} />
        <Caja pos={[1.95, 2.95, 0]} tam={[2.5, 0.9, 0.2]} m={M.fachada} />
        <Caja pos={[0, 2.95, 0]} tam={[1.4, 0.9, 0.2]} m={M.fachada} />
        <Caja pos={[-4.2, 1.7, 0]} tam={[0.4, 3.4, 0.2]} m={M.fachada} />
        {/* marco de la puerta y vidrio de la ventana */}
        <Caja pos={[0, 2.5, 0.06]} tam={[1.5, 0.1, 0.12]} m={M.marcoVerde} />
        <Caja pos={[-0.72, 1.25, 0.06]} tam={[0.08, 2.5, 0.12]} m={M.marcoVerde} />
        <Caja pos={[0.72, 1.25, 0.06]} tam={[0.08, 2.5, 0.12]} m={M.marcoVerde} />
        <Caja pos={[1.95, 1.7, 0]} tam={[2.5, 1.6, 0.03]} m={M.vidrio} sombra={false} />
        <Caja pos={[1.95, 1.7, 0.05]} tam={[0.05, 1.6, 0.06]} m={M.marcoVerde} />
        {/* letrero y toldo */}
        <mesh position={[0, 3.55, 0.14]} material={M.letrero}><planeGeometry args={[2.6, 1.3]} /></mesh>
        <mesh position={[1.95, 2.72, 0.5]} rotation={[-0.55, 0, 0]} material={M.toldo} castShadow><planeGeometry args={[2.8, 1.1]} /></mesh>
        <mesh position={[0, 2.85, 0.4]} rotation={[-0.55, 0, 0]} material={M.toldo} castShadow><planeGeometry args={[1.7, 0.9]} /></mesh>
      </group>

      {/* ── interior ── */}
      <mesh position={[0, 0, 0.2]} rotation={[-Math.PI / 2, 0, 0]} material={M.piso} receiveShadow><planeGeometry args={[8.4, 7.6]} /></mesh>
      <mesh position={[0, 3.4, 0.2]} rotation={[Math.PI / 2, 0, 0]} material={M.techo} receiveShadow><planeGeometry args={[8.4, 7.6]} /></mesh>
      <mesh position={[0, 1.7, -3.6]} material={M.pared} receiveShadow><planeGeometry args={[8.4, 3.4]} /></mesh>
      <mesh position={[-4.1, 1.7, 0.2]} rotation={[0, Math.PI / 2, 0]} material={M.paredLado} receiveShadow><planeGeometry args={[7.6, 3.4]} /></mesh>
      <mesh position={[4.1, 1.7, 0.2]} rotation={[0, -Math.PI / 2, 0]} material={M.paredLado} receiveShadow><planeGeometry args={[7.6, 3.4]} /></mesh>

      {/* mostrador (madera) con caja registradora y tablero de precios */}
      <group position={[-0.9, 0, -0.6]} scale={[1, 0.75, 1]}>
        <Caja pos={[0, 0.5, 0]} tam={[3.4, 1.0, 0.7]} m={M.madera} />
        <Caja pos={[0, 1.02, 0]} tam={[3.5, 0.05, 0.78]} m={M.maderaClara} />
        <Caja pos={[-1.1, 1.18, 0]} tam={[0.42, 0.26, 0.34]} m={M.metal} />
        <mesh position={[-1.1, 1.36, 0.08]} rotation={[-0.5, 0, 0]} material={M.pantallaCaja}><planeGeometry args={[0.3, 0.12]} /></mesh>
        {/* bandeja de pan en el mostrador */}
        <Caja pos={[0.5, 1.07, 0]} tam={[0.7, 0.03, 0.45]} m={M.bandeja} />
        {[0, 1, 2, 3, 4, 5].map((k) => <Pan key={k} i={k} pos={[0.28 + (k % 3) * 0.2, 1.13, -0.1 + Math.floor(k / 3) * 0.2]} rot={k} />)}
      </group>

      {/* vitrina de vidrio (marco verde), 1,05 m de alto */}
      <group scale={[1, 0.72, 1]}>
        <Caja pos={[2.1, 0.2, -0.6]} tam={[2.2, 0.4, 0.75]} m={M.marcoVerde} />
        <Caja pos={[2.1, 0.43, -0.6]} tam={[2.1, 0.04, 0.68]} m={M.tela} />
        <Caja pos={[2.1, 0.8, -0.6]} tam={[2.1, 0.03, 0.66]} m={M.vidrio} sombra={false} />
        <Caja pos={[2.1, 0.8, -0.24]} tam={[2.2, 0.8, 0.02]} m={M.vidrio} sombra={false} />
        <Caja pos={[2.1, 1.2, -0.6]} tam={[2.24, 0.04, 0.78]} m={M.marcoVerde} />
        {[1.0, 3.2].map((x) => <Caja key={x} pos={[x, 0.8, -0.6]} tam={[0.04, 0.8, 0.76]} m={M.marcoVerde} />)}
        {panesVitrina}
      </group>

      {/* horno de ladrillo con boca hueca de verdad: muro frontal extruido con el arco calado,
          túnel con hollín por dentro, piso de brasas y pared de fondo iluminada por el fuego */}
      <group position={[-2.75, 0, -2.85]}>
        <Caja pos={[0, 0.65, -0.275]} tam={[1.6, 1.3, 0.75]} m={M.ladrillo} />
        <mesh position={[0, 0, 0.1]} geometry={geoMuroHorno} material={M.ladrillo} castShadow receiveShadow />
        <mesh position={[0, 1.3, 0]} scale={[1, 0.7, 1]} material={M.ladrillo} castShadow><sphereGeometry args={[0.8, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
        <Caja pos={[0, 2.45, -0.3]} tam={[0.35, 2.1, 0.35]} m={M.ladrillo} />
        {/* interior: bóveda y paredes con hollín (se ven por dentro) */}
        <mesh position={[0, 0.86, 0.375]} rotation={[Math.PI / 2, 0, 0]} material={M.hollin}><cylinderGeometry args={[0.37, 0.37, 0.55, 24, 1, true]} /></mesh>
        <mesh position={[-0.37, 0.73, 0.375]} rotation={[0, Math.PI / 2, 0]} material={M.hollinPlano}><planeGeometry args={[0.55, 0.27]} /></mesh>
        <mesh position={[0.37, 0.73, 0.375]} rotation={[0, -Math.PI / 2, 0]} material={M.hollinPlano}><planeGeometry args={[0.55, 0.27]} /></mesh>
        <mesh position={[0, 0.605, 0.375]} rotation={[-Math.PI / 2, 0, 0]} material={M.hollinPlano}><planeGeometry args={[0.74, 0.55]} /></mesh>
        {/* brasas al fondo y en el piso del horno */}
        <mesh position={[0, 0.8, 0.11]} material={M.brasaFondo}><planeGeometry args={[0.9, 0.7]} /></mesh>
        <mesh position={[0, 0.612, 0.22]} rotation={[-Math.PI / 2, 0, 0]} material={M.brasaPiso}><planeGeometry args={[0.72, 0.3]} /></mesh>
        {/* repisa de metal frente a la boca */}
        <Caja pos={[0, 0.585, 0.72]} tam={[0.9, 0.04, 0.16]} m={M.metal} />
        <pointLight position={[0, 0.85, 0.3]} color="#FF7A2A" intensity={2.4 * llama * (1 - (e.hornoQuemado ?? 0) * 0.45)} distance={1.6} decay={2} />
        <pointLight position={[0, 1.0, 1.0]} color="#FF8A3A" intensity={3.2 * llama * (1 - (e.hornoQuemado ?? 0) * 0.3)} distance={4.5} decay={2} />
        {e.efectos?.humo !== false && <Humo t={t} desde={[0, 0.95, 0.62]} fuerza={e.hornoQuemado ?? 0} semilla={semilla + 12} />}
      </group>

      {/* estantería de canastos */}
      <group>
        {[0, 1, 2].map((f) => <Caja key={f} pos={[0.55, 0.86 + f * 0.55, -3.35]} tam={[3.2, 0.05, 0.5]} m={M.maderaClara} />)}
        {[-1.05, 2.15].map((x) => <Caja key={x} pos={[x, 1.2, -3.35]} tam={[0.06, 2.4, 0.5]} m={M.madera} />)}
        {canastos}
      </group>

      {/* puerta a la trastienda con cortina */}
      <group position={[3.25, 0, -3.55]}>
        <Caja pos={[0, 1.1, 0]} tam={[1.0, 2.2, 0.04]} m={new THREE.MeshBasicMaterial({ color: "#3A2418" })} sombra={false} />
        <mesh position={[0, 1.15, 0.04]} material={M.tela}><planeGeometry args={[0.9, 1.9, 8, 1]} /></mesh>
        <Caja pos={[0, 2.25, 0.02]} tam={[1.1, 0.08, 0.08]} m={M.madera} />
      </group>

      {/* lámparas colgantes */}
      {[-1.8, 0, 1.8].map((x, i) => (
        <group key={i} position={[x, 2.75, -0.6]}>
          <mesh material={M.metal} position={[0, 0.35, 0]}><cylinderGeometry args={[0.01, 0.01, 0.7, 6]} /></mesh>
          <mesh material={M.pantalla} castShadow><coneGeometry args={[0.28, 0.24, 20, 1, true]} /></mesh>
          <mesh material={M.bombillo} position={[0, -0.08, 0]}><sphereGeometry args={[0.07, 12, 10]} /></mesh>
          <pointLight position={[0, -0.2, 0]} color="#FFC77A" intensity={pal.lamparaI} distance={5} decay={2} castShadow={i === 1} shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} />
        </group>
      ))}

      {/* polvo/harina flotando en la luz */}
      {e.efectos?.particulas !== false && (<>
      <Particulas t={t} n={260} caja={[-3.5, 0.2, -3.2, 3.5, 3.2, 3.5]} color={noche ? "#FFD9A0" : "#FFF4E0"} tam={0.03} sube={0.04} semilla={semilla + 3} opacidad={0.55} />
      <Particulas t={t} n={120} caja={[-3.6, 0.9, -2.4, -1.8, 2.6, -1.2]} color="#FFE6C4" tam={0.05} sube={0.12} semilla={semilla + 4} opacidad={0.35} />
      </>)}
    </group>
  );
};

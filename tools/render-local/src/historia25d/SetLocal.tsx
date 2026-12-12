// Set 3D genérico de local de barrio para las historias 2.5D del lote de 15 (rama explorar/historias-2.5d).
// Misma distribución que la panadería (calle z 4..10, puerta z 4, mostrador y vitrina z −0.6, equipo
// al fondo izquierdo, estantería al fondo, trastienda al fondo derecho), pero lo que hay dentro sale del
// kit del nicho (kits.tsx): equipo, estantería, vitrina y mostrador. La receta de color cambia paredes,
// piso, toldo y marcos. Todo se construye desde código en cada render.
import React, { useMemo } from "react";
import * as THREE from "three";
import { recetaSet } from "./receta";
import { EstadoSet, Humo, PALETA_HORA, Particulas } from "./SetPanaderia";
import { KITS } from "./kits";
import { texBaldosa, texCielo, texLadrillo, texLetrero, texMadera, texPared, texToldo } from "./texturas";

const mat = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...o });
const Caja: React.FC<{ pos: [number, number, number]; tam: [number, number, number]; m: THREE.Material; rot?: [number, number, number]; sombra?: boolean }> = ({ pos, tam, m, rot, sombra = true }) => (
  <mesh position={pos} rotation={rot} material={m} castShadow={sombra} receiveShadow><boxGeometry args={tam} /></mesh>
);

export const ZONAS_LOCAL = {
  calle: { centro: [0, 1.4, 7.5] }, entrada: { centro: [0, 1.3, 4] }, mostrador: { centro: [-0.8, 1.2, -0.6] },
  vitrina: { centro: [2.1, 0.9, -0.6] }, equipo: { centro: [-2.7, 0.9, -2.9] }, estanteria: { centro: [0.8, 1.6, -3.4] }, trastienda: { centro: [3.2, 1.1, -3.4] },
} as const;

export const SetLocal: React.FC<{ e: EstadoSet & { kit: string; falla?: number }; semilla: number }> = ({ e, semilla }) => {
  const pal = PALETA_HORA[e.hora];
  const noche = e.hora === "noche" || e.hora === "madrugada";
  const rc = e.receta ?? recetaSet(semilla);
  const kit = KITS[e.kit] ?? KITS.jugos;
  const falla = e.falla ?? e.hornoQuemado ?? 0;
  const M = useMemo(() => ({
    piso: mat({ map: texBaldosa(rc.piso[0], rc.piso[1], semilla, [8, 9]), roughness: 0.6 }),
    pared: mat({ map: texPared(rc.pared, semilla + 1, [3, 1.4], { color: rc.azulejo, alto: 0.34 }) }),
    paredLado: mat({ map: texPared(rc.paredLado, semilla + 2, [3, 1.4], { color: rc.azulejo, alto: 0.34 }) }),
    techo: mat({ color: "#E8D2B4" }),
    fachada: mat({ map: texPared(rc.fachada, semilla + 4, [4, 2]) }),
    madera: mat({ map: texMadera(rc.madera, semilla + 5, [2, 1]), roughness: 0.65 }),
    maderaClara: mat({ map: texMadera("#C98B55", semilla + 6, [2, 1]), roughness: 0.7 }),
    ladrillo: mat({ map: texLadrillo(semilla + 7, [1.5, 1.2]) }),
    metal: mat({ color: "#2D3A46", roughness: 0.62, metalness: 0.3 }),
    vidrio: new THREE.MeshPhysicalMaterial({ color: "#DFF2F7", roughness: 0.05, metalness: 0, transparent: true, opacity: 0.04, side: THREE.DoubleSide, depthWrite: false }),
    marco: mat({ color: rc.marco, roughness: 0.5 }),
    acera: mat({ map: texBaldosa("#BDB3A6", "#CFC6B8", semilla + 8, [10, 4]) }),
    asfalto: mat({ color: "#4A4E57", roughness: 0.95 }),
    toldo: mat({ map: texToldo(rc.toldo[0], rc.toldo[1]), side: THREE.DoubleSide }),
    letrero: mat({ map: texLetrero(e.nombre ?? "NEGOCIO", kit.sub, "#FBE7C2", "#8A2E1E"), emissive: new THREE.Color(noche ? "#FFE0A8" : "#000000"), emissiveIntensity: noche ? 0.35 : 0, emissiveMap: texLetrero(e.nombre ?? "NEGOCIO", kit.sub, "#FBE7C2", "#8A2E1E") }),
    tela: mat({ color: "#F2E6D2" }),
    planta: mat({ color: "#3F8E4F" }),
    matera: mat({ color: "#C0603C" }),
    pantallaCaja: mat({ color: "#111", emissive: new THREE.Color("#7DD3FC"), emissiveIntensity: 0.6 }),
    bombillo: new THREE.MeshBasicMaterial({ color: "#FFE3A3" }),
    pantalla: mat({ color: rc.toldo[0], roughness: 0.5, side: THREE.DoubleSide }),
    cielo: new THREE.MeshBasicMaterial({ map: texCielo(pal.cielo[0], pal.cielo[1]), fog: false }),
    casas: [mat({ color: "#7FB7A8" }), mat({ color: "#E9C46A" }), mat({ color: "#9C89B8" }), mat({ color: "#F4A261" })],
  }), [semilla, e.hora, e.nombre, noche, pal, rc, kit]);
  const t = e.t;
  const lleno = e.vitrinaLlena ?? 1;
  const vitrina: React.ReactNode[] = [];
  for (let rep = 0; rep < 2; rep++) for (let i = 0; i < 9; i++) {
    if ((rep * 9 + i) / 18 >= lleno) continue;
    vitrina.push(<group key={`v${rep}${i}`} position={[1.15 + i * 0.22, rep ? 0.585 : 0.32, -0.6 + (i % 2) * 0.08]}>{kit.vitrina(rep, i, falla)}</group>);
  }
  const estante: React.ReactNode[] = [];
  for (let fila = 0; fila < 3; fila++) for (let i = 0; i < 4; i++) estante.push(<group key={`e${fila}${i}`} position={[-0.6 + i * 0.75, 0.885 + fila * 0.55, -3.35]}>{kit.estante(fila, i, t)}</group>);
  const Equipo = kit.equipo;
  const llama = 0.85 + 0.15 * Math.sin(t * 7.3) * Math.sin(t * 3.1 + 1);
  return (
    <group>
      <mesh position={[0, 12, 30]} rotation={[0, Math.PI, 0]} material={M.cielo}><planeGeometry args={[120, 40]} /></mesh>
      <mesh position={[0, 12, -30]} material={M.cielo}><planeGeometry args={[120, 40]} /></mesh>
      {[-9, -4.5, 0, 4.5, 9].map((x, i) => (
        <group key={i} position={[x, 0, 14]}>
          <Caja pos={[0, 2.2, 0]} tam={[4.3, 4.4, 2]} m={M.casas[(i + semilla) % 4]} />
          <Caja pos={[0, 4.55, 0.2]} tam={[4.6, 0.25, 2.4]} m={M.ladrillo} />
          <Caja pos={[-0.9, 1.1, -1.01]} tam={[0.9, 2.1, 0.05]} m={M.madera} />
          <Caja pos={[0.9, 2.6, -1.0]} tam={[1.2, 1.0, 0.03]} m={M.marco} />
        </group>
      ))}
      <mesh position={[0, -0.01, 10]} rotation={[-Math.PI / 2, 0, 0]} material={M.asfalto} receiveShadow><planeGeometry args={[40, 12]} /></mesh>
      <mesh position={[0, 0.06, 5.4]} rotation={[-Math.PI / 2, 0, 0]} material={M.acera} receiveShadow><planeGeometry args={[40, 2.8]} /></mesh>
      <Caja pos={[0, 0.03, 6.85]} tam={[40, 0.12, 0.15]} m={M.acera} />
      <group position={[-3.2, 0, 6.3]}>
        <mesh material={M.metal} position={[0, 2.2, 0]} castShadow><cylinderGeometry args={[0.06, 0.08, 4.4, 10]} /></mesh>
        <mesh material={M.bombillo} position={[0.4, 4.3, 0]}><sphereGeometry args={[0.16, 12, 10]} /></mesh>
      </group>
      <group position={[2.6, 0.06, 5]}>
        <mesh material={M.matera} position={[0, 0.25, 0]} castShadow><cylinderGeometry args={[0.28, 0.22, 0.5, 16]} /></mesh>
        <mesh material={M.planta} position={[0, 0.75, 0]} castShadow><sphereGeometry args={[0.42, 14, 10]} /></mesh>
      </group>

      {/* fachada */}
      <group position={[0, 0, 4]}>
        <Caja pos={[-2.45, 1.7, 0]} tam={[3.1, 3.4, 0.2]} m={M.fachada} />
        <Caja pos={[3.6, 1.7, 0]} tam={[0.8, 3.4, 0.2]} m={M.fachada} />
        <Caja pos={[1.95, 0.45, 0]} tam={[2.5, 0.9, 0.2]} m={M.fachada} />
        <Caja pos={[1.95, 2.95, 0]} tam={[2.5, 0.9, 0.2]} m={M.fachada} />
        <Caja pos={[0, 2.95, 0]} tam={[1.4, 0.9, 0.2]} m={M.fachada} />
        <Caja pos={[-4.2, 1.7, 0]} tam={[0.4, 3.4, 0.2]} m={M.fachada} />
        <Caja pos={[0, 2.5, 0.06]} tam={[1.5, 0.1, 0.12]} m={M.marco} />
        <Caja pos={[-0.72, 1.25, 0.06]} tam={[0.08, 2.5, 0.12]} m={M.marco} />
        <Caja pos={[0.72, 1.25, 0.06]} tam={[0.08, 2.5, 0.12]} m={M.marco} />
        <Caja pos={[1.95, 1.7, 0]} tam={[2.5, 1.6, 0.03]} m={M.vidrio} sombra={false} />
        <Caja pos={[1.95, 1.7, 0.05]} tam={[0.05, 1.6, 0.06]} m={M.marco} />
        <mesh position={[0, 3.55, 0.14]} material={M.letrero}><planeGeometry args={[2.6, 1.3]} /></mesh>
        <mesh position={[1.95, 2.72, 0.5]} rotation={[-0.55, 0, 0]} material={M.toldo} castShadow><planeGeometry args={[2.8, 1.1]} /></mesh>
        <mesh position={[0, 2.85, 0.4]} rotation={[-0.55, 0, 0]} material={M.toldo} castShadow><planeGeometry args={[1.7, 0.9]} /></mesh>
      </group>

      {/* interior */}
      <mesh position={[0, 0, 0.2]} rotation={[-Math.PI / 2, 0, 0]} material={M.piso} receiveShadow><planeGeometry args={[8.4, 7.6]} /></mesh>
      <mesh position={[0, 3.4, 0.2]} rotation={[Math.PI / 2, 0, 0]} material={M.techo} receiveShadow><planeGeometry args={[8.4, 7.6]} /></mesh>
      <mesh position={[0, 1.7, -3.6]} material={M.pared} receiveShadow><planeGeometry args={[8.4, 3.4]} /></mesh>
      <mesh position={[-4.1, 1.7, 0.2]} rotation={[0, Math.PI / 2, 0]} material={M.paredLado} receiveShadow><planeGeometry args={[7.6, 3.4]} /></mesh>
      <mesh position={[4.1, 1.7, 0.2]} rotation={[0, -Math.PI / 2, 0]} material={M.paredLado} receiveShadow><planeGeometry args={[7.6, 3.4]} /></mesh>

      {/* mostrador con caja registradora y la exhibición del nicho */}
      <group position={[-0.9, 0, -0.6]}>
        <group scale={[1, 0.75, 1]}>
          <Caja pos={[0, 0.5, 0]} tam={[3.4, 1.0, 0.7]} m={M.madera} />
          <Caja pos={[0, 1.02, 0]} tam={[3.5, 0.05, 0.78]} m={M.maderaClara} />
          <Caja pos={[-1.1, 1.18, 0]} tam={[0.42, 0.26, 0.34]} m={M.metal} />
          <mesh position={[-1.1, 1.36, 0.08]} rotation={[-0.5, 0, 0]} material={M.pantallaCaja}><planeGeometry args={[0.3, 0.12]} /></mesh>
        </group>
        <group position={[0, 0.785, 0]}>{kit.mostrador(t)}</group>
      </group>

      {/* vitrina (marco del color de la receta) */}
      <group scale={[1, 0.72, 1]}>
        <Caja pos={[2.1, 0.2, -0.6]} tam={[2.2, 0.4, 0.75]} m={M.marco} />
        <Caja pos={[2.1, 0.43, -0.6]} tam={[2.1, 0.04, 0.68]} m={M.tela} />
        <Caja pos={[2.1, 0.8, -0.6]} tam={[2.1, 0.03, 0.66]} m={M.vidrio} sombra={false} />
        <Caja pos={[2.1, 0.8, -0.24]} tam={[2.2, 0.8, 0.02]} m={M.vidrio} sombra={false} />
        <Caja pos={[2.1, 1.2, -0.6]} tam={[2.24, 0.04, 0.78]} m={M.marco} />
        {[1.0, 3.2].map((x) => <Caja key={x} pos={[x, 0.8, -0.6]} tam={[0.04, 0.8, 0.76]} m={M.marco} />)}
      </group>
      {vitrina}

      {/* equipo del nicho al fondo izquierdo */}
      <group position={[-2.75, 0, -2.85]}>
        <Equipo t={t} falla={falla} />
        {kit.luzEquipo && <pointLight position={kit.luzEquipo.pos} color={kit.luzEquipo.color} intensity={kit.luzEquipo.i * llama} distance={3.5} decay={2} />}
        {kit.vapor && e.efectos?.humo !== false && <Humo t={t} desde={kit.vapor.pos} fuerza={Math.min(1, kit.vapor.base + falla * 0.75)} semilla={semilla + 12} color={kit.vapor.color} n={26} />}
      </group>

      {/* estantería del fondo */}
      <group>
        {[0, 1, 2].map((f) => <Caja key={f} pos={[0.55, 0.86 + f * 0.55, -3.35]} tam={[3.2, 0.05, 0.5]} m={M.maderaClara} />)}
        {[-1.05, 2.15].map((x) => <Caja key={x} pos={[x, 1.2, -3.35]} tam={[0.06, 2.4, 0.5]} m={M.madera} />)}
        {estante}
      </group>

      {/* trastienda con cortina */}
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
      {e.efectos?.particulas !== false && <Particulas t={t} n={200} caja={[-3.5, 0.2, -3.2, 3.5, 3.2, 3.5]} color={noche ? "#FFD9A0" : (kit.particulas ?? "#FFF4E0")} tam={0.03} sube={0.04} semilla={semilla + 3} opacidad={0.45} />}
    </group>
  );
};

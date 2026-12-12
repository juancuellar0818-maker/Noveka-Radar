// Personaje 2D montado como plano dentro del set 3D.
// - Siempre gira hacia la cámara en el eje vertical (nunca se ve de canto como una hoja).
// - La vista del model sheet (frente, 3/4, perfil) sale del ángulo real cámara ↔ personaje.
// - Recibe la luz del lugar (material con iluminación), proyecta sombra recortada por su silueta
//   y deja una sombra de contacto en el piso. Los props que están delante lo tapan (profundidad real).
import React, { useMemo } from "react";
import * as THREE from "three";
import { ALTO_DIBUJO, CH, CW, dibujarPersonaje, ESC, EstadoPersonaje, Look, REPARTO25D, vistaPorAngulo, Vista } from "./personaje2d";
import { texRadial } from "./texturas";

export type PersonajeEnSet = Omit<EstadoPersonaje, "vista" | "t" | "semilla"> & {
  quien: keyof typeof REPARTO25D | string;
  pos: [number, number, number];
  /** Hacia dónde mira el personaje en el set (radianes, 0 = hacia +z, la calle). */
  rumbo: number;
  alto?: number;
  /** Fuerza una vista (por ejemplo en un corte), si no se calcula por ángulo. */
  vista?: Vista;
};

export type RegistroVista = { quien: string; vista: Vista; grados: number };

export const Personaje3D: React.FC<{ p: PersonajeEnSet; t: number; semilla: number; camara: THREE.Vector3; registro?: (r: RegistroVista) => void }> = ({ p, t, semilla, camara, registro }) => {
  const look: Look = REPARTO25D[p.quien] ?? REPARTO25D.yolanda;
  const alto = p.alto ?? 1.6; // cabeza grande (36 % del alto): con 1,6 m la cabeza mide ~0,58 m y cabe en un plano medio vertical
  const { canvas, tex, mat, depth } = useMemo(() => {
    const c = document.createElement("canvas"); c.width = CW; c.height = CH;
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    const m = new THREE.MeshStandardMaterial({ map: tx, transparent: false, alphaTest: 0.5, roughness: 0.95, metalness: 0, side: THREE.DoubleSide, emissive: new THREE.Color("#ffffff"), emissiveMap: tx, emissiveIntensity: 0.22 });
    const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tx, alphaTest: 0.5 });
    return { canvas: c, tex: tx, mat: m, depth: d };
  }, []);
  const haciaCam = Math.atan2(camara.x - p.pos[0], camara.z - p.pos[2]);
  const auto = vistaPorAngulo(p.rumbo, haciaCam);
  const vista = p.vista ?? auto.vista;
  registro?.({ quien: String(p.quien), vista, grados: Math.round(auto.grados) });
  const g = canvas.getContext("2d")!;
  dibujarPersonaje(g, look, { ...p, vista, t, semilla }, auto.dir);
  tex.needsUpdate = true;

  const hp = alto * (CH / (ALTO_DIBUJO * ESC));
  const wp = hp * (CW / CH);
  const pie = (30 / CH) * hp;
  const sombra = useMemo(() => new THREE.MeshBasicMaterial({ map: texRadial("contacto", "rgba(20,10,5,0.7)"), transparent: true, depthWrite: false }), []);
  return (
    <group position={p.pos}>
      <group rotation={[0, haciaCam, 0]}>
        <mesh position={[0, hp / 2 - pie, 0]} material={mat} customDepthMaterial={depth} castShadow>
          <planeGeometry args={[wp, hp]} />
        </mesh>
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} material={sombra}>
        <planeGeometry args={[0.75, 0.34]} />
      </mesh>
    </group>
  );
};

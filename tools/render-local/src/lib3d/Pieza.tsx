// Piezas sueltas de la librería 3D, con fondo transparente (se exportan como WebM VP9 con alfa).
// Se renderizan en gris/neutro: el color lo pone la composición (filtros CSS), así una misma pieza
// sirve para muchas apariencias. El brillo (glow) y el desenfoque de profundidad también se ponen
// al componer, según dónde quede la pieza.
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { Entorno, geoFicha, geoIcono, Icono, mulberry32, rounded, texturaPunto } from "./comun";
import { CAMARA_PIEZA, CAMARA_TELEFONO, pose, TELEFONO, ease } from "./poses.js";

export type PiezaProps = {
  tipo: "ficha" | "telefono" | "cinta" | "barras" | "particulas" | "barrido";
  icono?: Icono;
  material?: "vidrio" | "metal";
  mov?: string;
  luz?: "lateral" | "contraluz";
  variante?: string;
  ancho: number;
  alto: number;
  cuadros: number;
};

const Luces: React.FC<{ luz?: "lateral" | "contraluz" }> = ({ luz = "lateral" }) =>
  luz === "lateral" ? (
    <>
      <ambientLight intensity={0.25} />
      <directionalLight position={[-5, 3, 5]} intensity={3.2} />
      <pointLight position={[4, -2, 3]} intensity={18} />
    </>
  ) : (
    <>
      <ambientLight intensity={0.12} />
      <directionalLight position={[0, 5, -6]} intensity={5} />
      <directionalLight position={[-6, 0, -3]} intensity={3} />
      <pointLight position={[0, -1, 6]} intensity={6} />
    </>
  );

const FichaP: React.FC<PiezaProps> = ({ icono = "chat", material = "vidrio", mov = "giro", cuadros }) => {
  const f = useCurrentFrame();
  const cuerpo = useMemo(geoFicha, []);
  const ico = useMemo(() => geoIcono(icono), [icono]);
  const p = pose(mov, f, cuadros);
  return (
    <group position={p.pos as [number, number, number]} rotation={p.rot as [number, number, number]} scale={1.55}>
      <mesh geometry={cuerpo} position={[0, 0, -0.17]}>
        {material === "vidrio" ? (
          <meshPhysicalMaterial color="#E9EEF6" metalness={0.1} roughness={0.05} transparent opacity={0.62} clearcoat={1} clearcoatRoughness={0.04} iridescence={0.35} envMapIntensity={2.2} />
        ) : (
          <meshPhysicalMaterial color="#C9CDD4" metalness={0.95} roughness={0.17} clearcoat={1} clearcoatRoughness={0.08} envMapIntensity={1.6} />
        )}
      </mesh>
      <mesh geometry={ico} position={[0, 0, 0.3]}>
        <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={material === "vidrio" ? 1.3 : 0.35} metalness={0.2} roughness={0.3} toneMapped={false} />
      </mesh>
    </group>
  );
};

const TelefonoP: React.FC<PiezaProps> = ({ mov = "tel-entra", cuadros }) => {
  const f = useCurrentFrame();
  const cuerpo = useMemo(
    () => new THREE.ExtrudeGeometry(rounded(TELEFONO.ancho, TELEFONO.alto, TELEFONO.radio), { depth: TELEFONO.grosor - 0.1, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 6, curveSegments: 24 }),
    [],
  );
  const pantalla = useMemo(() => new THREE.ShapeGeometry(rounded(TELEFONO.pantalla.ancho, TELEFONO.pantalla.alto, 0.34), 24), []);
  const p = pose(mov, f, cuadros);
  return (
    <group position={p.pos as [number, number, number]} rotation={p.rot as [number, number, number]}>
      <mesh geometry={cuerpo} position={[0, 0, -TELEFONO.grosor / 2]}>
        <meshPhysicalMaterial color="#3A3F48" metalness={0.9} roughness={0.22} clearcoat={1} envMapIntensity={1.4} />
      </mesh>
      {/* La pantalla queda en z = grosor/2 + 0.001: la composición pone la UI encima con el seguimiento exportado. */}
      <mesh geometry={pantalla} position={[0, 0, TELEFONO.grosor / 2 + 0.001]}>
        <meshPhysicalMaterial color="#0B0F17" roughness={0.08} clearcoat={1} metalness={0} envMapIntensity={0.6} />
      </mesh>
    </group>
  );
};

const CintaP: React.FC<PiezaProps> = ({ variante = "s", cuadros }) => {
  const f = useCurrentFrame();
  const t = f / (cuadros - 1);
  const geo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      pts.push(
        variante === "s"
          ? new THREE.Vector3(Math.sin(u * Math.PI * 2) * 2.2, (u - 0.5) * 12, Math.cos(u * Math.PI * 2) * 1.5)
          : new THREE.Vector3(Math.cos(u * Math.PI * 3) * (1 + u * 1.6), (u - 0.5) * 11, Math.sin(u * Math.PI * 3) * (1 + u * 1.6)),
      );
    }
    const curva = new THREE.CatmullRomCurve3(pts);
    // Cinta plana: un tubo muy aplastado.
    const g = new THREE.TubeGeometry(curva, 220, 0.32, 3, false);
    g.scale(1, 1, 0.18);
    return g;
  }, [variante]);
  return (
    <group rotation={[0.2, t * Math.PI * 0.6 - 0.3, 0.25]} position={[0, (0.5 - ease(t)) * 3, 0]}>
      <mesh geometry={geo}>
        <meshPhysicalMaterial color="#D7DCE4" metalness={0.85} roughness={0.12} clearcoat={1} side={THREE.DoubleSide} envMapIntensity={2} />
      </mesh>
    </group>
  );
};

const BarrasP: React.FC<PiezaProps> = ({ variante = "crece", cuadros }) => {
  const f = useCurrentFrame();
  const t = f / (cuadros - 1);
  const alturas = [0.9, 1.5, 1.2, 2.2, 3.1];
  const base = useMemo(() => new THREE.ExtrudeGeometry(rounded(6.2, 2.4, 0.3), { depth: 0.12, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3 }), []);
  const giro = variante === "orbita" ? -0.9 + t * 0.9 : -0.55;
  return (
    <group rotation={[0.42, giro, 0]} position={[0, -1.2, 0]}>
      <mesh geometry={base} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}>
        <meshPhysicalMaterial color="#E7ECF3" transparent opacity={0.45} roughness={0.05} clearcoat={1} />
      </mesh>
      {alturas.map((h, i) => {
        const k = ease(Math.max(0, Math.min(1, (t - i * 0.09) / 0.45)));
        const alto = Math.max(0.02, h * k);
        return (
          <mesh key={i} position={[-2.4 + i * 1.2, alto / 2, 0]} scale={[0.7, alto, 0.7]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshPhysicalMaterial color={i === 4 ? "#FFFFFF" : "#BCC3CD"} metalness={0.6} roughness={0.2} clearcoat={1} emissive="#FFFFFF" emissiveIntensity={i === 4 ? 0.5 : 0} />
          </mesh>
        );
      })}
    </group>
  );
};

const ParticulasP: React.FC<PiezaProps> = ({ variante = "polvo", cuadros }) => {
  const f = useCurrentFrame();
  const bokeh = variante === "bokeh";
  const n = bokeh ? 70 : 900;
  const { base, fase } = useMemo(() => {
    const r = mulberry32(bokeh ? 11 : 5);
    const b = new Float32Array(n * 3);
    const fa = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      b[i * 3] = (r() - 0.5) * 10;
      b[i * 3 + 1] = (r() - 0.5) * 18;
      b[i * 3 + 2] = -6 + r() * 10;
      fa[i] = r() * Math.PI * 2;
    }
    return { base: b, fase: fa };
  }, [bokeh, n]);
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const tex = useMemo(texturaPunto, []);
  const a = (f / cuadros) * Math.PI * 2; // bucle perfecto
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = base[i * 3] + Math.sin(a + fase[i]) * 0.25;
    pos[i * 3 + 1] = base[i * 3 + 1] + Math.cos(a + fase[i] * 1.3) * 0.35;
    pos[i * 3 + 2] = base[i * 3 + 2];
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  return (
    <points geometry={geo}>
      <pointsMaterial map={tex} size={bokeh ? 0.55 : 0.06} sizeAttenuation transparent opacity={bokeh ? 0.5 : 0.85} depthWrite={false} color="#FFFFFF" toneMapped={false} />
    </points>
  );
};

const BarridoP: React.FC<PiezaProps> = ({ variante = "diagonal", cuadros }) => {
  const f = useCurrentFrame();
  const t = ease(f / (cuadros - 1));
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 16;
    const g = c.getContext("2d")!;
    const gr = g.createLinearGradient(0, 0, 256, 0);
    gr.addColorStop(0, "rgba(255,255,255,0)");
    gr.addColorStop(0.5, "rgba(255,255,255,1)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 16);
    return new THREE.CanvasTexture(c);
  }, []);
  const diag = variante === "diagonal";
  return (
    <mesh position={[diag ? -6 + t * 12 : 0, diag ? 8 - t * 16 : -9 + t * 18, 0]} rotation={[0, 0, diag ? -0.9 : 0]}>
      <planeGeometry args={[diag ? 2.2 : 14, diag ? 30 : 1.6]} />
      <meshBasicMaterial map={tex} transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
    </mesh>
  );
};

export const Pieza: React.FC<PiezaProps> = (props) => {
  const { width, height } = useVideoConfig();
  const C = { ficha: FichaP, telefono: TelefonoP, cinta: CintaP, barras: BarrasP, particulas: ParticulasP, barrido: BarridoP }[props.tipo];
  const cam = props.tipo === "ficha" ? CAMARA_PIEZA : props.tipo === "telefono" ? CAMARA_TELEFONO : { fov: 40, pos: [0, 0, 12] };
  return (
    <AbsoluteFill style={{ background: "transparent" }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ fov: cam.fov, position: cam.pos as [number, number, number], near: 0.1, far: 80 }}
        gl={{ antialias: true, alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: true }}
      >
        <Entorno />
        <Luces luz={props.luz} />
        <C {...props} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

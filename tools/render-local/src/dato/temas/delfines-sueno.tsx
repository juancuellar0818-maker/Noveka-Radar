// Tema: ¿cómo duerme un delfín sin ahogarse? (Dato del día · animales). Modelado desde cero en 3D para este video.
// Estructuras según la ficha visual (storyboards/datos/delfines-sueno.json → ficha): delfín, espiráculo con su tapa
// muscular, cerebro con sus dos mitades (dormida y despierta) y los ojos (cerrado y abierto). Nada más.
// Lados: el delfín mira a +x con la espalda en +y, así que su lado derecho es +z. Duerme la mitad derecha (+z) y se
// cierra el ojo izquierdo (-z), el contrario (ficha m5).
import React, { useMemo } from "react";
import * as THREE from "three";
import { Etiqueta } from "../recetas";
import { cl, Cam, entreCamaras, Escena, HazVolumen, lerp, Particulas, proyectar, salida, suave, texCanvas, texPunto, texRuido, V3 } from "../kit3d";
import { mulberry32 } from "../../comun3d";

type C = { t: number; u: number; dur: number; p: any; plan: any };
const unica = <T,>(f: () => T) => { let v: T | null = null; return () => v ?? (v = f()); };
const DESPIERTA = "#FFC15A", DORMIDA = "#2B55A8", LUNA = "#CFE3FF";

// ── Perfil del cuerpo (radio por posición a lo largo del eje x; cola en -x, hocico en +x) ──
const PERFIL: [number, number][] = [[0.002, -1.56], [0.05, -1.5], [0.085, -1.3], [0.17, -0.9], [0.31, -0.4], [0.39, 0.1], [0.385, 0.5], [0.33, 0.85], [0.24, 1.1], [0.14, 1.3], [0.08, 1.42], [0.002, 1.47]];
const radio = (x: number) => { for (let i = 1; i < PERFIL.length; i++) if (x <= PERFIL[i][1]) { const a = PERFIL[i - 1], b = PERFIL[i]; return lerp(a[0], b[0], cl((x - a[1]) / (b[1] - a[1]))); } return 0; };
const OSCURO = new THREE.Color("#3C4B5E"), CLARO = new THREE.Color("#D3DAE2"), MEDIO = new THREE.Color("#7F8EA0");
/** Contrasombreado: lomo gris pizarra, vientre claro, con una franja media difusa. */
function colorear(g: THREE.BufferGeometry, ejeY = 0) {
  const p = g.attributes.position, c = new Float32Array(p.count * 3), r = mulberry32(3), col = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i) - ejeY, z = p.getZ(i), rr = Math.max(0.02, Math.hypot(y, z)), ny = y / rr;
    const k = suave((ny + 0.25) / 0.7);
    col.copy(CLARO).lerp(MEDIO, cl(k * 1.6)).lerp(OSCURO, cl(k * 1.4 - 0.4));
    col.multiplyScalar(0.94 + r() * 0.08 + 0.04 * Math.sin(x * 7));
    c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b;
  }
  g.setAttribute("color", new THREE.BufferAttribute(c, 3));
  return g;
}
const GEO_CUERPO = unica(() => {
  const curva = new THREE.SplineCurve(PERFIL.map(([r, x]) => new THREE.Vector2(r, x)));
  const g = new THREE.LatheGeometry(curva.getPoints(90), 64); g.rotateZ(-Math.PI / 2); g.scale(1, 1, 0.9);
  // Melón (frente abultada): la parte de arriba de la cabeza sube de forma suave, sin pieza aparte.
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); const bump = Math.exp(-Math.pow((x - 1.12) / 0.17, 2)); if (y > 0) p.setY(i, y + 0.075 * bump * Math.pow(y / Math.max(0.05, radio(x)), 1.5)); }
  g.computeVertexNormals();
  return colorear(g);
});
const GEO_MELON = unica(() => { const g = new THREE.SphereGeometry(1, 48, 32); g.scale(0.27, 0.17, 0.17); g.translate(1.1, 0.1, 0); return colorear(g); });
const GEO_HOCICO = unica(() => { const g = new THREE.CapsuleGeometry(0.06, 0.36, 10, 28); g.rotateZ(-Math.PI / 2); g.scale(1, 0.8, 1); g.translate(1.5, -0.075, 0); return colorear(g, -0.075); });
const GEO_CAUDAL = unica(() => {
  const s = new THREE.Shape(); s.moveTo(0.07, 0); s.quadraticCurveTo(-0.04, 0.27, -0.31, 0.5); s.quadraticCurveTo(-0.19, 0.22, -0.21, 0.025); s.lineTo(-0.21, -0.025); s.quadraticCurveTo(-0.19, -0.22, -0.31, -0.5); s.quadraticCurveTo(-0.04, -0.27, 0.07, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 3, curveSegments: 24 }); g.translate(0, 0, -0.01); g.rotateX(Math.PI / 2); return g;
});
const GEO_DORSAL = unica(() => {
  const s = new THREE.Shape(); s.moveTo(0.26, 0); s.quadraticCurveTo(0.08, 0.2, -0.16, 0.37); s.quadraticCurveTo(-0.12, 0.16, -0.3, 0); s.lineTo(0.26, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 3, curveSegments: 24 }); g.translate(0, 0, -0.015); return g;
});
const GEO_BOCA = unica(() => [1, -1].map((s) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(1.73, -0.085, 0), new THREE.Vector3(1.6, -0.095, s * 0.05), new THREE.Vector3(1.43, -0.08, s * 0.085), new THREE.Vector3(1.3, -0.045, s * 0.13)]), 24, 0.0055, 6)));
const tPiel = unica(() => texRuido(17, 256, 0.35));
const tPliegues = unica(() => texCanvas(512, 512, (g, w) => {
  const r = mulberry32(77); g.fillStyle = "#777"; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 260; i++) { g.strokeStyle = r() > 0.5 ? "rgba(230,230,230,0.8)" : "rgba(40,40,40,0.8)"; g.lineWidth = 3 + r() * 5; g.beginPath(); let x = r() * w, y = r() * w; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 60; y += (r() - 0.5) * 60; g.quadraticCurveTo(x + (r() - 0.5) * 30, y + (r() - 0.5) * 30, x, y); } g.stroke(); }
}, { srgb: false }));
const tOndas = unica(() => texCanvas(512, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); for (let k = 0; k <= 8; k++) gr.addColorStop(k / 8, k % 2 ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, { srgb: false }));

/** Un hemisferio del cerebro: cara interna plana (hacia la línea media) y circunvoluciones en el borde. lado 0 = -z, 1 = +z. */
const GEO_HEMI = unica(() => [-1, 1].map((lado) => {
  const g = new THREE.SphereGeometry(1, 96, 64), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (z * lado < 0) z *= 0.1;                                  // cara interna casi plana
    const k = 1 + 0.045 * Math.sin(x * 13 + y * 5) * Math.sin(y * 11 - z * 7) + 0.025 * Math.sin(x * 29 + z * 17);
    if (y < -0.3 && x > 0.1) y *= 0.85;                          // lóbulo de abajo más recogido
    p.setXYZ(i, x * k, y * k, z * k);
  }
  g.computeVertexNormals(); return g;
}));
export type DelfinP = { t: number; aleteo?: number; xray?: number; cerebro?: number; dormida?: number; ondas?: number; ojoIzq?: number; ojoDer?: number; tapa?: number; exhala?: number; chispas?: number };
const ESP: V3 = [0.72, 0.35, 0];          // espiráculo, arriba de la cabeza
export const CEREBRO: V3 = [0.8, 0.1, 0];
const OJO_X = 1.02, OJO_Y = -0.03, OJO_Z = 0.247;

/** El delfín completo. `aleteo` mueve la cola (ondulación de la mitad trasera). */
const Delfin: React.FC<DelfinP> = ({ t, aleteo = 1, xray = 0, cerebro = 0, dormida = 0, ondas = 0, ojoIzq = 0, ojoDer = 0, tapa = 0, exhala = 0, chispas = 0 }) => {
  const base = useMemo(() => Float32Array.from(GEO_CUERPO().attributes.position.array as Float32Array), []);
  const fase = t * Math.PI * 2 * 0.85;
  const dy = (x: number) => 0.11 * aleteo * Math.sin(fase - 1.3 * x) * Math.pow(cl((0.35 - x) / 1.9), 2);
  const geo = useMemo(() => GEO_CUERPO().clone(), []);
  const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = base[i * 3]; (p.array as Float32Array)[i * 3 + 1] = base[i * 3 + 1] + dy(x); }
  p.needsUpdate = true; geo.computeVertexNormals();
  const opa = 1 - 0.5 * xray, trans = xray > 0.01;
  const piel = (extra: any = {}) => <meshPhysicalMaterial vertexColors roughness={0.32} clearcoat={0.85} clearcoatRoughness={0.22} sheen={0.35} sheenColor={new THREE.Color("#9FB6D6")} bumpMap={tPiel()} bumpScale={0.25} transparent={trans} opacity={opa} depthWrite={!trans} {...extra} />;
  const colaX = -1.5, colaY = dy(colaX), pend = (dy(colaX + 0.05) - dy(colaX - 0.05)) / 0.1;
  const despierta = new THREE.Color(DESPIERTA), dorm = new THREE.Color(DESPIERTA).lerp(new THREE.Color(DORMIDA), cl(dormida));
  const ondasTex = useMemo(() => { const tx = tOndas().clone(); tx.needsUpdate = true; tx.wrapS = THREE.RepeatWrapping; return tx; }, []);
  ondasTex.offset.x = -ondas * 1.5;
  return (
    <group>
      <mesh geometry={geo} castShadow receiveShadow renderOrder={2}>{piel()}</mesh>
      <mesh geometry={GEO_HOCICO()} castShadow renderOrder={2}>{piel()}</mesh>
      {GEO_BOCA().map((g, i) => <mesh key={i} geometry={g}><meshStandardMaterial color="#1B2330" roughness={0.6} transparent={trans} opacity={opa} /></mesh>)}
      <mesh geometry={GEO_DORSAL()} position={[-0.05, 0.34 + dy(-0.05), 0]} castShadow renderOrder={2}><meshPhysicalMaterial color="#3E4C5F" roughness={0.35} clearcoat={0.8} transparent={trans} opacity={opa} depthWrite={!trans} /></mesh>
      {[1, -1].map((s) => (
        <mesh key={s} position={[0.62, -0.2, s * 0.3]} rotation={[s * 0.35, s * 0.55, -0.45]} scale={[0.21, 0.022, 0.075]} castShadow renderOrder={2}><sphereGeometry args={[1, 32, 16]} /><meshPhysicalMaterial color="#56657A" roughness={0.35} clearcoat={0.8} transparent={trans} opacity={opa} depthWrite={!trans} /></mesh>
      ))}
      <group position={[colaX, colaY, 0]} rotation={[0, 0, Math.atan(pend)]}>
        <mesh geometry={GEO_CAUDAL()} castShadow renderOrder={2}><meshPhysicalMaterial color="#3E4C5F" roughness={0.35} clearcoat={0.8} side={THREE.DoubleSide} transparent={trans} opacity={opa} depthWrite={!trans} /></mesh>
      </group>
      {/* Espiráculo: orificio en media luna con su tapa muscular (bisagra adelante). */}
      <group position={ESP}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} scale={[0.75, 1.4, 1.4]}><circleGeometry args={[0.05, 32, 0, Math.PI]} /><meshStandardMaterial color="#05080D" roughness={0.9} transparent={trans} opacity={opa} /></mesh>
        <group position={[0.028, 0.008, 0]} rotation={[0, 0, tapa * 1.05]}>
          <mesh position={[-0.028, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.6, 1.05, 1]}><circleGeometry args={[0.05, 32, 0, Math.PI]} /><meshPhysicalMaterial color="#45546A" roughness={0.4} clearcoat={0.7} side={THREE.DoubleSide} transparent={trans} opacity={opa} /></mesh>
        </group>
        {exhala > 0 && Array.from({ length: 26 }, (_, i) => { const r = mulberry32(100 + i); const k = cl(exhala * 1.6 - r() * 0.6); if (k <= 0 || k >= 1) return null; const a = r() * Math.PI * 2, h = 0.15 + k * (0.55 + r() * 0.35);
          return <sprite key={i} position={[Math.cos(a) * k * 0.12 - k * 0.05, h, Math.sin(a) * k * 0.12]} scale={[0.07 + k * 0.16, 0.07 + k * 0.16, 1]}><spriteMaterial map={texPunto()} color="#E6F2FF" transparent opacity={0.55 * (1 - k)} depthWrite={false} /></sprite>; })}
      </group>
      {/* Ojos: el derecho en +z y el izquierdo en -z; cada uno con su párpado. */}
      {[{ z: OJO_Z, cierre: ojoDer }, { z: -OJO_Z, cierre: ojoIzq }].map(({ z, cierre }) => (
        <group key={z} position={[OJO_X, OJO_Y, z]} rotation={[0, z > 0 ? -0.35 : 0.35, 0]}>
          <mesh><sphereGeometry args={[0.032, 32, 24]} /><meshPhysicalMaterial color="#090D14" roughness={0.05} clearcoat={1} clearcoatRoughness={0} /></mesh>
          <mesh position={[0.012, 0.01, Math.sign(z) * 0.026]}><sphereGeometry args={[0.009, 12, 8]} /><meshBasicMaterial color={new THREE.Color("#FFFFFF").multiplyScalar(2.2 * (1 - cierre))} toneMapped={false} /></mesh>
          {cierre > 0.02 && <mesh scale={[1, Math.max(0.05, cierre), 1]}><sphereGeometry args={[0.04, 32, 24]} /><meshStandardMaterial color="#6F7F95" roughness={0.75} /></mesh>}
          {cierre > 0.9 && <mesh position={[0, -0.002, Math.sign(z) * 0.039]} rotation={[0, z > 0 ? 0 : Math.PI, 0]}><boxGeometry args={[0.085, 0.013, 0.008]} /><meshBasicMaterial color="#05080D" /></mesh>}
        </group>
      ))}
      {/* Cerebro (visible cuando el cuerpo se vuelve translúcido): dos mitades con pliegues. */}
      {cerebro > 0.01 && <group position={CEREBRO}>
        {[{ lado: -1, col: despierta, int: 1.4, viva: true }, { lado: 1, col: dorm, int: lerp(1.4, 0.3, cl(dormida)), viva: false }].map(({ lado, col, int, viva }) => (
          <group key={lado} position={[0, 0, lado * 0.006]}>
            <mesh geometry={GEO_HEMI()[lado > 0 ? 1 : 0]} scale={[0.118, 0.098, 0.078]}><meshPhysicalMaterial color={col} roughness={0.5} clearcoat={0.4} bumpMap={tPliegues()} bumpScale={1.2} emissive={col} emissiveMap={tPliegues()} emissiveIntensity={int * cerebro} transparent opacity={cerebro} /></mesh>
            {!viva && ondas > 0 && <mesh geometry={GEO_HEMI()[1]} scale={[0.122, 0.102, 0.081]}><meshBasicMaterial color={new THREE.Color("#7FB2FF").multiplyScalar(1.4)} alphaMap={ondasTex} transparent opacity={0.22 * cl(dormida) * cerebro} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>}
            {viva && chispas > 0 && Array.from({ length: 12 }, (_, i) => { const r = mulberry32(300 + i); const a = r() * Math.PI - Math.PI, b = (r() - 0.3) * 1.2; const vis = Math.max(0, Math.sin(t * (3 + r() * 4) + r() * 9)) * chispas;
              return <sprite key={i} position={[Math.cos(a) * Math.cos(b) * 0.12, Math.sin(b) * 0.1, -Math.abs(Math.sin(a) * Math.cos(b)) * 0.08]} scale={[0.018, 0.018, 1]}><spriteMaterial map={texPunto()} color={new THREE.Color("#FFE3A0").multiplyScalar(1.3)} transparent opacity={vis} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>; })}
          </group>
        ))}
      </group>}
    </group>
  );
};

// ── El mar de noche: fondo, superficie con ondas vista desde abajo, rayos de luna, nieve marina ──
const tOlas = unica(() => texCanvas(512, 512, (g, w) => {
  const r = mulberry32(55); g.fillStyle = "#808080"; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 500; i++) { const x = r() * w, y = r() * w, rr = 8 + r() * 40; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, `rgba(255,255,255,${0.15 + r() * 0.2})`); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
}, { repeat: [6, 6], srgb: false }));
const tBrilloSup = unica(() => texCanvas(512, 512, (g, w) => {
  const r = mulberry32(57); g.fillStyle = "#000"; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 900; i++) { g.strokeStyle = `rgba(200,225,255,${0.1 + r() * 0.35})`; g.lineWidth = 1 + r() * 2.5; const x = r() * w, y = r() * w; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 12, y - 6, x + 24, y + 6, x + 36, y); g.stroke(); }
}, { repeat: [4, 4] }));
const LUZ_MAR = { llave: [0.5, 6, 1] as V3, colorLlave: LUNA, intLlave: 1.6, rim: [-3, 2.5, -3] as V3, colorRim: "#60A5FA", intRim: 22, ambiente: "#0F2A4A", intAmb: 0.6 };
const SUP = 1.25;
const Mar: React.FC<{ t: number; sup?: number; children: React.ReactNode; cam: Cam; rayos?: number }> = ({ t, sup = SUP, children, cam, rayos = 1 }) => {
  const ol = tOlas(), br = tBrilloSup(); ol.offset.set(t * 0.02, t * 0.013); br.offset.set(-t * 0.015, t * 0.02);
  return (
    <Escena cam={cam} luz={LUZ_MAR} fondo={["#0B3556", "#02060C"]} bloom={0.6} niebla={["#062038", 3.5, 13]} grano={0.13}>
      <mesh position={[0, sup, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[40, 40, 1, 1]} /><meshPhysicalMaterial color="#1E5A86" roughness={0.12} metalness={0.2} normalMap={ol} normalScale={new THREE.Vector2(0.8, 0.8)} emissive={new THREE.Color("#5D9BD1")} emissiveMap={br} emissiveIntensity={1.1} side={THREE.DoubleSide} transparent opacity={0.9} /></mesh>
      {[[-1.2, -0.6], [0.4, 0.5], [1.6, -1.2], [-0.2, 1.4], [2.4, 0.8]].map(([x, z], i) => <HazVolumen key={i} de={[x + 0.6, sup, z]} a={[x - 0.4, sup - 5, z - 0.6]} r0={0.25} r1={0.9 + (i % 2) * 0.4} color={LUNA} opacidad={0.06 * rayos} />)}
      <Particulas n={180} semilla={41} caja={[[-4, -3, -4], [4, sup, 3]]} t={t} color="#BFD9F5" tam={0.022} deriva={[0.02, -0.03, 0.01]} opacidad={0.55} />
      {children}
    </Escena>
  );
};
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>{children}</svg>;

// 1. Gancho: el delfín nada de noche hacia la cámara bajo la luna (queda en la mitad baja, la pregunta arriba).
const Noche: React.FC<{ c: C }> = ({ c }) => {
  const k = 0.45 * c.u + 0.55 * Math.pow(c.u, 0.6);
  const cam = entreCamaras({ pos: [3.2, 0.35, 5.6], look: [0.2, 0.75, 0], fov: 40, foco: [0.3, 0, 0], bokeh: 2.0 }, { pos: [2.9, 0.2, 5.0], look: [0.45, 0.7, 0], fov: 40, foco: [0.8, 0, 0], bokeh: 2.4 }, k);
  return <Mar t={c.t} cam={cam}>
    <group position={[-0.5 + 0.9 * c.u, -0.35 + 0.08 * Math.sin(c.t * 2.2), 0]} rotation={[0.03, -0.12, 0.05 + 0.06 * Math.sin(c.t * 2.2 + 1)]}><Delfin t={c.t} aleteo={1.8} /></group>
  </Mar>;
};

// 2. Espiráculo: la cabeza rompe la superficie; la tapa se abre, sale el aire y se vuelve a cerrar.
const SUP_ESP = 0.32;
const Espiraculo: React.FC<{ c: C }> = ({ c }) => {
  const sube = salida(cl(c.t / 0.9));
  const tapa = cl((c.t - 0.7) / 0.25) * (1 - cl((c.t - c.dur + 0.55) / 0.3));
  const exhala = cl((c.t - 0.8) / 1.6);
  const cam = entreCamaras({ pos: [-0.95, 1.7, 1.8], look: [0.95, 0.25, 0], fov: 38, foco: [0.72, 0.36, 0], bokeh: 3 }, { pos: [-0.7, 1.5, 1.45], look: [0.95, 0.28, 0], fov: 38, foco: [0.72, 0.36, 0], bokeh: 4 }, c.u);
  const y = lerp(-0.25, 0.05, sube);
  const pE = proyectar(cam, [ESP[0], ESP[1] + y, ESP[2]]);
  return <>
    <Escena cam={cam} luz={{ ...LUZ_MAR, llave: [2, 5, 2] as V3, intLlave: 2.2 }} fondo={["#0A1C33", "#03060B"]} bloom={0.6} grano={0.13}>
      <mesh position={[0, SUP_ESP, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 30, 1, 1]} /><meshPhysicalMaterial color="#0F3557" roughness={0.08} metalness={0.3} normalMap={tOlas()} normalScale={new THREE.Vector2(0.6, 0.6)} emissive={new THREE.Color("#4F86BD")} emissiveMap={tBrilloSup()} emissiveIntensity={0.7} transparent opacity={0.82} /></mesh>
      <sprite position={[4, 3.2, -3]} scale={[1.4, 1.4, 1]}><spriteMaterial map={texPunto()} color={new THREE.Color(LUNA).multiplyScalar(2)} transparent opacity={0.9} depthWrite={false} toneMapped={false} /></sprite>
      <group position={[0, y, 0]}><Delfin t={c.t} aleteo={0.6} tapa={tapa} exhala={exhala} /></group>
      <Particulas n={50} semilla={43} caja={[[-1, SUP_ESP + 0.05, -1], [2, 1.5, 1]]} t={c.t} color="#E6F2FF" tam={0.012} opacidad={0.4} />
    </Escena>
    <Svg><Etiqueta x={pE.x} y={pE.y} lx={pE.x - 190} ly={Math.max(700, pE.y - 230)} texto="espiráculo" k={cl((c.t - 0.5) / 0.6)} color={c.plan.paleta.acento2} ancla="centro" /></Svg>
  </>;
};

// 3. Subir a respirar: plano amplio bajo el agua; el delfín sube en arco, respira en la superficie y vuelve a bajar.
const Subir: React.FC<{ c: C }> = ({ c }) => {
  const u = suave(c.u);
  const cam = entreCamaras({ pos: [0.6, -0.9, 6.4], look: [0.1, 0.1, 0], fov: 42, foco: [0, -0.2, 0], bokeh: 1.4 }, { pos: [1.5, 0.75, 4.4], look: [0.3, 0.75, 0], fov: 42, foco: [0.4, 0.95, 0], bokeh: 1.8 }, 0.3 * c.u + 0.7 * suave(cl((c.u - 0.35) / 0.65)));
  const x = lerp(-1.05, 0.4, u), y = -1.25 + 2.3 * Math.sin(Math.PI / 2 * u), dydx = (2.3 * Math.PI / 2 * Math.cos(Math.PI / 2 * u)) / 1.6;
  const arriba = cl((u - 0.8) / 0.1);
  return <Mar t={c.t} cam={cam} sup={0.95}>
    <group position={[x, y, 0]} rotation={[0, 0, Math.atan(dydx) * 0.8]} scale={0.6}><Delfin t={c.t} aleteo={1.2} tapa={arriba} exhala={arriba > 0 ? cl((u - 0.84) / 0.16) : 0} /></group>
    {Array.from({ length: 16 }, (_, i) => { const r = mulberry32(200 + i); const t0 = 0.05 + r() * 0.7; const k = cl((u - t0) / 0.3); if (k <= 0 || k >= 1) return null;
      return <sprite key={i} position={[lerp(-1.05, 0.4, t0) + 0.3 + k * 0.05, -1.25 + 2.05 * Math.sin(Math.PI / 2 * t0) + 0.25 + k * 0.6, (r() - 0.5) * 0.3]} scale={[0.04 + r() * 0.04, 0.04 + r() * 0.04, 1]}><spriteMaterial map={texPunto()} color="#E6F2FF" transparent opacity={0.7 * (1 - k)} depthWrite={false} /></sprite>; })}
  </Mar>;
};

// 4. Cerebro: el cuerpo se vuelve translúcido y aparece el cerebro entero encendido.
const Cerebro: React.FC<{ c: C }> = ({ c }) => {
  const xr = suave(cl(c.t / 0.6));
  const cam = entreCamaras({ pos: [1.4, 0.6, -3.6], look: [0.35, 0.25, 0], fov: 38, foco: [0.8, 0.1, 0], bokeh: 2 }, { pos: [1.3, 0.5, -2.7], look: [0.55, 0.22, 0], fov: 38, foco: [0.8, 0.1, 0], bokeh: 2.6 }, c.u);
  const pC = proyectar(cam, [CEREBRO[0], CEREBRO[1] + 0.1, -0.1]);
  return <>
    <Mar t={c.t} cam={cam} rayos={0.7} sup={3}>
      <group position={[0, -0.05 + 0.03 * Math.sin(c.t * 1.2), 0]}><Delfin t={c.t} aleteo={0.5} xray={xr} cerebro={xr} chispas={xr} /></group>
    </Mar>
    <Svg><Etiqueta x={pC.x} y={pC.y} lx={pC.x + 60} ly={Math.max(680, pC.y - 260)} texto="cerebro" k={cl((c.t - 1.0) / 0.6)} color={DESPIERTA} ancla="centro" /></Svg>
  </>;
};

// 5. Medio cerebro: vista desde atrás y arriba; la mitad derecha (+z, a la derecha del cuadro) se apaga en azul con ondas lentas.
const MedioCerebro: React.FC<{ c: C }> = ({ c }) => {
  const dorm = suave(cl((c.t - 0.25) / 1.4));
  const cam = entreCamaras({ pos: [-0.55, 1.45, 0.55], look: [0.85, 0.05, 0], fov: 36, foco: [0.8, 0.1, 0], bokeh: 2.6 }, { pos: [-0.3, 1.3, 0.3], look: [0.85, 0.05, 0], fov: 36, foco: [0.8, 0.1, 0], bokeh: 3.4 }, c.u);
  const pD = proyectar(cam, [CEREBRO[0], CEREBRO[1] + 0.06, 0.06]), pA = proyectar(cam, [CEREBRO[0], CEREBRO[1] + 0.06, -0.06]);
  return <>
    <Mar t={c.t} cam={cam} rayos={0.5} sup={3}>
      <Delfin t={c.t} aleteo={0.4} xray={1} cerebro={1} dormida={dorm} ondas={c.t / c.dur} chispas={1} />
    </Mar>
    <Svg>
      <Etiqueta x={pD.x} y={pD.y} lx={Math.min(820, pD.x + 120)} ly={Math.max(700, pD.y - 280)} texto="mitad dormida" k={cl((c.t - 1.1) / 0.6)} color="#93C5FD" ancla="centro" />
      <Etiqueta x={pA.x} y={pA.y} lx={Math.max(260, pA.x - 120)} ly={Math.min(1250, pA.y + 300)} texto="mitad despierta" k={cl((c.t - 1.7) / 0.6)} color={DESPIERTA} ancla="centro" />
    </Svg>
  </>;
};

// 6. Ojos: desde arriba se ven las dos mitades y los dos ojos; se cierra el izquierdo, opuesto a la mitad dormida.
const Ojos: React.FC<{ c: C }> = ({ c }) => {
  const cierra = salida(cl((c.t - 0.6) / 0.7));
  const xr = 1 - 0.35 * suave(c.u);
  const cam = entreCamaras({ pos: [0.2, 1.9, 0.0], look: [0.8, -0.05, 0], fov: 38, foco: [0.95, 0, 0], bokeh: 2.2 }, { pos: [0.25, 1.7, 0.08], look: [0.82, -0.05, 0], fov: 38, foco: [1.0, 0, 0], bokeh: 3 }, c.u);
  const pC = proyectar(cam, [OJO_X, OJO_Y + 0.03, -OJO_Z - 0.02]), pO = proyectar(cam, [OJO_X, OJO_Y + 0.03, OJO_Z + 0.02]);
  return <>
    <Mar t={c.t} cam={cam} rayos={0.5} sup={3}>
      <Delfin t={c.t} aleteo={0.4} xray={xr} cerebro={1} dormida={1} ondas={0.3 + 0.5 * c.u} chispas={1} ojoIzq={cierra} />
    </Mar>
    <Svg>
      <Etiqueta x={pC.x} y={pC.y} lx={Math.max(240, pC.x - 150)} ly={Math.min(1240, pC.y + 260)} texto="ojo cerrado" k={cl((c.t - 1.0) / 0.6)} color="#93C5FD" ancla="centro" />
      <Etiqueta x={pO.x} y={pO.y} lx={Math.min(840, pO.x + 150)} ly={Math.min(1240, pO.y + 260)} texto="ojo abierto" k={cl((c.t - 1.6) / 0.6)} color={DESPIERTA} ancla="centro" />
    </Svg>
  </>;
};

// 7. Remate: vuelve el delfín del gancho, ahora de frente: un ojo abierto y el otro cerrado.
const Remate: React.FC<{ c: C }> = ({ c }) => {
  // Órbita alrededor de la cabeza: empieza del lado del ojo abierto (+z) y pasa al frente, donde se ve el ojo cerrado.
  const ang = lerp(1.0, -0.35, 0.4 * c.u + 0.6 * suave(cl(c.u * 1.3))), R = 2.5;
  const cam: Cam = { pos: [0.8 + Math.cos(ang) * R, 0.55 + 0.35 * suave(c.u), Math.sin(ang) * R], look: [1.0, -0.02, 0], fov: 34, foco: [OJO_X, OJO_Y, 0], bokeh: 2.2 };
const dyR = 0.03 * Math.sin(c.t * 1.1);
  const pAb = proyectar(cam, [OJO_X, OJO_Y + dyR, OJO_Z + 0.02]), pCe = proyectar(cam, [OJO_X, OJO_Y + dyR, -OJO_Z - 0.02]);
  const izqAb = pAb.x < pCe.x;
  return <>
    <Mar t={c.t} cam={cam}>
      <group position={[0, dyR, 0]}><Delfin t={c.t} aleteo={0.55} ojoIzq={1} /></group>
    </Mar>
    <Svg>
      <Etiqueta x={pAb.x} y={pAb.y} lx={izqAb ? Math.max(230, pAb.x - 120) : Math.min(850, pAb.x + 120)} ly={Math.max(680, pAb.y - 230)} texto="ojo abierto" k={cl((c.t - 1.4) / 0.5)} color={DESPIERTA} ancla="centro" />
      <Etiqueta x={pCe.x} y={pCe.y} lx={izqAb ? Math.min(850, pCe.x + 120) : Math.max(230, pCe.x - 120)} ly={Math.max(680, pCe.y - 230)} texto="ojo cerrado" k={cl((c.t - 1.7) / 0.5)} color="#93C5FD" ancla="centro" />
    </Svg>
  </>;
};

export const ESCENAS: Record<string, React.FC<{ c: C }>> = {
  noche: Noche, espiraculo: Espiraculo, subir: Subir, cerebro: Cerebro, "medio-cerebro": MedioCerebro, ojos: Ojos, remate: Remate,
};

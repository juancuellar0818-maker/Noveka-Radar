// Tema: ¿los gatos ven sin luz? (Mito o verdad). Modelado desde cero en 3D para este video (three.js).
// Estructuras según la ficha visual (storyboards/datos/gatos-vision.json → ficha): gato, brillo de los ojos,
// pupila, córnea, cristalino, retina, bastones, conos y tapetum lucidum. Nada más: no hay otras partes del ojo.
// Un solo "mundo" del ojo (globo en corte) sirve a los planos 3 a 6: la cámara baja de escala sin cortes.
import React, { useMemo } from "react";
import * as THREE from "three";
import { Etiqueta } from "../recetas";
import { zoomLog, texPunto, cl, Cam, Destello3D, entreCamaras, Escena, Foton3D, HazVolumen, lerp, lerpV, Particulas, proyectar, puntoEn, Rayo3D, resorte, salida, suave, texCanvas, texRuido, V3 } from "../kit3d";
import { mulberry32 } from "../../comun3d";

type C = { t: number; u: number; dur: number; p: any; plan: any };
const LUNA = "#CFE3FF", VERDE_OJO = "#A6F27E", RETINA = "#C77F9A", TAPETUM = "#3A98B8", BASTON = "#7FA8FF", CONO = "#FFB86B";
const rad = (g: number) => (g * Math.PI) / 180;

// ── Texturas del ojo ──
const texIris = () => texCanvas(512, 512, (g, w) => {
  const r = mulberry32(11), c = w / 2;
  const gr = g.createRadialGradient(c, c, 0, c, c, c);
  gr.addColorStop(0, "#F6FB9C"); gr.addColorStop(0.35, "#C7E04F"); gr.addColorStop(0.7, "#7FB02F"); gr.addColorStop(0.93, "#3C6A1E"); gr.addColorStop(1, "#16280E");
  g.fillStyle = gr; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 900; i++) {                        // fibras radiales con largos y brillos distintos
    const a = r() * Math.PI * 2, r0 = c * (0.12 + r() * 0.25), r1 = c * (0.55 + r() * 0.42);
    g.strokeStyle = `rgba(${r() > 0.5 ? "30,60,10" : "250,255,170"},${0.07 + r() * 0.2})`; g.lineWidth = 0.6 + r() * 1.6;
    g.beginPath(); g.moveTo(c + Math.cos(a) * r0, c + Math.sin(a) * r0); g.lineTo(c + Math.cos(a + (r() - 0.5) * 0.05) * r1, c + Math.sin(a + (r() - 0.5) * 0.05) * r1); g.stroke();
  }
  g.strokeStyle = "rgba(255,255,200,0.22)"; g.lineWidth = 3; g.beginPath(); g.arc(c, c, c * 0.42, 0, Math.PI * 2); g.stroke();   // collarete
  g.strokeStyle = "rgba(5,15,2,0.65)"; g.lineWidth = 16; g.beginPath(); g.arc(c, c, c * 0.985, 0, Math.PI * 2); g.stroke();       // anillo límbico
});
const texPiel = () => texCanvas(256, 256, (g, w) => {
  const r = mulberry32(5); g.fillStyle = "#808080"; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 2600; i++) { const x = r() * w, y = r() * w; g.strokeStyle = `rgba(${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},${0.08 + r() * 0.2})`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 8, y + 6 + r() * 14); g.stroke(); }
}, { repeat: [3, 3], srgb: false });
const texEsclera = () => texCanvas(256, 256, (g, w) => {
  const r = mulberry32(21); g.fillStyle = "#CFC8BC"; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(190,90,90,${0.05 + r() * 0.12})`; g.lineWidth = 1 + r() * 1.5; g.beginPath(); const x = r() * w, y = r() * w; g.moveTo(x, y); g.bezierCurveTo(x + 30, y + 10, x + 50, y + 40, x + 80, y + 50 + r() * 30); g.stroke(); }
}, {});

const unica = <T,>(f: () => T) => { let v: T | null = null; return () => v ?? (v = f()); };
const tPiel = unica(texPiel), tIrisU = unica(texIris), tEscU = unica(texEsclera), tRuido3 = unica(() => texRuido(3, 128, 0.6)), tRuido9 = unica(() => texRuido(9, 128, 0.4));
const PIEL = (rep = 1) => <meshPhysicalMaterial color="#1A2236" roughness={0.9} sheen={1} sheenColor={new THREE.Color("#8FB0E8")} sheenRoughness={0.45} bumpMap={tPiel()} bumpScale={rep * 0.6} />;

// ── El ojo: globo con córnea, iris con pupila vertical, cristalino, retina y tapetum ──
export type OjoP = { capas?: number; rx: number; luzOjo: number; corte?: number | null; apagado?: number; t: number; pupilaVisible?: boolean };
const R_IRIS = 0.47, RY_PUPILA = 0.3;
function geoIris(rx: number) {
  const s = new THREE.Shape(); s.absarc(0, 0, R_IRIS, 0, Math.PI * 2, false);
  const h = new THREE.Path(); h.absellipse(0, 0, Math.max(0.012, rx), RY_PUPILA, 0, Math.PI * 2, true, 0); s.holes.push(h);
  const g = new THREE.ShapeGeometry(s, 64); const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (2 * R_IRIS) + 0.5, p.getY(i) / (2 * R_IRIS) + 0.5);
  return g;
}
const Ojo: React.FC<OjoP & { escala?: number }> = ({ capas = 1, rx, luzOjo, corte = null, apagado = 0, t, escala = 1 }) => {
  const plano = useMemo(() => (corte === null ? null : new THREE.Plane(new THREE.Vector3(-1, 0, 0), corte)), [corte]);
  const planoTap = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.02), []);
  const cp = plano ? [plano] : [];
  const iris = useMemo(() => geoIris(Math.round(rx * 200) / 200), [Math.round(rx * 200)]); // eslint-disable-line
  const tIris = tIrisU(), tEsc = tEscU(), ruido = tRuido3();
  const esfera = (r: number, th0: number, th1: number) => { const g = new THREE.SphereGeometry(r, 72, 56, 0, Math.PI * 2, th0, th1 - th0); g.rotateX(Math.PI / 2); return g; };   // polo hacia +Z (el frente)
  const gEsclera = useMemo(() => esfera(1, 0.6, Math.PI), []), gCornea = useMemo(() => { const g = new THREE.SphereGeometry(0.8, 72, 40, 0, Math.PI * 2, 0, 0.82); g.rotateX(Math.PI / 2); g.translate(0, 0, 0.21); return g; }, []);
  const gRetina = useMemo(() => esfera(0.955, 1.55, 3.0), []), gTap = useMemo(() => esfera(0.972, 1.6, 3.05), []);
  const gCara = useMemo(() => { const sh = new THREE.Shape(); sh.absarc(0, 0, 1.0, 0.62, Math.PI * 2 - 0.62, false); sh.absarc(0, 0, 0.94, Math.PI * 2 - 0.62, 0.62, true); return new THREE.ShapeGeometry(sh, 64); }, []);
  const gArcoCornea = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 25 }, (_, i) => { const a = -0.8 + (1.6 * i) / 24; return new THREE.Vector3(0, 0.8 * Math.sin(a), 0.21 + 0.8 * Math.cos(a)); })), 64, 0.016, 8), []);
  const gLente = useMemo(() => { const g = new THREE.SphereGeometry(1, 48, 40); g.scale(0.36, 0.36, 0.27); g.translate(0, 0, 0.26); return g; }, []);
  const sombra = apagado;                                         // 0 con luz, 1 todo apagado
  return (
    <group scale={escala}>
      {/* esclera (por fuera) */}
      <mesh geometry={gEsclera} visible={capas > 0.03}><meshPhysicalMaterial map={tEsc} color="#D8D1C4" roughness={0.55} clearcoat={0.5} clearcoatRoughness={0.35} side={THREE.DoubleSide} transparent opacity={Math.max(0.0, capas)} clippingPlanes={cp} /></mesh>
      {corte !== null && corte < 0.06 && <mesh geometry={gCara} position={[corte - 0.002, 0, 0]} rotation={[0, -Math.PI / 2, 0]}><meshPhysicalMaterial map={tEsc} color="#E7DED0" roughness={0.7} bumpMap={ruido} bumpScale={1.6} roughnessMap={tRuido9()} side={THREE.DoubleSide} transparent opacity={capas * cl(1 - corte / 0.06)} /></mesh>}
      {/* retina: capa fina rosada, algo translúcida, sobre el tapetum */}
      <mesh geometry={gRetina} visible={capas > 0.03}><meshPhysicalMaterial color={new THREE.Color(RETINA).lerp(new THREE.Color("#3A3F4C"), sombra)} roughness={0.6} map={tRuido9()} roughnessMap={tRuido9()} bumpMap={ruido} bumpScale={1.4} sheen={0.6} sheenColor={new THREE.Color("#FFD0DE")} transparent opacity={0.85 * capas} emissive={new THREE.Color(RETINA)} emissiveIntensity={0.35 * (1 - sombra)} bumpMap={ruido} bumpScale={0.5} side={THREE.DoubleSide} clippingPlanes={cp} /></mesh>
      {/* tapetum lucidum: banda turquesa con brillo metálico detrás de la retina */}
      <mesh geometry={gTap}><meshPhysicalMaterial color={new THREE.Color(TAPETUM).lerp(new THREE.Color("#22303C"), sombra)} metalness={0.85 * (1 - sombra)} roughness={0.16 + 0.45 * sombra} iridescence={0.7 * (1 - sombra)} iridescenceIOR={1.6} envMapIntensity={2.2} emissive={new THREE.Color(TAPETUM)} emissiveMap={tRuido3()} emissiveIntensity={0.5 * (1 - sombra)} bumpMap={ruido} bumpScale={0.8} side={THREE.DoubleSide} clippingPlanes={cp} /></mesh>
      {/* iris con textura y pupila vertical */}
      <mesh geometry={iris} position={[0, 0, 0.56]}><meshPhysicalMaterial map={tIris} roughness={0.5} emissive={new THREE.Color(VERDE_OJO)} emissiveMap={tIris} emissiveIntensity={0.1 + 0.55 * luzOjo} side={THREE.DoubleSide} clippingPlanes={cp} /></mesh>
      {/* fondo oscuro tras la pupila y destello verde del tapetum cuando entra luz (eyeshine) */}
      <mesh position={[0, 0, 0.34]}><circleGeometry args={[0.52, 40]} /><meshBasicMaterial color="#020305" side={THREE.DoubleSide} clippingPlanes={cp} /></mesh>
      <mesh position={[0, 0, 0.36]} scale={[Math.max(0.05, rx / 0.3), 1, 1]}><circleGeometry args={[RY_PUPILA, 40]} /><meshBasicMaterial color={new THREE.Color(VERDE_OJO).multiplyScalar(2.2 * luzOjo)} transparent opacity={0.85 * luzOjo} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} clippingPlanes={cp} /></mesh>
      {/* cristalino: lente transparente con refracción */}
      <mesh geometry={gLente} visible={capas > 0.04}><meshPhysicalMaterial color="#EAF3FF" transmission={1} ior={1.43} thickness={0.6} roughness={0.02} attenuationColor={new THREE.Color("#F2E9B8")} attenuationDistance={2.5} transparent clippingPlanes={cp} /></mesh>
      {/* córnea en sección: el borde cortado muestra su grosor */}
      {corte !== null && corte < 0.06 && <mesh geometry={gArcoCornea} position={[corte - 0.004, 0, 0]}><meshPhysicalMaterial color="#D6EBFF" roughness={0.1} clearcoat={1} emissive={new THREE.Color("#9CC8FF")} emissiveIntensity={0.5} transparent opacity={0.85 * capas} /></mesh>}
      {/* córnea: cúpula transparente con reflejos */}
      <mesh geometry={gCornea} visible={capas > 0.04}><meshPhysicalMaterial color="#FFFFFF" transmission={0.97} ior={1.376} thickness={0.08} roughness={0} clearcoat={1} clearcoatRoughness={0} envMapIntensity={1.6} transparent side={THREE.DoubleSide} clippingPlanes={cp} /></mesh>
    </group>
  );
};

// ── Pelaje por capas (shell fur): copias de la malla desplazadas por la normal con hebras recortadas ──
const texHebras = unica(() => texCanvas(512, 512, (g, w) => {
  const r = mulberry32(31); g.fillStyle = "#000"; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 70000; i++) { const v = 60 + r() * 195; g.fillStyle = `rgb(${v},${v},${v})`; const x = r() * w, y = r() * w; g.fillRect(x, y, 2.2, 3.2); }
}, { srgb: false }));
function desplazar(geo: THREE.BufferGeometry, d: number) {
  const g = geo.clone(); if (!g.attributes.normal) g.computeVertexNormals();
  const p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * d, p.getY(i) + n.getY(i) * d, p.getZ(i) + n.getZ(i) * d);
  return g;
}
const CAPAS_PELO = 18;
const Peludo: React.FC<{ geo: THREE.BufferGeometry; pos?: V3; rot?: V3; esc?: V3; largo?: number; base?: string; punta?: string; rep?: number }> = ({ geo, pos = [0, 0, 0], rot = [0, 0, 0], esc = [1, 1, 1], largo = 0.045, base = "#3E4759", punta = "#C3CEE2", rep = 9 }) => {
  const minEsc = Math.max(...esc);
  const capas = useMemo(() => Array.from({ length: CAPAS_PELO }, (_, i) => desplazar(geo, ((i + 1) / CAPAS_PELO) * (largo / minEsc))), [geo, largo, minEsc]);
  const hebras = useMemo(() => { const t = texHebras().clone(); t.needsUpdate = true; t.repeat.set(rep, rep); return t; }, [rep]);
  return (
    <group position={pos} rotation={rot} scale={esc}>
      <mesh geometry={geo} castShadow receiveShadow><meshPhysicalMaterial color={base} roughness={0.95} sheen={0.6} sheenColor={new THREE.Color(punta)} sheenRoughness={0.6} bumpMap={tPiel()} bumpScale={0.4} /></mesh>
      {capas.map((g, i) => { const k = (i + 1) / CAPAS_PELO; return (
        <mesh key={i} geometry={g}><meshStandardMaterial color={new THREE.Color(base).lerp(new THREE.Color(punta), Math.pow(k, 1.4))} roughness={0.9} alphaMap={hebras} alphaTest={0.25 + 0.7 * k} transparent={false} /></mesh>); })}
    </group>
  );
};
const ESFERA = new THREE.SphereGeometry(1, 64, 48);

// ── El gato (gancho y cierre): cuerpo sentado, cabeza con mejillas y hocico, orejas, bigotes y cola ──
const Gato: React.FC<{ luzOjo: number; rx: number; t: number }> = ({ luzOjo, rx, t }) => {
  const cuerpo = useMemo(() => { const c = new THREE.SplineCurve([[0.0, 0], [0.38, 0.03], [0.56, 0.2], [0.55, 0.5], [0.44, 0.82], [0.3, 1.06], [0.2, 1.2], [0.0, 1.27]].map(([x, y]) => new THREE.Vector2(x, y))); return new THREE.LatheGeometry(c.getPoints(48), 72); }, []);
  const cola = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.3, 0.12, -0.25), new THREE.Vector3(0.72, 0.08, 0.05), new THREE.Vector3(0.86, 0.2, 0.42), new THREE.Vector3(0.62, 0.3, 0.66)]), 48, 0.075, 16), []);
  const pata = useMemo(() => new THREE.CapsuleGeometry(0.095, 0.5, 8, 24), []);
  const oreja = useMemo(() => { const g = new THREE.ConeGeometry(0.21, 0.42, 32, 4); g.scale(1, 1, 0.5); return g; }, []);
  const parpado = useMemo(() => new THREE.TorusGeometry(0.125, 0.026, 16, 48), []);
  return (
    <group>
      <Peludo geo={cuerpo} esc={[1, 1, 0.86]} />
      <Peludo geo={ESFERA} pos={[0, 0.78, 0.26]} esc={[0.34, 0.4, 0.28]} punta="#D3DCEB" />
      {[-1, 1].map((s) => <Peludo key={`p${s}`} geo={pata} pos={[s * 0.17, 0.33, 0.32]} rot={[0.1, 0, 0]} />)}
      {[-1, 1].map((s) => <Peludo key={`m${s}`} geo={ESFERA} pos={[s * 0.17, 0.06, 0.42]} esc={[0.12, 0.075, 0.16]} punta="#D3DCEB" largo={0.03} />)}
      <Peludo geo={ESFERA} pos={[0, 1.45, 0.12]} esc={[0.52, 0.44, 0.45]} />
      {[-1, 1].map((s) => <Peludo key={`c${s}`} geo={ESFERA} pos={[s * 0.25, 1.32, 0.24]} esc={[0.2, 0.16, 0.18]} largo={0.04} />)}
      {[-1, 1].map((s) => <Peludo key={`h${s}`} geo={ESFERA} pos={[s * 0.075, 1.27, 0.47]} esc={[0.09, 0.075, 0.08]} punta="#E0E7F2" largo={0.025} rep={16} />)}
      <Peludo geo={ESFERA} pos={[0, 1.2, 0.43]} esc={[0.075, 0.06, 0.06]} punta="#E0E7F2" largo={0.02} />
      <mesh position={[0, 1.335, 0.54]} scale={[0.05, 0.032, 0.03]}><sphereGeometry args={[1, 24, 16]} /><meshPhysicalMaterial color="#B97D8E" roughness={0.35} clearcoat={0.6} /></mesh>
      {[-1, 1].map((s) => (
        <group key={`o${s}`} position={[s * 0.3, 1.82, 0.02]} rotation={[0.12, s * 0.15, s * -0.3]}>
          <Peludo geo={oreja} largo={0.03} />
          <mesh position={[0, -0.03, 0.06]} scale={[0.7, 0.75, 0.6]} geometry={oreja}><meshPhysicalMaterial color="#5A3E4E" roughness={0.75} sheen={1} sheenColor={new THREE.Color("#C99AAE")} /></mesh>
        </group>
      ))}
      {[-1, 1].map((s) => [0, 1, 2].map((j) => (
        <mesh key={`b${s}${j}`} position={[s * 0.33, 1.26 - j * 0.03, 0.5]} rotation={[0, s * (0.2 + j * 0.05) * -1, s * (Math.PI / 2 + (j - 1) * 0.12)]}><cylinderGeometry args={[0.003, 0.0008, 0.5, 6]} /><meshPhysicalMaterial color="#E3EAF7" roughness={0.3} emissive={new THREE.Color("#8FB0E8")} emissiveIntensity={0.35} /></mesh>
      )))}
      {[-1, 1].map((s) => <group key={`e${s}`} position={[s * 0.2, 1.47, 0.47]}>
        <Ojo rx={rx} luzOjo={luzOjo} t={t} escala={0.12} />
        <mesh geometry={parpado} position={[0, 0, 0.055]}><meshPhysicalMaterial color="#141A28" roughness={0.6} clearcoat={0.3} /></mesh>
        <sprite position={[0, 0, 0.16]} scale={[0.24, 0.24, 1]}><spriteMaterial map={texPunto()} color={new THREE.Color(VERDE_OJO).multiplyScalar(1.8)} transparent opacity={0.4 * luzOjo} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>
      </group>)}
      <Peludo geo={cola} largo={0.04} />
    </group>
  );
};

const BLANCO_GATO = (() => { const o = new THREE.Object3D(); o.position.set(0, 1.35, 0.2); return o; })();
// ── Cuarto de noche (capas: polvo cercano, gato, piso con luz, ventana, pared con muebles, bokeh lejano) ──
const Cuarto: React.FC<{ luz: number; t: number }> = ({ luz, t }) => {
  const tex = tRuido9();
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[30, 30]} /><meshPhysicalMaterial color="#0C121E" roughness={0.55} clearcoat={0.4} clearcoatRoughness={0.4} bumpMap={tex} bumpScale={0.3} /></mesh>
      <mesh position={[0, 4, -3.4]}><planeGeometry args={[30, 12]} /><meshBasicMaterial color="#070B14" /></mesh>
      {/* muebles lejanos (siluetas que se desenfocan) */}
      <mesh position={[2.8, 1.1, -3.2]}><boxGeometry args={[1.4, 2.2, 0.5]} /><meshStandardMaterial color="#0A1020" roughness={0.9} /></mesh>
      <mesh position={[-3.4, 0.6, -3]}><boxGeometry args={[1.2, 1.2, 0.6]} /><meshStandardMaterial color="#0B1222" roughness={0.9} /></mesh>
      {/* ventana a la izquierda, con la luna */}
      <group position={[1.05, 2.05, -3.3]}>
        <mesh><planeGeometry args={[1.3, 1.8]} /><meshBasicMaterial color={new THREE.Color("#9DBDF2").multiplyScalar(0.2 + 1.05 * luz)} toneMapped={false} /></mesh>
        {[[0, 0, 1.36, 0.06], [0, 0, 0.06, 1.86], [0.68, 0, 0.08, 1.86], [-0.68, 0, 0.08, 1.86], [0, 0.93, 1.44, 0.08], [0, -0.93, 1.44, 0.08]].map((q, i) => <mesh key={i} position={[q[0], q[1], 0.03]}><boxGeometry args={[q[2], q[3], 0.08]} /><meshStandardMaterial color="#10192B" roughness={0.7} /></mesh>)}
      </group>
            <primitive object={BLANCO_GATO} />
      <spotLight position={[0.9, 2.3, -3.0]} target={BLANCO_GATO} angle={0.5} penumbra={0.7} intensity={520 * luz} color="#CFE3FF" distance={14} decay={1.6} castShadow shadow-bias={-0.0005} />
      <spotLight position={[-1.6, 2.4, -2.2]} target={BLANCO_GATO} angle={0.45} penumbra={0.8} intensity={160 * luz} color="#9EC5FF" distance={10} decay={1.6} />
      <pointLight position={[1.6, 1.6, 2.4]} intensity={2.2 * (0.3 + luz)} color="#3B5B9A" distance={8} decay={1.5} />
      <Particulas n={140} semilla={4} caja={[[-0.6, 0.1, -3], [1.8, 2.6, 0.2]]} t={t} color="#CFE3FF" tam={0.03} deriva={[0.02, 0.05, 0]} opacidad={0.7 * luz} />
      <Particulas n={30} semilla={7} caja={[[-1.5, 0.2, 2.6], [1.5, 2.4, 3.6]]} t={t} color="#CFE3FF" tam={0.09} deriva={[0.03, 0.04, 0]} opacidad={0.35 * luz} />
      {[[3.4, 2.4, -3, "#3B82F6"], [-4, 3.3, -3.2, "#60A5FA"], [4.6, 1.2, -3.1, "#1D4ED8"]].map((b, i) => <sprite key={i} position={[b[0] as number, b[1] as number, b[2] as number]} scale={[1.6, 1.6, 1]}><spriteMaterial color={b[3] as string} transparent opacity={0.16 * (0.4 + luz)} depthWrite={false} blending={THREE.AdditiveBlending} /></sprite>)}
    </group>
  );
};

const CAM_GATO: Cam[] = [
  { pos: [0.45, 1.0, 5.4], look: [0.05, 1.45, 0.2], fov: 30, foco: [0, 1.45, 0.5], bokeh: 1.6 },
  { pos: [-0.21, 1.47, 1.15], look: [-0.21, 1.46, 0.55], fov: 26, foco: [-0.21, 1.46, 0.6], bokeh: 1.2 },
];
const LUZ_NOCHE = { llave: [-2.5, 2.5, 3] as V3, colorLlave: "#7FA6E8", intLlave: 0.45, rim: [-1.2, 2.6, -2.2] as V3, colorRim: "#CFE3FF", intRim: 40, ambiente: "#0E1830", intAmb: 0.35 };

// 1. Gancho: el gato mira a cámara con los ojos brillando; la cámara entra al ojo (zoom macro).
const GatoNoche: React.FC<{ c: C }> = ({ c }) => {
  const k = c.u;
  const cam = entreCamaras(CAM_GATO[0], CAM_GATO[1], Math.pow(k, 1.3), 0.06);
  return <Escena cam={cam} luz={LUZ_NOCHE} fondo={["#0A1020", "#05070B"]} bloom={0.55} sombra={{ y: 0.002, escala: 6, opacidad: 0.8 }} niebla={["#070B14", 9, 22]}>
    <Cuarto luz={0.8} t={c.t} />
    <Gato luzOjo={0.6 + 0.4 * k} rx={0.17} t={c.t} />
  </Escena>;
};

// 2. Pupila macro: la pupila vertical se agranda hasta casi un círculo; entran más rayos.
const CAM_MACRO: Cam = { pos: [0, 0.02, 2.5], look: [0, 0.02, 0.4], fov: 26, bokeh: 3 };
const Pupila: React.FC<{ c: C }> = ({ c }) => {
  const kp = suave((c.u - 0.1) / 0.8);
  const rx = lerp(0.03, 0.26, kp);
  const cam = entreCamaras({ ...CAM_MACRO, pos: [0.05, 0.03, 2.0], fov: 24, bokeh: 0.8, foco: [0, 0.02, 0.9] }, { ...CAM_MACRO, pos: [0, 0.02, 2.7] }, c.u);
  const piel = useMemo(() => {
    const s = new THREE.Shape(); s.moveTo(-3, -3); s.lineTo(3, -3); s.lineTo(3, 3); s.lineTo(-3, 3); s.closePath();
    const h = new THREE.Path(); h.moveTo(-0.66, 0); h.bezierCurveTo(-0.4, 0.5, 0.4, 0.52, 0.7, 0.02); h.bezierCurveTo(0.4, -0.5, -0.4, -0.5, -0.66, 0); s.holes.push(h);
    return new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 8, curveSegments: 40 });
  }, []);
  const rayos = [-0.9, -0.5, -0.15, 0.15, 0.5, 0.9];
  const pPupila = proyectar(cam, [rx * 0.9, 0.12, 0.6]);
  return <>
    <Escena cam={cam} luz={{ llave: [-2.5, 1.4, 3], colorLlave: "#DDEBFF", intLlave: 1.6, rim: [2.5, 2, 1.5], colorRim: "#60A5FA", intRim: 14, ambiente: "#10192F", intAmb: 0.4 }} fondo={["#0B1222", "#05070B"]} bloom={0.6}>
      <Ojo rx={rx} luzOjo={0.4 + 0.5 * kp} t={c.t} />
      <mesh geometry={piel} position={[0, 0, 0.74]}>{PIEL(2)}</mesh>
      {rayos.map((j, i) => { const k = cl((c.t - 0.2 - i * 0.12) / 0.7); const visible = Math.abs(j) < 0.28 + kp * 0.8; return visible ? <Rayo3D key={i} pts={[[j * 1.4 - 0.5, j * 0.9 + 0.7, 2.4], [j * 0.45, j * 0.3, 0.62]]} k={k} color={LUNA} ancho={0.0045} intensidad={1.5} halo={4} /> : null; })}
      <Particulas n={50} semilla={3} caja={[[-1, -1, 1], [1, 1, 2.2]]} t={c.t} color="#CFE3FF" tam={0.03} opacidad={0.5} />
    </Escena>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <Etiqueta x={pPupila.x} y={pPupila.y} lx={pPupila.x + 140} ly={pPupila.y - 280} texto="pupila" k={cl((c.t - c.dur * 0.35) / 0.8)} color={c.plan.paleta.acento2} ancla="centro" />
    </svg>
  </>;
};

// ── Mundo del ojo en corte (planos 3 a 6) ──
const PARCHE_DIR = new THREE.Vector3(-0.42, 0.2, -0.88).normalize();
const PS = 0.3;
const PARCHE_POS: V3 = [PARCHE_DIR.x * 0.955, PARCHE_DIR.y * 0.955, PARCHE_DIR.z * 0.955];
const orbita = (az: number, d: number, y = 0, look: V3 = [0, 0, 0]): V3 => [look[0] + Math.sin(rad(az)) * d, look[1] + y, look[2] + Math.cos(rad(az)) * d];
const RAYOS_Y = [0.2, 0, -0.2];
/** Camino de un rayo en el plano del corte: aire → córnea (se dobla) → pupila → cristalino (se dobla más) → retina. */
const caminoRayo = (y: number): V3[] => [[-0.012, y * 1.5, 3.2], [-0.012, y * 1.26, 1.04], [-0.012, y * 1.0, 0.56], [-0.012, y * 0.72, 0.36], [-0.012, y * 0.5, 0.12], [-0.012, 0.0, -0.95]];

const RODS = (() => { const r = mulberry32(8); const a: { x: number; z: number; cono: boolean; h: number }[] = []; for (let i = 0; i < 13; i++) for (let j = 0; j < 9; j++) a.push({ x: (i - 6) * 0.028 + (r() - 0.5) * 0.008 + (j % 2) * 0.012, z: (j - 4) * 0.03 + (r() - 0.5) * 0.008, cono: (i + j * 2) % 6 === 3, h: 0.045 + r() * 0.012 }); return a; })();
const masCentral = (cono: boolean, dx = 0, dz = 0) => RODS.filter((q) => q.cono === cono).sort((a, b) => Math.hypot(a.x - dx, a.z - dz) - Math.hypot(b.x - dx, b.z - dz))[0];
const Parche: React.FC<{ t: number; fotonT: (i: number) => number; rebote: boolean; activo: number; apagado?: number }> = ({ t, fotonT, rebote, activo, apagado = 0 }) => {
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), PARCHE_DIR.clone().negate()), []);
  const rods = RODS;
  return (
    <group position={PARCHE_POS} quaternion={q} scale={PS}>
      {rods.map((r, i) => r.cono
        ? <mesh key={i} position={[r.x, r.h * 0.4, r.z]} castShadow><coneGeometry args={[0.016, r.h * 0.82, 32]} /><meshPhysicalMaterial color={CONO} roughness={0.6} roughnessMap={tRuido9()} bumpMap={tRuido3()} bumpScale={1.0} sheen={0.7} sheenColor={new THREE.Color("#FFE0B8")} clearcoat={0.08} emissive={new THREE.Color(CONO)} emissiveIntensity={0.4} /></mesh>
        : <group key={i} position={[r.x, r.h / 2, r.z]}>
            <mesh castShadow><capsuleGeometry args={[0.0075, r.h - 0.015, 8, 20]} /><meshPhysicalMaterial color={BASTON} roughness={0.62} roughnessMap={tRuido9()} bumpMap={tRuido3()} bumpScale={1.1} sheen={0.9} sheenRoughness={0.45} sheenColor={new THREE.Color("#D9E6FF")} clearcoat={0.08} thickness={0.04} attenuationColor="#7A86C8" attenuationDistance={0.05} transmission={0.2} emissive={new THREE.Color(BASTON)} emissiveIntensity={0.1} /></mesh>
            <mesh scale={[1, 1, 1]}><capsuleGeometry args={[0.0095, r.h - 0.012, 6, 12]} /><meshBasicMaterial color={new THREE.Color(BASTON).lerp(new THREE.Color("#FFFFFF"), 0.2).multiplyScalar(1.15 * fotonT(i))} transparent opacity={Math.min(0.5, fotonT(i) * 0.5)} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} /></mesh>
          </group>)}
    </group>
  );
};
// Campo de bastones y conos alrededor del parche: la pared de la retina se resuelve en células al acercarse.
const CampoRetina: React.FC<{ apagado?: number }> = ({ apagado = 0 }) => {
  const { bast, conos } = useMemo(() => {
    const r = mulberry32(77), eje = PARCHE_DIR.clone(), b: THREE.Matrix4[] = [], c: THREE.Matrix4[] = [];
    const up = new THREE.Vector3(0, 1, 0), tmp = new THREE.Vector3(1, 0, 0);
    const u1 = new THREE.Vector3().crossVectors(eje, tmp).normalize(), u2 = new THREE.Vector3().crossVectors(eje, u1).normalize();
    const paso = 0.012;
    for (let i = -54; i <= 54; i++) for (let j = -58; j <= 58; j++) {
      const a = i * paso + (j % 2) * paso * 0.5 + (r() - 0.5) * paso * 0.3, bb = j * paso * 0.9 + (r() - 0.5) * paso * 0.3, d = Math.hypot(a, bb);
      if (d > 0.62 || d < 0.056) continue;
      const n = eje.clone().add(u1.clone().multiplyScalar(a)).add(u2.clone().multiplyScalar(bb)).normalize();
      const h = (0.045 + r() * 0.012) * PS, cono = r() < 0.07;
      const pos = n.clone().multiplyScalar(0.955 - h / 2 - 0.002);
      const q = new THREE.Quaternion().setFromUnitVectors(up, n.clone().negate());
      const m = new THREE.Matrix4().compose(pos, q, new THREE.Vector3(1, h / (0.05 * PS), 1));
      (cono ? c : b).push(m);
    }
    return { bast: b, conos: c };
  }, []);
  const refB = React.useRef<THREE.InstancedMesh>(null), refC = React.useRef<THREE.InstancedMesh>(null);
  React.useLayoutEffect(() => { bast.forEach((m, i) => refB.current?.setMatrixAt(i, m)); conos.forEach((m, i) => refC.current?.setMatrixAt(i, m)); if (refB.current) refB.current.instanceMatrix.needsUpdate = true; if (refC.current) refC.current.instanceMatrix.needsUpdate = true; }, [bast, conos]);
  return <>
    <instancedMesh ref={refB} args={[undefined, undefined, bast.length]}><capsuleGeometry args={[0.0075 * PS, 0.035 * PS, 6, 12]} /><meshPhysicalMaterial color={new THREE.Color(BASTON).lerp(new THREE.Color("#3A3F4C"), apagado)} roughness={0.62} roughnessMap={tRuido9()} bumpMap={tRuido3()} bumpScale={1.1} sheen={0.9} sheenRoughness={0.45} sheenColor={new THREE.Color("#D9E6FF")} clearcoat={0.08} thickness={0.04} attenuationColor="#7A86C8" attenuationDistance={0.05} emissive={new THREE.Color(BASTON)} emissiveIntensity={0.12 * (1 - apagado)} /></instancedMesh>
    <instancedMesh ref={refC} args={[undefined, undefined, conos.length]}><coneGeometry args={[0.016 * PS, 0.04 * PS, 28]} /><meshPhysicalMaterial color={CONO} roughness={0.6} roughnessMap={tRuido9()} bumpMap={tRuido3()} bumpScale={1.0} sheen={0.7} sheenColor={new THREE.Color("#FFE0B8")} emissive={new THREE.Color(CONO)} emissiveIntensity={0.3 * (1 - apagado)} /></instancedMesh>
  </>;
};
const ARR: V3 = [0, 1, 0];
void ARR; void lerpV; void puntoEn;

const MundoOjo: React.FC<{ capas?: number; bloom?: number; parche?: boolean; corte: number; apagado?: number; rx: number; luzOjo: number; t: number; hijos?: React.ReactNode; cam: Cam; actPar?: (i: number) => number; rebote?: boolean; activoTap?: number }> = ({ capas = 1, bloom = 0.6, parche = true, corte, apagado = 0, rx, luzOjo, t, hijos, cam, actPar = () => 0, rebote = false, activoTap = 0 }) => (
  <Escena cam={cam} luz={{ llave: [3, 2.5, 3], colorLlave: "#E4EEFF", intLlave: 1.2, rim: [-1.5, 3, -3], colorRim: "#60A5FA", intRim: 16, ambiente: "#101B33", intAmb: 0.55 }} fondo={["#0E1626", "#05070B"]} bloom={bloom} grano={0.12}>
    <pointLight position={[-0.15, 0.1, -0.1]} intensity={1.6 * (1 - apagado)} color="#BFD6FF" distance={3} decay={1.5} />
    <Ojo capas={capas} rx={rx} luzOjo={luzOjo} corte={corte} apagado={apagado} t={t} />
    {parche && <Parche t={t} fotonT={actPar} rebote={rebote} activo={activoTap} apagado={apagado} />}
    {parche && <CampoRetina apagado={apagado} />}
    {hijos}
    <Particulas n={60} semilla={2} caja={[[-2.5, -1.5, -1.5], [2.5, 1.5, 3]]} t={t} color="#9EC5FF" tam={0.03} opacidad={0.45} />
    <Particulas n={34} semilla={5} caja={[[-5, -4, -5], [5, 4, 5]]} t={t} color="#60A5FA" tam={0.11} opacidad={0.28} />
  </Escena>
);

// 3. Corte del ojo: el globo se abre y tres rayos cruzan córnea y cristalino hasta la retina.
const CorteOjo: React.FC<{ c: C }> = ({ c }) => {
  const corte = lerp(1.3, 0, suave((c.t - 0.15) / 1.2));
  const az = lerp(38, 80, suave(c.t / 2.6)) + 10 * suave(c.u);
  const cam: Cam = { pos: orbita(az, lerp(9.2, 8.0, suave(c.u)), 0.0, [0, 0, 0.1]), look: [0, 0, 0.1], fov: 30, foco: [0, 0, 0.3], bokeh: 2.2 };
  const kr = (i: number) => cl((c.t - 1.35 - i * 0.18) / 2.0);
  const a = c.plan.paleta.acento2;
  const P = { cor: proyectar(cam, [-0.01, 0.8 * Math.sin(0.45), 0.21 + 0.8 * Math.cos(0.45)]), cri: proyectar(cam, [-0.01, 0.2, 0.45]), ret: proyectar(cam, [-0.45, 0.14, -0.82]) };
  return <>
    <MundoOjo parche={false} corte={corte} rx={0.22} luzOjo={0.5} t={c.t} cam={cam} hijos={<>{RAYOS_Y.map((y, i) => <React.Fragment key={i}><Rayo3D pts={caminoRayo(y)} k={kr(i)} color={LUNA} ancho={0.006} intensidad={1.8} halo={4} /><Foton3D pts={caminoRayo(y)} k={cl((c.t - 1.35 - i * 0.18) / 2.0)} color={LUNA} r={0.022} intensidad={2.5} /></React.Fragment>)}<Destello3D p={[-0.01, 0, -0.95]} t={c.t} t0={3.3} color="#F08CA2" r={0.28} /></>} />
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, opacity: cl((c.dur - c.t) / 0.4) }}>
      <Etiqueta x={P.cor.x} y={P.cor.y} lx={P.cor.x - 40} ly={P.cor.y - 160} texto="córnea" k={cl((c.t - 1.8) / 0.7)} color={a} ancla="centro" />
      <Etiqueta x={P.cri.x} y={P.cri.y} lx={P.cri.x + 40} ly={P.cri.y - 300} texto="cristalino" k={cl((c.t - 2.3) / 0.7)} color={a} ancla="centro" />
      <Etiqueta x={P.ret.x} y={P.ret.y} lx={P.ret.x - 20} ly={P.ret.y - 200} texto="retina" k={cl((c.t - 3.0) / 0.7)} color={a} ancla="centro" />
    </svg>
  </>;
};

// Patch local (x a lo ancho, z a lo largo, y hacia el cristalino) → mundo.
const Q_PARCHE = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), PARCHE_DIR.clone().negate());
const loc = (x: number, y: number, z: number): V3 => { const v = new THREE.Vector3(x * PS, y * PS, z * PS).applyQuaternion(Q_PARCHE); return [PARCHE_POS[0] + v.x, PARCHE_POS[1] + v.y, PARCHE_POS[2] + v.z]; };
const CAM_ANCHA: Cam = { pos: orbita(90, 8.0, 0, [0, 0, 0.1]), look: [0, 0, 0.1], fov: 30, foco: [0, 0, 0.3], bokeh: 2.2 };
const CAM_RETINA: Cam = { pos: loc(0.2, 0.82, 0.5), look: loc(0, 0.03, 0), fov: 30, foco: loc(0, 0.03, 0), bokeh: 3.6 };

// 4. Retina: la cámara baja de escala hasta la capa de bastones y conos; los fotones los encienden.
const Retina: React.FC<{ c: C }> = ({ c }) => {
  // Arranque suave y llegada larga: el tramo final (entrar al campo de bastones) es el que más cambia la imagen.
  // El giro de la cámara se hace lejos (primera mitad) y el acercamiento después: así ningún tramo cambia la imagen de golpe.
  const z0 = zoomLog(CAM_ANCHA, CAM_RETINA, c.u, (k) => 0.3 + 0.56 * (0.55 * k + 0.45 * suave(k)), (k) => suave(cl(0.45 + k * 1.2)));
  const cam = { ...z0, bokeh: (z0.bokeh ?? 3) + 9 * Math.sin(Math.PI * suave(c.u)) };
  const act = (i: number) => suave((c.t - 2.0 - (i % 13) * 0.08) / 1.4) * (1 - 0.5 * cl((c.t - 3.2 - (i % 13) * 0.05) / 0.6));
  const a = c.plan.paleta.acento2;
  const rB = masCentral(false, 0.06, 0.02);
  // Cono para la etiqueta: el más cercano a la cámara entre los que quedan en el centro del cuadro (no lo tapa ningún bastón).
  const rC = RODS.filter((q) => q.cono).map((q) => ({ q, p: proyectar(cam, loc(q.x, q.h * 0.45, q.z)) })).filter(({ p }) => p.x > 260 && p.x < 820 && p.y > 520 && p.y < 1150).sort((a, b) => a.p.z - b.p.z)[0]?.q ?? masCentral(true);
  const pB = proyectar(cam, loc(rB.x, rB.h * 0.85, rB.z)), pC = proyectar(cam, loc(rC.x, rC.h * 0.45, rC.z));
  return <>
    <MundoOjo capas={1 - suave((c.u - 0.22) / 0.3)} bloom={0.4} corte={0} rx={0.22} luzOjo={0.5} t={c.t} cam={cam} actPar={act} activoTap={0.3} />
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <Etiqueta x={pB.x} y={pB.y} lx={Math.min(760, pB.x + 160)} ly={pB.y - 300} texto="bastones" k={cl((c.t - 2.2) / 0.7)} color={a} ancla="centro" />
      <Etiqueta x={pC.x} y={pC.y} lx={Math.max(200, pC.x - 230)} ly={Math.min(1220, pC.y + 190)} texto="conos" k={cl((c.t - 2.7) / 0.7)} color={a} ancla="centro" />
    </svg>
  </>;
};

// 5. Tapetum: los fotones rebotan en la capa turquesa y encienden los bastones por segunda vez.
const Tapetum: React.FC<{ c: C }> = ({ c }) => {
  const cam = entreCamaras(CAM_RETINA, { pos: loc(0.0, 0.62, 0.22), look: loc(0, 0.02, 0), fov: 30, foco: loc(0, 0.03, 0), bokeh: 3.6 }, c.u);
  const colX = [-0.12, -0.06, 0, 0.06, 0.12];
  const tBaja = (j: number) => 0.3 + j * 0.45;
  const act = (i: number) => { const j = Math.max(0, Math.min(4, Math.round(((i % 13) - 6) / 3 + 2))); const tb = tBaja(j); return 0.2 + 0.8 * Math.max(cl((c.t - tb - 0.8) / 0.25) * (1 - cl((c.t - tb - 1.2) / 0.5)), cl((c.t - tb - 1.5) / 0.25)); };
  const fotones = colX.map((x, j) => { const pts = [loc(x, 0.22, 0.0), loc(x, 0.0, 0.0), loc(x + 0.012, 0.22, 0.0)]; return { pts, k: cl((c.t - tBaja(j)) / 1.9) }; });
  const a = c.plan.paleta.acento2, pT = proyectar(cam, loc(0.026, -0.05, 0.016));
  return <>
    <MundoOjo capas={0} bloom={0.4} corte={0} rx={0.22} luzOjo={0.5} t={c.t} cam={cam} actPar={act} activoTap={cl(c.t / 1)} hijos={<>{fotones.map((f, j) => <React.Fragment key={j}><Rayo3D pts={f.pts} k={f.k} k0={Math.max(0, f.k - 0.5)} color={LUNA} ancho={0.0005} intensidad={1.6} halo={2.5} /><Foton3D pts={f.pts} k={f.k} color={LUNA} r={0.0026} estela={0.08} intensidad={2} /><Destello3D p={loc(colX[j], 0, 0)} t={c.t} t0={tBaja(j) + 0.95} color={TAPETUM} r={0.016} dur={0.8} /></React.Fragment>)}</>} />
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <Etiqueta x={pT.x} y={pT.y} lx={Math.min(800, Math.max(280, pT.x - 60))} ly={Math.min(1180, pT.y - 220)} texto="tapetum lucidum" k={cl((c.t - 0.6) / 0.7)} color={TAPETUM} ancla="centro" />
    </svg>
  </>;
};

// 6. Sin nada de luz: los rayos se apagan; retina y tapetum quedan sin brillo antes del sello.
const SinLuz: React.FC<{ c: C }> = ({ c }) => {
  const ap = suave((c.u - 0.02) / 0.3);
  const cam = entreCamaras({ pos: orbita(104, 7.4, -0.1, [0, 0, 0.1]), look: [0, 0, 0.1], fov: 30, bokeh: 2.2 }, { pos: orbita(50, 11.8, 0.32, [0, 0, 0.1]), look: [0, 0, 0.1], fov: 30, bokeh: 2.2 }, c.u);
  const oscuro = 1 - 0.55 * ap;
  return <>
    <MundoOjo corte={0} apagado={ap} rx={0.28} luzOjo={0.1 * (1 - ap)} t={c.t} cam={cam} hijos={<>{RAYOS_Y.map((y, i) => <Rayo3D key={i} pts={caminoRayo(y)} k={1} k0={cl(ap * 1.25 - i * 0.05)} color={LUNA} ancho={0.012} intensidad={2.6 * (1 - ap)} />)}</>} />
    <div style={{ position: "absolute", inset: 0, background: `rgba(3,5,10,${1 - oscuro})`, pointerEvents: "none" }} />
  </>;
};

// 7. Remate: el cuarto, la ventana se oscurece y el brillo de los ojos se apaga con ella (es luz devuelta).
const RemateGato: React.FC<{ c: C }> = ({ c }) => {
  const luz = lerp(0.8, 0.0, suave((c.u - 0.05) / 0.7));
  const cam = entreCamaras({ pos: [0.04, 1.6, 2.1], look: [0.02, 1.58, 0.4], fov: 26, foco: [0.2, 1.6, 0.5], bokeh: 5 }, { pos: [-0.5, 1.42, 3.6], look: [-0.05, 1.45, 0.3], fov: 30, foco: [0, 1.58, 0.45], bokeh: 4 }, 0.6 * c.u + 0.4 * suave(c.u)); // termina todavía en movimiento: no hay cuadro final quieto
  return <Escena cam={cam} luz={{ ...LUZ_NOCHE, intRim: 22 * luz + 4, intLlave: 0.6 * luz, intAmb: 0.35 * Math.max(0.2, luz / 0.8) }} fondo={["#0A1020", "#05070B"]} bloom={0.55} sombra={{ y: 0.002, escala: 6, opacidad: 0.8 }} niebla={["#070B14", 6, 16]}>
    <Cuarto luz={luz} t={c.t} />
    <Gato luzOjo={luz / 0.8} rx={lerp(0.17, 0.26, suave(c.u))} t={c.t} />
  </Escena>;
};

export const ESCENAS: Record<string, React.FC<{ c: C }>> = {
  "gato-noche": GatoNoche, pupila: Pupila, "corte-ojo": CorteOjo, retina: Retina, tapetum: Tapetum, "sin-luz": SinLuz, "remate-gato": RemateGato,
};
void salida; void resorte;

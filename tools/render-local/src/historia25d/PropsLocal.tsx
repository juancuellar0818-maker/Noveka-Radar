// Props del lote de 15 (rama explorar/historias-2.5d): notas con texto (cuaderno, vaso, cartón, ficha,
// pizarra, bolsa, mano), celular con el chat de cada historia y objetos clave del nicho.
// Todo se dibuja en canvas y geometría simple en cada render; los textos son de ejemplo.
import React, { useMemo } from "react";
import * as THREE from "three";
import { Arepa, B, CajaRegalo, Camiseta, Cy, Disco, Marco, Mata, mt, Pescado, Reloj, Rollo, Sp, Tamal } from "./kits";

type V3 = [number, number, number];
export type Burbuja = { t: string; mia?: boolean };
export type PropLocal =
  | { tipo: "nota"; pos: V3; posHasta?: V3; rot?: number; estilo: "papel" | "cuaderno" | "vaso" | "carton" | "ficha" | "pizarra" | "bolsa" | "calendario"; lineas: string[]; tam?: number; borrable?: boolean; vertical?: boolean }
  | { tipo: "chat"; pos: V3; rot: V3; titulo: string; burbujas: Burbuja[]; brillo?: number }
  | { tipo: "objeto"; clase: string; pos: V3; posHasta?: V3; rot?: number; esc?: number; color?: string; texto?: string };

const cacheT = new Map<string, THREE.Texture>();
function lienzo(k: string, w: number, h: number, dibujar: (g: CanvasRenderingContext2D) => void) {
  if (cacheT.has(k)) return cacheT.get(k)!;
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  dibujar(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  cacheT.set(k, t);
  return t;
}

const FONDOS: Record<string, { fondo: string; tinta: string; fuente: string; renglon?: string }> = {
  papel: { fondo: "#FBF7EE", tinta: "#1E3A8A", fuente: "italic 700 50px 'Comic Sans MS', 'Segoe Print', cursive" },
  cuaderno: { fondo: "#FFFDF5", tinta: "#1E3A8A", fuente: "italic 700 50px 'Comic Sans MS', 'Segoe Print', cursive", renglon: "rgba(59,130,246,0.35)" },
  vaso: { fondo: "#F8FAFC", tinta: "#111827", fuente: "700 56px 'Comic Sans MS', 'Segoe Print', cursive" },
  carton: { fondo: "#C9A27A", tinta: "#1B1B22", fuente: "700 56px 'Comic Sans MS', 'Segoe Print', cursive" },
  ficha: { fondo: "#FDE68A", tinta: "#1B1B22", fuente: "700 52px 'Comic Sans MS', 'Segoe Print', cursive" },
  pizarra: { fondo: "#26402F", tinta: "#F8FAFC", fuente: "700 54px 'Comic Sans MS', 'Segoe Print', cursive" },
  bolsa: { fondo: "#F4F1E8", tinta: "#1B1B22", fuente: "700 56px 'Comic Sans MS', 'Segoe Print', cursive" },
  calendario: { fondo: "#F8FAFC", tinta: "#C2412D", fuente: "900 90px 'Archivo Black', Arial" },
};

function texNota(estilo: string, lineas: string[], borrado: number) {
  const f = FONDOS[estilo] ?? FONDOS.papel;
  const q = Math.round(borrado * 10) / 10;
  return lienzo(`nota${estilo}${lineas.join("|")}${q}`, 512, 512, (g) => {
    g.fillStyle = f.fondo; g.fillRect(0, 0, 512, 512);
    if (f.renglon) { g.strokeStyle = f.renglon; g.lineWidth = 3; for (let y = 70; y < 512; y += 72) { g.beginPath(); g.moveTo(0, y + 18); g.lineTo(512, y + 18); g.stroke(); } }
    if (estilo === "pizarra") { g.strokeStyle = "#8A5634"; g.lineWidth = 26; g.strokeRect(0, 0, 512, 512); }
    if (estilo === "calendario") { g.fillStyle = "#C2412D"; g.fillRect(0, 0, 512, 110); g.fillStyle = "#F8FAFC"; g.font = "800 54px 'Inter Tight', Arial"; g.textAlign = "center"; g.fillText("DICIEMBRE", 256, 76); }
    g.fillStyle = f.tinta; g.font = f.fuente; g.textAlign = estilo === "calendario" ? "center" : "left";
    lineas.forEach((l, i) => {
      g.save();
      if (estilo === "calendario") { g.translate(256, 250 + i * 120); } else { g.translate(34, 82 + i * 72); g.rotate(-0.03 + (i % 3) * 0.015); }
      // borrado: las primeras líneas se corren o desaparecen
      const k = Math.max(0, Math.min(1, borrado * 1.25 - (i / Math.max(1, lineas.length - 1)) * 0.95)); // borra la mitad de arriba; las últimas líneas quedan corridas
      g.globalAlpha = 1 - k * 0.9;
      if (k > 0) g.filter = `blur(${(k * 6).toFixed(1)}px)`;
      g.fillText(l, 0, 0);
      g.restore();
    });
  });
}

const Nota: React.FC<{ p: Extract<PropLocal, { tipo: "nota" }>; falla: number }> = ({ p, falla }) => {
  const tam = p.tam ?? (p.estilo === "pizarra" ? 0.8 : p.estilo === "calendario" ? 0.32 : 0.24);
  const m = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 1, map: texNota(p.estilo, p.lineas, p.borrable ? falla : 0) }), [p.estilo, p.lineas.join(), p.borrable ? Math.round(falla * 10) : 0]);
  if (p.estilo === "vaso") {
    return (
      <group position={p.pos} rotation={[0, p.rot ?? 0, 0]}>
        <mesh material={m} castShadow position={[0, 0.07, 0]}><cylinderGeometry args={[0.05, 0.04, 0.14, 24, 1, true]} /></mesh>
        <Cy p={[0, 0.002, 0]} r1={0.04} h={0.004} c="#F8FAFC" />
      </group>
    );
  }
  if (p.vertical || p.estilo === "pizarra" || p.estilo === "calendario") {
    return <mesh position={p.pos} rotation={[0, p.rot ?? 0, 0]} material={m} castShadow><planeGeometry args={[tam, tam]} /></mesh>;
  }
  return <mesh position={p.pos} rotation={[-Math.PI / 2, 0, p.rot ?? 0]} material={m} receiveShadow castShadow><planeGeometry args={[tam, tam]} /></mesh>;
};

function texChat(titulo: string, burbujas: Burbuja[]) {
  return lienzo(`chat${titulo}${burbujas.map((b) => b.t).join("|")}`, 540, 1080, (g) => {
    g.fillStyle = "#0B141A"; g.fillRect(0, 0, 540, 1080);
    g.fillStyle = "#1F2C34"; g.fillRect(0, 0, 540, 130);
    g.fillStyle = "#F8FAFC"; g.font = "700 38px Inter, Arial"; g.fillText(titulo, 110, 78);
    g.fillStyle = "#60A5FA"; g.beginPath(); g.arc(60, 66, 32, 0, Math.PI * 2); g.fill();
    let y = 170;
    for (const b of burbujas) {
      g.font = "500 34px Inter, Arial";
      const palabras = b.t.split(" "); const lineas: string[] = []; let l = "";
      for (const w of palabras) { const p = l ? l + " " + w : w; if (g.measureText(p).width > 340) { lineas.push(l); l = w; } else l = p; }
      if (l) lineas.push(l);
      const w = 390, h = 30 + lineas.length * 44, x = b.mia ? 540 - w - 24 : 24;
      g.fillStyle = b.mia ? "#1D4ED8" : "#202C33"; g.beginPath(); g.roundRect(x, y, w, h, 22); g.fill();
      g.fillStyle = "#F8FAFC"; lineas.forEach((ln, i) => g.fillText(ln, x + 22, y + 48 + i * 44));
      y += h + 26;
    }
  });
}

const Chat: React.FC<{ p: Extract<PropLocal, { tipo: "chat" }> }> = ({ p }) => {
  const scr = useMemo(() => new THREE.MeshBasicMaterial({ map: texChat(p.titulo, p.burbujas), toneMapped: false }), [p.titulo, p.burbujas.map((b) => b.t).join()]);
  return (
    <group position={p.pos} rotation={p.rot}>
      <mesh material={mt("#151922", { rough: 0.62, metal: 0.3 })} castShadow><boxGeometry args={[0.078, 0.16, 0.009]} /></mesh>
      <mesh material={scr} position={[0, 0, 0.0047]}><planeGeometry args={[0.07, 0.15]} /></mesh>
      <pointLight position={[0, 0, 0.12]} color="#8FB8FF" intensity={0.6 * (p.brillo ?? 1)} distance={1.2} decay={2} />
    </group>
  );
};

function texTexto(texto: string, fondo: string, tinta: string) {
  return lienzo(`txt${texto}${fondo}${tinta}`, 512, 256, (g) => {
    g.fillStyle = fondo; g.fillRect(0, 0, 512, 256);
    g.fillStyle = tinta; g.textAlign = "center"; g.textBaseline = "middle";
    let s = 96; g.font = `400 ${s}px 'Archivo Black', Arial`;
    while (g.measureText(texto).width > 470 && s > 30) { s -= 6; g.font = `400 ${s}px 'Archivo Black', Arial`; }
    g.fillText(texto, 256, 128);
  });
}

const Objeto: React.FC<{ p: Extract<PropLocal, { tipo: "objeto" }>; t: number; falla: number }> = ({ p, t, falla }) => {
  const esc = p.esc ?? 1;
  const cuerpo = (() => {
    switch (p.clase) {
      case "camiseta": {
        const m = new THREE.MeshStandardMaterial({ map: texTexto(p.texto ?? "", p.color ?? "#F8FAFC", "#C2412D"), roughness: 0.9 });
        return (<group><Camiseta p={[0, 0, 0]} color={p.color ?? "#F8FAFC"} /><B p={[0.0, 0.03, 0.12]} s={[0.12, 0.06, 0.06]} c={p.color ?? "#F8FAFC"} /><mesh position={[0, 0.0415, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m}><planeGeometry args={[0.22, 0.11]} /></mesh></group>);
      }
      case "bolsa": {
        const m = new THREE.MeshStandardMaterial({ map: texTexto(p.texto ?? "", "#F4F1E8", "#1B1B22"), roughness: 0.9 });
        return (<group><B p={[0, 0.1, 0]} s={[0.2, 0.2, 0.12]} c="#F4F1E8" /><mesh position={[0, 0.12, 0.061]} material={m}><planeGeometry args={[0.18, 0.09]} /></mesh></group>);
      }
      case "rollo": return <Rollo p={[0, 0.08, 0]} color={p.color ?? "#D62839"} largo={0.62} rot={[0, 0, Math.PI / 2]} />;
      case "marco": return <Marco p={[0, 0, 0]} w={0.32} h={0.26} c={p.color ?? "#8A5634"} foto="#F4C98E" rot={[-0.15, 0, 0]} />;
      case "foto": return <group><B p={[0, 0.005, 0]} s={[0.42, 0.006, 0.34]} c="#F8FAFC" /><B p={[0, 0.009, 0]} s={[0.38, 0.004, 0.3]} c="#9FC5E8" />{[-0.08, 0.05].map((x, k) => <Sp key={k} p={[x, 0.014, -0.02]} r={0.04} c={k ? "#C68E66" : "#D9A57E"} s={[1, 0.15, 1.2]} />)}</group>;
      case "lechona": return <group><B p={[0, 0.01, 0]} s={[0.9, 0.02, 0.5]} c={mt("#8E979F", { rough: 0.62, metal: 0.3 })} /><Sp p={[0, 0.12, 0]} r={1} c={mt("#B9733A", { rough: 0.5 })} s={[0.38, 0.13, 0.19]} /><Sp p={[0.4, 0.14, 0]} r={0.1} c={mt("#B9733A", { rough: 0.5 })} />{[-0.04, 0.04].map((z, k) => <mesh key={k} position={[0.42, 0.24, z]} material={mt("#A0612E")}><coneGeometry args={[0.03, 0.06, 4]} /></mesh>)}</group>;
      case "cajas": return <group>{[0, 1, 2].map((k) => <CajaRegalo key={k} i={k} p={[-0.2 + k * 0.2, 0, 0]} derretido={falla} />)}</group>;
      case "mata": return <Mata p={[0, 0, 0]} i={0} marchita={p.texto === "marchita" ? 1 : 0} />;
      case "arepas": return <group><B p={[0, 0.005, 0]} s={[0.5, 0.01, 0.35]} c="#F4F1E8" />{Array.from({ length: 10 }, (_, k) => <Arepa key={k} p={[-0.15 + (k % 3) * 0.15, 0.015 + Math.floor(k / 3) * 0.022, (k % 2) * 0.04]} tostada={0.3} />)}</group>;
      case "pescado": return <Pescado p={[0, 0, 0]} esc={1.4} />;
      case "tamales": return <group>{[0, 1, 2, 3].map((k) => <Tamal key={k} p={[-0.1 + (k % 2) * 0.2, Math.floor(k / 2) * 0.1, 0]} rot={k} />)}</group>;
      case "disco": return <Disco p={[0, 0, 0]} i={5} />;
      case "reloj": return <Reloj p={[0, 0, 0]} t={t} i={7} r={0.09} />;
      case "ficha": return <group><B p={[0, 0.002, 0]} s={[0.08, 0.004, 0.05]} c="#FDE68A" /><B p={[0.06, 0.002, 0]} s={[0.06, 0.002, 0.004]} c="#F8FAFC" /></group>;
      case "caneca": return <Cy p={[0, 0.25, 0]} r1={0.2} r2={0.17} h={0.5} c="#2E7D6B" />;
      case "coche": return <group><B p={[0, 0.5, 0]} s={[0.55, 0.35, 0.4]} c="#9FC5E8" /><mesh position={[0.1, 0.72, 0]} rotation={[0, 0, -0.6]} material={mt("#7FA7CF")}><cylinderGeometry args={[0.2, 0.2, 0.42, 16, 1, true, 0, Math.PI]} /></mesh>{[[-0.2, 0.15], [0.2, 0.15], [-0.2, -0.15], [0.2, -0.15]].map(([x, z], k) => <Cy key={k} p={[x, 0.08, z]} r1={0.08} h={0.04} c="#24262C" rot={[Math.PI / 2, 0, 0]} />)}<Sp p={[-0.05, 0.72, 0]} r={0.09} c="#D9A57E" /></group>;
      case "canasta": return <group><Cy p={[0, 0.1, 0]} r1={0.25} r2={0.2} h={0.2} c="#B07A3E" />{[0, 1, 2].map((k) => <B key={k} p={[-0.1 + k * 0.1, 0.24, 0]} s={[0.09, 0.12, 0.09]} c={["#9FC5E8", "#F4C2D7", "#FDE68A"][k]} />)}</group>;
      case "vasos": return <group>{Array.from({ length: 12 }, (_, k) => <Cy key={k} p={[-0.25 + (k % 6) * 0.1, 0.07, -0.05 + Math.floor(k / 6) * 0.1]} r1={0.045} r2={0.038} h={0.14} c={["#E8573D", "#F2A33A", "#D62839"][k % 3]} />)}</group>;
      default: return <B p={[0, 0.05, 0]} s={[0.1, 0.1, 0.1]} c="#999" />;
    }
  })();
  return <group position={p.pos} rotation={[0, p.rot ?? 0, 0]} scale={esc}>{cuerpo}</group>;
};

export const PropsLocal: React.FC<{ props?: PropLocal[]; t: number; falla: number }> = ({ props, t, falla }) => (
  <>
    {(props ?? []).map((p, i) => {
      if (p.tipo === "nota") return <Nota key={i} p={p} falla={falla} />;
      if (p.tipo === "chat") return <Chat key={i} p={p} />;
      if (p.tipo === "objeto") return <Objeto key={i} p={p} t={t} falla={falla} />;
      return null;
    })}
  </>
);

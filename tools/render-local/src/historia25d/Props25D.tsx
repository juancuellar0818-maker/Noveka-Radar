// Props que cuentan la historia (receta desde cero): servilleta con pedidos, bandeja (quemada o dorada),
// caja de pandebonos y celular 3D con su pantalla encendida (la pantalla ilumina lo que tiene cerca).
import React, { useMemo } from "react";
import * as THREE from "three";
import { Pan } from "./SetPanaderia";
import type { PropSet } from "./storyboard";

function lienzo(w: number, h: number, dibujar: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  dibujar(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

const Servilleta: React.FC<{ pos: [number, number, number]; rot?: number }> = ({ pos, rot = 0 }) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 1, map: lienzo(512, 512, (g) => {
    g.fillStyle = "#FBF7EE"; g.fillRect(0, 0, 512, 512);
    g.strokeStyle = "rgba(0,0,0,0.06)"; for (let i = 0; i < 512; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke(); }
    g.fillStyle = "#1E3A8A"; g.font = "italic 700 46px 'Comic Sans MS', 'Segoe Print', cursive";
    ["6 pandebonos", "Sra. Marta", "sáb · 7 a.m.", "2 aliñados", "pan x 4"].forEach((l, i) => { g.save(); g.translate(40, 90 + i * 88); g.rotate(-0.04 + i * 0.015); g.fillText(l, 0, 0); g.restore(); });
    g.strokeStyle = "#B91C1C"; g.lineWidth = 6; g.beginPath(); g.ellipse(170, 150, 150, 50, -0.05, 0, Math.PI * 2); g.stroke();
  }) }), []);
  return <mesh position={pos} rotation={[-Math.PI / 2, 0, rot]} material={m} receiveShadow castShadow><planeGeometry args={[0.24, 0.24]} /></mesh>;
};

const Bandeja: React.FC<{ pos: [number, number, number]; quemado: number; rot?: number }> = ({ pos, quemado, rot = 0 }) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8E979F", roughness: 0.35, metalness: 0.7 }), []);
  return (
    <group position={pos} rotation={[0, rot, 0]}>
      <mesh material={m} castShadow receiveShadow><boxGeometry args={[0.62, 0.025, 0.42]} /></mesh>
      {[0, 1, 2, 3, 4, 5].map((k) => <Pan key={k} i={k % 2 === 0 ? 0 : 4} pos={[-0.2 + (k % 3) * 0.2, 0.05, -0.1 + Math.floor(k / 3) * 0.2]} quemado={quemado} />)}
    </group>
  );
};

const Caja: React.FC<{ pos: [number, number, number]; rot?: number }> = ({ pos, rot = 0 }) => {
  const lados = useMemo(() => new THREE.MeshStandardMaterial({ color: "#E9C9A0", roughness: 0.9 }), []);
  const tapa = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.9, map: lienzo(512, 512, (g) => {
    g.fillStyle = "#E9C9A0"; g.fillRect(0, 0, 512, 512);
    g.strokeStyle = "#8A2E1E"; g.lineWidth = 14; g.strokeRect(30, 30, 452, 452);
    g.fillStyle = "#8A2E1E"; g.textAlign = "center"; g.font = "900 64px 'Archivo Black', Arial"; g.fillText("Doña Marta", 256, 230);
    g.font = "700 46px Arial"; g.fillText("¡Feliz cumple!", 256, 320);
    g.fillStyle = "#E85D3F"; g.beginPath(); g.arc(256, 410, 30, 0, Math.PI * 2); g.fill();
  }) }), []);
  return (
    <group position={pos} rotation={[0, rot, 0]}>
      <mesh material={lados} castShadow receiveShadow><boxGeometry args={[0.36, 0.14, 0.26]} /></mesh>
      <mesh material={tapa} position={[0, 0.071, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.36, 0.26]} /></mesh>
      <mesh position={[0, 0.074, 0]} material={new THREE.MeshStandardMaterial({ color: "#C2412D" })}><boxGeometry args={[0.37, 0.004, 0.03]} /></mesh>
    </group>
  );
};

export function texturaPantallaChat(tipo: "chat" | "pedidos") {
  return lienzo(540, 1080, (g) => {
    g.fillStyle = "#0B141A"; g.fillRect(0, 0, 540, 1080);
    g.fillStyle = "#1F2C34"; g.fillRect(0, 0, 540, 130);
    g.fillStyle = "#F8FAFC"; g.font = "700 40px Inter, Arial"; g.fillText("Panadería Yoly", 110, 78);
    g.fillStyle = "#60A5FA"; g.beginPath(); g.arc(60, 66, 32, 0, Math.PI * 2); g.fill();
    const burbuja = (y: number, txt: string[], mia: boolean) => {
      const w = 380, h = 34 + txt.length * 44, x = mia ? 540 - w - 24 : 24;
      g.fillStyle = mia ? "#1D4ED8" : "#202C33"; g.beginPath(); g.roundRect(x, y, w, h, 22); g.fill();
      g.fillStyle = "#F8FAFC"; g.font = "500 34px Inter, Arial"; txt.forEach((l, i) => g.fillText(l, x + 22, y + 50 + i * 44));
    };
    if (tipo === "chat") {
      burbuja(180, ["Vecina, ¿me guarda", "6 pandebonos?"], false);
      burbuja(340, ["¡Claro! Anotado:", "6 pandebonos, sáb 7 a.m."], true);
      burbuja(540, ["Y 2 aliñados 🙏"], false);
      burbuja(660, ["Listo ✓ Pedido", "guardado para Marta"], true);
    } else {
      ["Marta · 6 pandebonos ✓", "Jhon · 2 aliñados ✓", "Lucía · pan x 4 ✓", "Éver · 12 almojábanas ✓"].forEach((l, i) => { g.fillStyle = "#202C33"; g.beginPath(); g.roundRect(24, 180 + i * 130, 492, 100, 18); g.fill(); g.fillStyle = "#F8FAFC"; g.font = "600 34px Inter, Arial"; g.fillText(l, 50, 242 + i * 130); });
    }
  });
}

const Celular3D: React.FC<{ pos: [number, number, number]; rot: [number, number, number]; pantalla: "chat" | "pedidos"; brillo?: number }> = ({ pos, rot, pantalla, brillo = 1 }) => {
  const cuerpo = useMemo(() => new THREE.MeshStandardMaterial({ color: "#151922", roughness: 0.3, metalness: 0.5 }), []);
  const scr = useMemo(() => { const t = texturaPantallaChat(pantalla); return new THREE.MeshBasicMaterial({ map: t, toneMapped: false }); }, [pantalla]);
  return (
    <group position={pos} rotation={rot}>
      <mesh material={cuerpo} castShadow><boxGeometry args={[0.078, 0.16, 0.009]} /></mesh>
      <mesh material={scr} position={[0, 0, 0.0047]}><planeGeometry args={[0.07, 0.15]} /></mesh>
      {/* la pantalla tiñe lo que tiene cerca con su color (azul suave) */}
      <pointLight position={[0, 0, 0.12]} color="#8FB8FF" intensity={0.6 * brillo} distance={1.2} decay={2} />
    </group>
  );
};

export const Props25D: React.FC<{ props?: PropSet[] }> = ({ props }) => (
  <>
    {(props ?? []).map((p, i) => {
      if (p.tipo === "servilleta") return <Servilleta key={i} pos={p.pos} rot={p.rot} />;
      if (p.tipo === "bandeja") return <Bandeja key={i} pos={p.pos} quemado={p.quemado} rot={p.rot} />;
      if (p.tipo === "caja") return <Caja key={i} pos={p.pos} rot={p.rot} />;
      return <Celular3D key={i} pos={p.pos} rot={p.rot} pantalla={p.pantalla} brillo={p.brillo} />;
    })}
  </>
);

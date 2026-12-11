// Modelos 3D modelados desde cero en cada video (recetas con parámetros de la semilla; nada se
// reutiliza entre videos). Biseles y esquinas redondeadas, proporciones reales, detalles creíbles
// y materiales PBR (vidrio, metal cepillado/pulido, plástico, cerámica, papel).
import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { clamp, rng } from "./diseno.js";

// ── Texturas procedurales (ruido para desgaste y micro-rugosidad) ──
export function texturaRuido(semilla: number, fuerza: number, base = 0.5, tam = 256) {
  const r = rng(semilla);
  const data = new Uint8Array(tam * tam * 4);
  // ruido de valor con 3 octavas (suave, no granulado)
  const capas = [8, 32, 96].map((n) => Array.from({ length: (n + 1) * (n + 1) }, () => r()));
  const muestra = (c: number[], n: number, x: number, y: number) => {
    const gx = x * n, gy = y * n, x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0;
    const v = (i: number, j: number) => c[Math.min(n, j) * (n + 1) + Math.min(n, i)];
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    return (v(x0, y0) * (1 - sx) + v(x0 + 1, y0) * sx) * (1 - sy) + (v(x0, y0 + 1) * (1 - sx) + v(x0 + 1, y0 + 1) * sx) * sy;
  };
  for (let j = 0; j < tam; j++) for (let i = 0; i < tam; i++) {
    const x = i / tam, y = j / tam;
    const n = muestra(capas[0], 8, x, y) * 0.55 + muestra(capas[1], 32, x, y) * 0.3 + muestra(capas[2], 96, x, y) * 0.15;
    const v = clamp(base + (n - 0.5) * fuerza) * 255;
    data.set([v, v, v, 255], (j * tam + i) * 4);
  }
  const tex = new THREE.DataTexture(data, tam, tam);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}
/** Cepillado: líneas finas en una dirección (para anisotropía del metal). */
function texturaCepillado(semilla: number) {
  const r = rng(semilla), tam = 256, data = new Uint8Array(tam * tam * 4);
  const filas = Array.from({ length: tam }, () => r());
  for (let j = 0; j < tam; j++) for (let i = 0; i < tam; i++) { const v = (0.45 + filas[j] * 0.25 + r() * 0.05) * 255; data.set([v, v, v, 255], (j * tam + i) * 4); }
  const tex = new THREE.DataTexture(data, tam, tam); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.needsUpdate = true; return tex;
}
function lienzo(w: number, h: number, dibujar: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  dibujar(c.getContext("2d")!);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return tex;
}

// ── Celular ──
export const Celular: React.FC<{ m: any; colorK: number; pantalla?: THREE.Texture | null; semilla: number }> = ({ m, colorK, pantalla, semilla }) => {
  const W = m.ancho, H = m.alto, D = m.grosor, R = m.radio;
  const g = useMemo(() => {
    const cuerpo = new RoundedBoxGeometry(W, H, D, 8, Math.min(R, D * 0.49));
    const dorso = new RoundedBoxGeometry(W * 0.965, H * 0.982, D * 0.25, 6, Math.min(R * 0.9, D * 0.12));
    const vidrioFrente = new RoundedBoxGeometry(W * 0.955, H * 0.975, D * 0.12, 6, Math.min(R * 0.88, D * 0.06));
    return { cuerpo, dorso, vidrioFrente };
  }, [W, H, D, R]);
  const mats = useMemo(() => {
    const ruido = texturaRuido(semilla + 1, 0.6 * m.desgaste + 0.1);
    const cep = texturaCepillado(semilla + 2);
    const marco = new THREE.MeshPhysicalMaterial({
      color: m.marco === "plastico-satinado" ? "#3A3A40" : "#C9CDD4", metalness: m.marco === "plastico-satinado" ? 0 : 1,
      roughness: m.marco === "metal-pulido" ? 0.16 : m.marco === "metal-cepillado" ? 0.34 : 0.45, roughnessMap: m.marco === "metal-cepillado" ? cep : ruido,
      anisotropy: m.marco === "metal-cepillado" ? 0.8 : 0, clearcoat: m.marco === "plastico-satinado" ? 0.4 : 0,
    });
    const dorso = new THREE.MeshPhysicalMaterial({
      color: m.colorIni, roughness: m.dorso === "vidrio-brillante" ? 0.12 : m.dorso === "vidrio-esmerilado" ? 0.42 : 0.62, roughnessMap: ruido,
      clearcoat: m.dorso === "mate-suave" ? 0.15 : 1, clearcoatRoughness: m.dorso === "vidrio-brillante" ? 0.04 : 0.25, metalness: 0.05, sheen: m.dorso === "mate-suave" ? 0.4 : 0,
    });
    const negro = new THREE.MeshPhysicalMaterial({ color: "#050608", roughness: 0.06, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.02 });
    const lente = new THREE.MeshPhysicalMaterial({ color: "#0B0E14", roughness: 0.03, metalness: 0.4, clearcoat: 1, iridescence: 0.6, iridescenceIOR: 1.6 });
    const anillo = new THREE.MeshPhysicalMaterial({ color: "#D4D7DD", metalness: 1, roughness: 0.22 });
    return { marco, dorso, negro, lente, anillo };
  }, [semilla, m.marco, m.dorso, m.colorIni, m.desgaste]);
  // Cambio de color del dorso (el "azul" de la pregunta), suave.
  mats.dorso.color.set(m.colorIni).lerp(new THREE.Color(m.colorFin), clamp(colorK));
  const pantallaMat = useMemo(() => new THREE.MeshStandardMaterial({ map: pantalla ?? null, emissive: "#FFFFFF", emissiveMap: pantalla ?? null, emissiveIntensity: 0.9, roughness: 0.2, color: "#111" }), [pantalla]);

  // Módulo de cámaras según la receta
  const modulo = useMemo(() => {
    const r = rng(semilla + 3);
    const lentes: { x: number; y: number; rad: number }[] = [];
    const isla: { w: number; h: number; rad: number; x: number; y: number } = { w: W * 0.42, h: W * 0.42, rad: W * 0.09, x: -W * 0.22, y: H * 0.33 };
    const rl = W * (0.065 + r() * 0.02);
    if (m.modulo === "isla-cuadrada") { const pos = [[-1, 1], [1, 1], [-1, -1], [1, -1]].slice(0, m.lentes); pos.forEach(([a, b]) => lentes.push({ x: isla.x + a * isla.w * 0.24, y: isla.y + b * isla.h * 0.24, rad: rl })); }
    if (m.modulo === "pildora-vertical") { isla.w = W * 0.2; isla.h = W * (0.25 + 0.17 * m.lentes); isla.rad = isla.w / 2 - 0.001; isla.x = -W * 0.3; isla.y = H * 0.48 - isla.h / 2; for (let i = 0; i < m.lentes; i++) lentes.push({ x: isla.x, y: isla.y + isla.h / 2 - isla.w / 2 - i * W * 0.17, rad: rl * 0.9 }); }
    if (m.modulo === "barra-horizontal") { isla.w = W * 0.9; isla.h = W * 0.22; isla.rad = isla.h / 2 - 0.001; isla.x = 0; isla.y = H * 0.36; for (let i = 0; i < m.lentes; i++) lentes.push({ x: -W * 0.3 + i * W * 0.17, y: isla.y, rad: rl * 0.85 }); }
    if (m.modulo === "circulo") { isla.w = isla.h = W * 0.5; isla.rad = isla.w / 2 - 0.001; isla.x = 0; isla.y = H * 0.3; for (let i = 0; i < m.lentes; i++) { const a = (i / m.lentes) * Math.PI * 2 + 0.6; lentes.push({ x: Math.cos(a) * W * 0.12, y: isla.y + Math.sin(a) * W * 0.12, rad: rl * 0.8 }); } }
    if (m.modulo === "lentes-sueltas") { isla.w = 0; for (let i = 0; i < m.lentes; i++) lentes.push({ x: -W * 0.3, y: H * 0.42 - i * W * 0.2, rad: rl }); }
    return { isla, lentes };
  }, [semilla, m.modulo, m.lentes, W, H]);
  const islaGeo = useMemo(() => modulo.isla.w ? new RoundedBoxGeometry(modulo.isla.w, modulo.isla.h, D * 0.18, 6, Math.min(modulo.isla.rad, D * 0.09)) : null, [modulo, D]);

  const zDorso = -D / 2;
  return (
    <group>
      <mesh geometry={g.cuerpo} material={mats.marco} castShadow receiveShadow />
      <mesh geometry={g.dorso} material={mats.dorso} position={[0, 0, zDorso + D * 0.08]} castShadow />
      <mesh geometry={g.vidrioFrente} material={mats.negro} position={[0, 0, D / 2 - D * 0.04]} />
      <mesh position={[0, 0, D / 2 + D * 0.02 + 0.0015]} material={pantallaMat}><planeGeometry args={[W * 0.9, H * 0.94]} /></mesh>
      {/* Cámaras en el dorso (el dorso mira a -Z) */}
      {islaGeo && <mesh geometry={islaGeo} material={mats.dorso} position={[modulo.isla.x, modulo.isla.y, zDorso - D * 0.05]} castShadow />}
      {modulo.lentes.map((l, i) => (
        <group key={i} position={[l.x, l.y, zDorso - D * (islaGeo ? 0.15 : 0.05)]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh material={mats.anillo} castShadow><cylinderGeometry args={[l.rad, l.rad * 1.04, D * 0.1, 40]} /></mesh>
          <mesh material={mats.lente} position={[0, -D * 0.052, 0]}><cylinderGeometry args={[l.rad * 0.78, l.rad * 0.78, 0.002, 40]} /></mesh>
        </group>
      ))}
      <mesh position={[modulo.isla.x + (modulo.isla.w ? modulo.isla.w * 0.32 : W * 0.15), modulo.isla.y - (modulo.isla.h ? modulo.isla.h * 0.32 : 0), zDorso - D * 0.12]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[W * 0.025, W * 0.025, D * 0.04, 24]} /><meshPhysicalMaterial color="#FFF3D6" emissive="#FFE9B0" emissiveIntensity={0.15} roughness={0.3} />
      </mesh>
      {/* Logo genérico: un disco con otra terminación (sin marcas reales) */}
      <mesh position={[0, -H * 0.05, zDorso - D * 0.002]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[W * 0.07, W * 0.07, 0.003, 48]} /><meshPhysicalMaterial color={mats.dorso.color} roughness={0.08} metalness={0.6} clearcoat={1} /></mesh>
      {/* Botones laterales */}
      {Array.from({ length: m.botones }, (_, i) => {
        const lado = m.botonLado === "ambos" ? (i % 2 ? -1 : 1) : m.botonLado === "derecha" ? 1 : -1;
        const largo = i === 0 ? H * 0.12 : H * 0.07;
        return <mesh key={i} material={mats.marco} position={[lado * (W / 2 + D * 0.04), H * (0.22 - i * 0.12), 0]}><boxGeometry args={[D * 0.1, largo, D * 0.42]} /></mesh>;
      })}
    </group>
  );
};

/** Pantalla del celular (dibujada en 2D, nada de blanco plano). */
export function texturaPantalla(m: any, acento: string, contenido: "fondo" | "chat" | "aviso" = "fondo", tx: any = {}) {
  return lienzo(540, 1120, (g) => {
    const gr = g.createLinearGradient(0, 0, 540, 1120);
    gr.addColorStop(0, "#1A2133"); gr.addColorStop(0.6, "#20283D"); gr.addColorStop(1, acento);
    g.fillStyle = gr; g.fillRect(0, 0, 540, 1120);
    const burbuja = (x: number, y: number, w: number, h: number, fondo: string) => { g.fillStyle = fondo; g.beginPath(); (g as any).roundRect(x, y, w, h, 28); g.fill(); };
    if (contenido === "fondo") {
      g.globalAlpha = 0.35; g.strokeStyle = "#FFFFFF"; g.lineWidth = 2;
      for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(0, 520 + i * 40); g.bezierCurveTo(180, 420 + i * 50, 360, 700 + i * 30, 540, 560 + i * 44); g.stroke(); }
      g.globalAlpha = 1; g.fillStyle = "#F8FAFC"; g.font = "200 150px Inter Tight"; g.textAlign = "center"; g.fillText("9:41", 270, 300);
    } else if (contenido === "aviso") {
      // Pantalla de bloqueo con la notificación entrante (legible a distancia).
      g.fillStyle = "#F8FAFC"; g.font = "200 140px Inter Tight"; g.textAlign = "center"; g.fillText(tx.hora ?? "4:00", 270, 260);
      g.textAlign = "left";
      burbuja(30, 400, 480, 230, "rgba(255,255,255,0.88)");
      g.fillStyle = acento; g.beginPath(); (g as any).roundRect(56, 430, 64, 64, 16); g.fill();
      g.fillStyle = "#0B0F17"; g.font = "800 32px Inter Tight"; g.fillText(tx.titulo ?? "Clienta nueva", 140, 472);
      g.font = "600 34px Inter Tight"; g.fillText(tx.linea1 ?? "Foto adjunta", 56, 548); g.fillText(tx.linea2 ?? "¿Cuánto cuesta?", 56, 596);
    } else {
      g.fillStyle = "rgba(255,255,255,0.1)"; g.fillRect(0, 0, 540, 130);
      g.fillStyle = "#F8FAFC"; g.font = "700 34px Inter Tight"; g.fillText(tx.nombre ?? "Restaurante", 40, 82);
      burbuja(30, 220, 380, 90, "rgba(255,255,255,0.85)");
      burbuja(130, 340, 380, 150, acento);
    }
  });
}

// ── Caja del celular (base + tapa que se levanta) ──
export const CajaCelular: React.FC<{ m: any; abre: number; semilla: number; acento: string }> = ({ m, abre, semilla, acento }) => {
  const g = useMemo(() => ({
    base: new RoundedBoxGeometry(m.ancho, m.alto, m.fondo * (1 - m.tapa), 5, m.radio),
    tapa: new RoundedBoxGeometry(m.ancho * 1.012, m.alto * 1.012, m.fondo * m.tapa, 5, m.radio),
    bandeja: new RoundedBoxGeometry(m.ancho * 0.9, m.alto * 0.92, 0.01, 3, 0.004),
  }), [m]);
  const oscuro = ["#1C1C1F", "#2B2F3A"].includes(m.carton);
  const grabado = useMemo(() => lienzo(512, 880, (c) => {
    c.fillStyle = m.carton; c.fillRect(0, 0, 512, 880);
    c.strokeStyle = oscuro ? "rgba(255,255,255,0.55)" : "rgba(0,0,0,0.5)"; c.lineWidth = 6;
    if (m.grabado === "silueta") { (c as any).roundRect(146, 170, 220, 460, 34); c.stroke(); c.beginPath(); c.arc(206, 240, 26, 0, Math.PI * 2); c.stroke(); }
    if (m.grabado === "linea") { c.beginPath(); c.moveTo(80, 700); c.bezierCurveTo(200, 400, 320, 600, 440, 180); c.stroke(); }
    if (m.grabado === "punto") { c.beginPath(); c.arc(256, 440, 60, 0, Math.PI * 2); c.stroke(); }
  }), [m, oscuro]);
  const mats = useMemo(() => ({
    carton: new THREE.MeshPhysicalMaterial({ color: new THREE.Color(m.carton).multiplyScalar(oscuro ? 1 : 0.82), roughness: 0.72, roughnessMap: texturaRuido(semilla + 9, 0.3), sheen: 0.3, sheenRoughness: 0.8 }),
    tapaArriba: new THREE.MeshPhysicalMaterial({ map: grabado, roughness: 0.75, clearcoat: 0.1, color: oscuro ? "#FFFFFF" : "#D9D6CF" }),
    interior: new THREE.MeshPhysicalMaterial({ color: oscuro ? "#0A0A0C" : "#1A1D24", roughness: 0.9 }),
  }), [m, semilla, grabado, oscuro]);
  const zBase = -m.fondo * m.tapa / 2;
  const lev = abre;
  return (
    <group>
      <mesh geometry={g.base} material={mats.carton} position={[0, 0, zBase]} castShadow receiveShadow />
      <mesh geometry={g.bandeja} material={mats.interior} position={[0, 0, zBase + m.fondo * (1 - m.tapa) / 2 + 0.002]} />
      {/* Celular dentro: una silueta oscura con brillo de acento en el borde */}
      <mesh position={[0, 0, zBase + m.fondo * (1 - m.tapa) / 2 + 0.012]}><boxGeometry args={[m.ancho * 0.62, m.alto * 0.7, 0.02]} /><meshPhysicalMaterial color="#0C0F16" roughness={0.1} clearcoat={1} emissive={acento} emissiveIntensity={0.04 * lev} /></mesh>
      {/* Tapa con bisagra en el borde de atrás: se abre como una caja real (nunca flota). */}
      <group position={[0, m.alto / 2, zBase + m.fondo * (1 - m.tapa) / 2 + m.fondo * m.tapa / 2 + 0.004]} rotation={[-1.95 * lev, 0, 0]}>
        <group position={[0, -m.alto / 2, 0]}>
          <mesh geometry={g.tapa} material={mats.carton} castShadow />
          <mesh position={[0, 0, m.fondo * m.tapa / 2 + 0.001]} material={mats.tapaArriba}><planeGeometry args={[m.ancho * 0.98, m.alto * 0.98]} /></mesh>
        </group>
      </group>
    </group>
  );
};

// ── Hamburguesa (capas que se arman) ──
function lathePan(radio: number, alto: number, domo: boolean) {
  const pts: THREE.Vector2[] = [];
  const n = 24;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI / 2;
    if (domo) pts.push(new THREE.Vector2(Math.cos(a) * radio * (1 - 0.04 * Math.sin(a * 2)), Math.sin(a) * alto));
    else pts.push(new THREE.Vector2(Math.cos(a - Math.PI / 2) * radio * 0.98 + 0.0001, (Math.sin(a - Math.PI / 2) + 1) * alto * 0.5));
  }
  if (!domo) { pts.reverse(); }
  pts.unshift(new THREE.Vector2(0.0001, domo ? 0 : alto * 0.5));
  return new THREE.LatheGeometry(domo ? [new THREE.Vector2(0.0001, 0), ...pts.slice(1)] : pts, 64);
}
export const Hamburguesa: React.FC<{ m: any; arma: number; semilla: number }> = ({ m, arma, semilla }) => {
  const r = m.radio;
  const capas = useMemo(() => {
    const rr = rng(semilla + 21);
    const out: { tipo: string; alto: number }[] = [{ tipo: "pan-base", alto: m.panAlto * 0.45 }];
    if (m.lechuga) out.push({ tipo: "lechuga", alto: 0.06 });
    for (let i = 0; i < m.carnes; i++) { out.push({ tipo: "carne", alto: 0.2 + rr() * 0.05 }); if (m.queso) out.push({ tipo: "queso", alto: 0.03 }); }
    if (m.tomate) out.push({ tipo: "tomate", alto: 0.07 });
    out.push({ tipo: "pan-tapa", alto: m.panAlto });
    return out;
  }, [m, semilla]);
  const mats = useMemo(() => {
    const ruido = texturaRuido(semilla + 22, 0.7);
    const pan = new THREE.MeshPhysicalMaterial({ color: new THREE.Color("#E0A456").lerp(new THREE.Color("#9C5A22"), m.tostado), roughness: 0.55, roughnessMap: ruido, clearcoat: 0.35, clearcoatRoughness: 0.4, sheen: 0.5, sheenColor: new THREE.Color("#FFD9A0") });
    const miga = new THREE.MeshPhysicalMaterial({ color: "#F1D9A8", roughness: 0.9 });
    const carne = new THREE.MeshPhysicalMaterial({ color: "#4A2716", roughness: 0.82, roughnessMap: ruido, bumpMap: ruido, bumpScale: 3, clearcoat: 0.25, clearcoatRoughness: 0.5 });
    const queso = new THREE.MeshPhysicalMaterial({ color: "#F6B329", roughness: 0.35, transmission: 0.15, thickness: 0.05, clearcoat: 0.4, side: THREE.DoubleSide });
    const lechuga = new THREE.MeshPhysicalMaterial({ color: "#5DA530", roughness: 0.5, sheen: 0.6, sheenColor: new THREE.Color("#C9F28A"), side: THREE.DoubleSide });
    const tomate = new THREE.MeshPhysicalMaterial({ color: "#D63A26", roughness: 0.25, clearcoat: 0.8, transmission: 0.1, thickness: 0.1 });
    const ajonjoli = new THREE.MeshPhysicalMaterial({ color: "#F7E7C1", roughness: 0.45 });
    return { pan, miga, carne, queso, lechuga, tomate, ajonjoli };
  }, [m, semilla]);
  const geos = useMemo(() => {
    const tapa = lathePan(r, m.panAlto, true);
    const base = new THREE.CylinderGeometry(r * 0.97, r * 0.9, m.panAlto * 0.45, 64, 1);
    const carne = new THREE.CylinderGeometry(r * 1.03, r * 1.02, 0.2, 64, 3);
    // carne irregular: desplaza el borde con ruido
    const pos = carne.attributes.position as THREE.BufferAttribute;
    const rr = rng(semilla + 23);
    const ruidoAng = Array.from({ length: 64 }, () => rr());
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); const a = Math.atan2(z, x); const k = 1 + (ruidoAng[Math.floor(((a + Math.PI) / (Math.PI * 2)) * 63)] - 0.5) * 0.05; pos.setX(i, x * k); pos.setZ(i, z * k); }
    carne.computeVertexNormals();
    const queso = new THREE.PlaneGeometry(r * 1.5, r * 1.5, 32, 32);
    const qp = queso.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < qp.count; i++) { const x = qp.getX(i), y = qp.getY(i); const d = Math.hypot(x, y); const sale = Math.max(0, d - r * 0.62); qp.setZ(i, -Math.min(0.09, sale * 0.22)); }
    queso.computeVertexNormals();
    const lechuga = new THREE.TorusGeometry(r * 0.98, 0.05, 8, 96);
    const lp = lechuga.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < lp.count; i++) { const x = lp.getX(i), y = lp.getY(i); const a = Math.atan2(y, x); lp.setZ(i, lp.getZ(i) + Math.sin(a * 11) * 0.03); const k = 1 + Math.sin(a * 7) * 0.03; lp.setX(i, x * k); lp.setY(i, y * k); }
    lechuga.computeVertexNormals();
    return { tapa, base, carne, queso, lechuga };
  }, [m, r, semilla]);
  const semillas = useMemo(() => {
    const rr = rng(semilla + 24);
    return Array.from({ length: m.ajonjoli }, () => { const a = rr() * Math.PI * 2, d = Math.sqrt(rr()) * 0.82; const yy = Math.sqrt(Math.max(0, 1 - d * d)); return { pos: [Math.cos(a) * d * r, yy * m.panAlto, Math.sin(a) * d * r] as [number, number, number], rot: rr() * Math.PI }; });
  }, [m, r, semilla]);

  // Armado: cada capa cae desde arriba en su turno, con resorte y asentamiento.
  let y = 0;
  return (
    <group rotation={[0, 0, m.inclinacion]} position={[0, -0.55, 0]}>
      {capas.map((c, i) => {
        const k = clamp(arma * capas.length * 1.05 - i * 1.0 + 1.4); // el pan de abajo y la carne ya están: nunca un plano vacío
        const caida = (1 - (k >= 1 ? 1 : 1 - Math.exp(-6 * k) * Math.cos(7 * k))) * 1.6;
        const yy = y + caida; const vis = k > 0;
        const out = (
          <group key={i} position={[0, yy, 0]} visible={vis}>
            {c.tipo === "pan-base" && <mesh geometry={geos.base} material={mats.pan} position={[0, c.alto / 2, 0]} castShadow receiveShadow />}
            {c.tipo === "carne" && <mesh geometry={geos.carne} material={mats.carne} position={[0, c.alto / 2, 0]} castShadow receiveShadow />}
            {c.tipo === "queso" && <mesh geometry={geos.queso} material={mats.queso} rotation={[-Math.PI / 2, 0, Math.PI / 4]} position={[0, 0.01, 0]} castShadow />}
            {c.tipo === "lechuga" && <mesh geometry={geos.lechuga} material={mats.lechuga} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} castShadow />}
            {c.tipo === "tomate" && [0, 1, 2].map((j) => <mesh key={j} material={mats.tomate} position={[Math.cos(j * 2.1) * r * 0.42, 0.035, Math.sin(j * 2.1) * r * 0.42]} castShadow><cylinderGeometry args={[r * 0.42, r * 0.42, 0.06, 40]} /></mesh>)}
            {c.tipo === "pan-tapa" && (
              <group>
                <mesh geometry={geos.tapa} material={mats.pan} castShadow receiveShadow />
                {semillas.map((s, j) => <mesh key={j} material={mats.ajonjoli} position={s.pos} rotation={[0, s.rot, 0.4]} scale={[0.035, 0.014, 0.018]}><sphereGeometry args={[1, 10, 8]} /></mesh>)}
              </group>
            )}
          </group>
        );
        y += c.alto;
        return out;
      })}
    </group>
  );
};

// ── Comanda impresa (papel térmico con curva) ──
export const Comanda: React.FC<{ m: any; sale: number; semilla: number; texto: string[] }> = ({ m, sale, semilla, texto }) => {
  const tex = useMemo(() => lienzo(512, Math.round(512 * m.largo / m.ancho), (g) => {
    const h = g.canvas.height;
    g.fillStyle = m.papel; g.fillRect(0, 0, 512, h);
    g.fillStyle = "#1F2937"; g.textAlign = "center";
    g.font = "800 46px Inter Tight"; g.fillText(texto[0] ?? "", 256, 90);
    g.font = "500 28px Inter Tight"; g.fillText(texto[1] ?? "", 256, 136);
    g.setLineDash([8, 8]); g.strokeStyle = "#6B7280"; g.lineWidth = 2; g.beginPath(); g.moveTo(30, 170); g.lineTo(482, 170); g.stroke(); g.setLineDash([]);
    const r = rng(semilla + 31);
    g.textAlign = "left"; g.font = "600 30px Inter Tight";
    for (let i = 0; i < m.lineas; i++) { g.fillStyle = "#374151"; g.fillText(`${1 + Math.floor(r() * 3)}x`, 40, 230 + i * 62); g.fillStyle = "#9CA3AF"; g.fillRect(110, 208 + i * 62, 180 + r() * 180, 14); }
    // borde dentado de corte
    g.fillStyle = "#000"; for (let x = 0; x < 512; x += 24) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 12, h - 12); g.lineTo(x + 24, h); g.fill(); }
  }), [m, semilla, texto]);
  // Sale de la ranura: se ve solo el tramo impreso (el encabezado sale primero) y la punta se curva.
  const visible = Math.max(0.02, m.largo * clamp(sale));
  const geo = useMemo(() => {
    const p = new THREE.PlaneGeometry(m.ancho, visible, 8, 48);
    const pos = p.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); const v = (visible / 2 - y); pos.setZ(i, Math.pow(Math.max(0, v - 0.5), 2) * m.curva * 0.6); }
    p.computeVertexNormals();
    return p;
  }, [m, visible]);
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.55, sheen: 0.4, side: THREE.DoubleSide }), [tex]);
  tex.repeat.set(1, visible / m.largo); tex.offset.set(0, 1 - visible / m.largo);
  return (
    <group position={[0, m.largo * 0.45, 0]}>
      <mesh position={[0, 0.25, -0.05]} castShadow receiveShadow><primitive object={useMemo(() => new RoundedBoxGeometry(m.ancho * 1.35, 0.5, 0.55, 5, 0.08), [m])} attach="geometry" /><meshPhysicalMaterial color="#1B1E24" roughness={0.38} clearcoat={0.6} /></mesh>
      <mesh position={[0, 0.005, 0.24]}><boxGeometry args={[m.ancho * 1.1, 0.02, 0.04]} /><meshStandardMaterial color="#05060A" roughness={0.6} /></mesh>
      <mesh position={[m.ancho * 0.52, 0.32, 0.23]}><sphereGeometry args={[0.025, 16, 16]} /><meshStandardMaterial color="#4ADE80" emissive="#4ADE80" emissiveIntensity={1.5} /></mesh>
      <mesh geometry={geo} material={mat} position={[0, -visible / 2, 0.24]} castShadow receiveShadow />
    </group>
  );
};

// ── Etiqueta de precio con cordel ──
export const Etiqueta: React.FC<{ m: any; semilla: number; precio: string; acento: string; texto?: string }> = ({ m, semilla, precio, acento, texto = "Celular 128 GB" }) => {
  const geo = useMemo(() => {
    const w = m.ancho, h = m.alto, rr = m.radio;
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + rr, -h / 2); s.lineTo(w / 2 - rr, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + rr);
    if (m.corte === "punta") { s.lineTo(w / 2, h / 2 - w * 0.3); s.lineTo(0, h / 2); s.lineTo(-w / 2, h / 2 - w * 0.3); }
    else if (m.corte === "muesca") { s.lineTo(w / 2, h / 2 - rr); s.quadraticCurveTo(w / 2, h / 2, w / 2 - rr, h / 2); s.lineTo(w * 0.15, h / 2); s.absarc(0, h / 2, w * 0.15, 0, Math.PI, false); s.lineTo(-w / 2 + rr, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - rr); }
    else { s.lineTo(w / 2, h / 2 - rr); s.quadraticCurveTo(w / 2, h / 2, w / 2 - rr, h / 2); s.lineTo(-w / 2 + rr, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - rr); }
    s.lineTo(-w / 2, -h / 2 + rr); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + rr, -h / 2);
    const agujero = new THREE.Path(); agujero.absarc(0, h / 2 - w * (m.corte === "muesca" ? 0.32 : 0.2), w * 0.06, 0, Math.PI * 2, true); s.holes.push(agujero);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 3, curveSegments: 24 });
    g.center();
    return g;
  }, [m]);
  const tex = useMemo(() => lienzo(512, Math.round(512 * m.alto / m.ancho), (g) => {
    const h = g.canvas.height;
    g.fillStyle = m.papel; g.fillRect(0, 0, 512, h);
    g.fillStyle = "#111827"; g.textAlign = "center";
    g.font = "600 34px Inter Tight"; g.fillText(texto, 256, h * 0.5);
    g.font = "800 72px Inter Tight"; g.fillText(precio, 256, h * 0.66);
    g.fillStyle = acento; g.fillRect(156, h * 0.73, 200, 8);
    g.fillStyle = "#6B7280"; g.font = "500 26px Inter Tight"; g.fillText("Ejemplo", 256, h * 0.84);
  }), [m, precio, acento, texto]);
  const mats = useMemo(() => [new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.6, sheen: 0.3 }), new THREE.MeshPhysicalMaterial({ color: m.papel, roughness: 0.7 })], [tex, m.papel]);
  // UV planas para la cara frontal
  useMemo(() => {
    geo.computeBoundingBox(); const bb = geo.boundingBox!; const uv = geo.attributes.uv as THREE.BufferAttribute; const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) - bb.min.x) / (bb.max.x - bb.min.x), (pos.getY(i) - bb.min.y) / (bb.max.y - bb.min.y));
    uv.needsUpdate = true;
  }, [geo]);
  const cordel = useMemo(() => {
    const top = m.alto / 2 - m.ancho * 0.2;
    const curva = new THREE.CatmullRomCurve3([new THREE.Vector3(0, top, 0), new THREE.Vector3(0.12, top + 0.35, 0.05), new THREE.Vector3(-0.05, top + 0.75, -0.02), new THREE.Vector3(0.08, top + 1.3, 0)]);
    return new THREE.TubeGeometry(curva, 64, 0.012, 8, false);
  }, [m]);
  return (
    <group>
      <mesh geometry={geo} material={mats} castShadow receiveShadow />
      <mesh geometry={cordel} castShadow><meshPhysicalMaterial color={m.cordel} roughness={0.85} sheen={0.6} /></mesh>
    </group>
  );
};

// ── Tazón de tinte con brocha (peluquería): cerámica o plástico, mezcla cremosa con remolino ──
export const TazonTinte: React.FC<{ m: any; mezcla: number; semilla: number }> = ({ m, mezcla, semilla }) => {
  const geos = useMemo(() => {
    // Perfil del tazón: pared con grosor, borde redondeado y base con pie.
    const R = m.radio, A = m.alto, e = 0.045;
    const pts: THREE.Vector2[] = [];
    pts.push(new THREE.Vector2(0.0001, 0));
    pts.push(new THREE.Vector2(R * 0.55, 0));
    pts.push(new THREE.Vector2(R * 0.58, A * 0.06));
    for (let i = 0; i <= 16; i++) { const k = i / 16; pts.push(new THREE.Vector2(R * (0.6 + 0.4 * Math.sin(k * Math.PI / 2)), A * (0.06 + 0.94 * k))); }
    for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI; pts.push(new THREE.Vector2(R - e / 2 + Math.cos(a) * e / 2, A + Math.sin(a) * e / 2)); }
    for (let i = 16; i >= 0; i--) { const k = i / 16; pts.push(new THREE.Vector2((R - e) * (0.6 + 0.4 * Math.sin(k * Math.PI / 2)), A * (0.1 + 0.9 * k))); }
    pts.push(new THREE.Vector2(0.0001, A * 0.1));
    const tazon = new THREE.LatheGeometry(pts, 96);
    // Superficie de la mezcla: disco con un remolino en relieve (cambia por semilla).
    const rr = rng(semilla + 5);
    const giro = 2 + rr() * 3;
    const sup = new THREE.CircleGeometry((R - e) * (0.6 + 0.4 * Math.sin(m.nivel * Math.PI / 2)) * 0.99, 96, 0, Math.PI * 2);
    const sp = sup.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), y = sp.getY(i); const d = Math.hypot(x, y), a = Math.atan2(y, x); sp.setZ(i, 0.025 * Math.sin(a * 2 + d * giro * 6) * clamp(d / R) * (1 - clamp(d / R) * 0.6)); }
    sup.computeVertexNormals();
    const mango = new RoundedBoxGeometry(m.mangoLargo, 0.09, 0.045, 4, 0.02);
    const cerdas = new RoundedBoxGeometry(0.3, 0.2, 0.09, 3, 0.025);
    return { tazon, sup, mango, cerdas };
  }, [m, semilla]);
  const mats = useMemo(() => ({
    tazon: new THREE.MeshPhysicalMaterial({ color: m.colorTazon, roughness: m.material === "ceramica" ? 0.28 : 0.45, clearcoat: m.material === "ceramica" ? 0.8 : 0.2, roughnessMap: texturaRuido(semilla + 3, 0.15) }),
    mezcla: new THREE.MeshPhysicalMaterial({ color: m.colorTinte, roughness: 0.42, clearcoat: 0.25, sheen: 0.3, sheenColor: new THREE.Color(m.colorTinte).lerp(new THREE.Color("#FFFFFF"), 0.3) }),
    mango: new THREE.MeshPhysicalMaterial({ color: m.colorMango, roughness: 0.35, clearcoat: 0.5 }),
    cerdas: new THREE.MeshPhysicalMaterial({ color: "#1B1B1F", roughness: 0.8, roughnessMap: texturaCepillado(semilla + 8) }),
    puntaTinte: new THREE.MeshPhysicalMaterial({ color: m.colorTinte, roughness: 0.4 }),
  }), [m, semilla]);
  // La brocha entra en la mezcla, la remueve una sola vez y se apoya en el borde (una curva, sin bucle).
  const k = mezcla;
  const ang = -0.9 + 1.5 * k;
  const nivelY = m.alto * (0.1 + 0.9 * m.nivel);
  return (
    <group>
      <mesh geometry={geos.tazon} material={mats.tazon} castShadow receiveShadow />
      <mesh geometry={geos.sup} material={mats.mezcla} rotation={[-Math.PI / 2, 0, k * 1.2]} position={[0, nivelY, 0]} receiveShadow />
      <group position={[Math.cos(ang) * m.radio * 0.35, nivelY + 0.06, Math.sin(ang) * m.radio * 0.35]} rotation={[0, -ang, 0.95 - 0.15 * Math.sin(k * Math.PI)]}>
        <mesh geometry={geos.cerdas} material={mats.cerdas} position={[0, -0.02, 0]} castShadow />
        <mesh position={[0, -0.09, 0]} material={mats.puntaTinte}><boxGeometry args={[0.29, 0.06, 0.092]} /></mesh>
        <mesh geometry={geos.mango} material={mats.mango} position={[m.mangoLargo / 2 + 0.08, 0.04, 0]} castShadow />
      </group>
    </group>
  );
};

// ── Tijeras de peluquería con peine: hojas de acero pulido biseladas, anillos y tornillo ──
export const Tijeras: React.FC<{ m: any; abre: number; semilla: number }> = ({ m, abre, semilla }) => {
  const geos = useMemo(() => {
    const L = m.largo;
    // Hoja: punta afilada y lomo recto, extruida con bisel.
    const hoja = new THREE.Shape();
    hoja.moveTo(0, -0.05); hoja.lineTo(L * 0.62, -0.012); hoja.quadraticCurveTo(L * 0.64, 0, L * 0.62, 0.008); hoja.lineTo(0, 0.06); hoja.lineTo(-0.04, 0.0); hoja.closePath();
    const gHoja = new THREE.ExtrudeGeometry(hoja, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.008, bevelSegments: 3, curveSegments: 24 });
    gHoja.translate(0, 0, -0.006);
    const brazo = new THREE.Shape();
    brazo.moveTo(0, -0.03); brazo.lineTo(-L * 0.2, -0.05); brazo.lineTo(-L * 0.2, 0.0); brazo.lineTo(0, 0.03); brazo.closePath();
    const gBrazo = new THREE.ExtrudeGeometry(brazo, { depth: 0.016, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.008, bevelSegments: 3 });
    gBrazo.translate(0, 0, -0.008);
    const anillo = new THREE.TorusGeometry(m.anillo, 0.018, 16, 48);
    anillo.scale(1, m.ovalo, 1);
    const tornillo = new THREE.CylinderGeometry(0.03, 0.03, 0.05, 32);
    tornillo.rotateX(Math.PI / 2);
    const peine = new RoundedBoxGeometry(m.peineLargo, 0.12, 0.025, 3, 0.012);
    const diente = new RoundedBoxGeometry(0.012, 0.16, 0.022, 2, 0.005);
    return { gHoja, gBrazo, anillo, tornillo, peine, diente };
  }, [m]);
  const mats = useMemo(() => ({
    acero: new THREE.MeshPhysicalMaterial({ color: m.acero, metalness: 1, roughness: m.pulido, anisotropy: 0.6, roughnessMap: texturaCepillado(semilla + 2) }),
    anillo: new THREE.MeshPhysicalMaterial({ color: m.colorAnillo, metalness: m.anilloMetal ? 1 : 0, roughness: m.anilloMetal ? 0.25 : 0.4, clearcoat: m.anilloMetal ? 0 : 0.6 }),
    peine: new THREE.MeshPhysicalMaterial({ color: m.colorPeine, roughness: 0.38, clearcoat: 0.4 }),
  }), [m, semilla]);
  const a = THREE.MathUtils.degToRad(m.aperturaMax) * abre;
  const L = m.largo;
  const mitad = (signo: number) => (
    <group rotation={[0, 0, signo * a / 2]} position={[0, 0, signo * 0.012]}>
      <mesh geometry={geos.gHoja} material={mats.acero} castShadow />
      <mesh geometry={geos.gBrazo} material={mats.acero} castShadow />
      <mesh geometry={geos.anillo} material={mats.anillo} position={[-L * 0.2 - m.anillo * 0.85, signo * -0.04, 0]} castShadow />
    </group>
  );
  const dientes = Math.round(m.peineLargo / 0.034);
  return (
    <group>
      <group rotation={[0, 0, 0.18]}>{mitad(1)}{mitad(-1)}<mesh geometry={geos.tornillo} material={mats.acero} /></group>
      <group position={[0.15, -0.42, -0.25]} rotation={[0.12, 0.25, -0.08]}>
        <mesh geometry={geos.peine} material={mats.peine} castShadow />
        {Array.from({ length: dientes }, (_, i) => <mesh key={i} geometry={geos.diente} material={mats.peine} position={[-m.peineLargo / 2 + 0.03 + i * 0.034, -0.12, 0]} castShadow />)}
      </group>
    </group>
  );
};

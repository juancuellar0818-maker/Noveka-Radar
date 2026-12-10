// Anuncio Pro 3D (fase A): todo el video visual sale de aquí, en la GPU del PC.
// - Un sujeto por plano (objeto del nicho), encuadrado con encuadre.js (zona segura, retícula).
// - Texto DENTRO de la escena: un plano 3D a la distancia del sujeto, con la luz de la paleta,
//   sombra suave y oclusión real (objetos en primer plano pasan por delante).
// - 6 entradas de texto, 11 transiciones, 7 elementos hero, color script frío → cálido.
// El audio se mezcla después (pro.mjs). Fuentes OFL: Archivo Black + Instrument Serif itálica.
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Bloom, DepthOfField, EffectComposer, Noise, Vignette } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import * as THREE from "three";
import archivoUrl from "@fontsource/archivo-black/files/archivo-black-latin-400-normal.woff";
import serifUrl from "@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff";
import { Entorno, mulberry32, texturaPunto } from "../lib3d/comun";
import { crearObjeto } from "./objetos.js";
import { H, W, pxPorUnidad, puntoEnPantalla } from "./encuadre.js";
import { TAM, TRANS_CUADROS, fraseEn } from "./plan.js";
import { calidez, estadoCuadro, mezclar } from "./escena.js";

type Paleta = { fondo: [string, string]; luz: string; acento: string; texto: string; clave: string };
export type AnuncioPro3DProps = { plan: any; paleta: Paleta; material: string; hero: string; ejemplo?: string; ligero?: boolean; audio?: { voz: string; sfx: { f: number; archivo: string; vol: number }[] } };

const SANS = "NovekaDisplay", SERIF = "NovekaSerif";
const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const clamp = (t: number) => Math.min(1, Math.max(0, t));
const v0 = (u: number) => u > 0.5 && u < 0.86;
const resorte = (t: number) => { t = clamp(t); return 1 - Math.exp(-6 * t) * Math.cos(9 * t); };

function useFuentes() {
  const [h] = useState(() => delayRender("fuentes"));
  const [listo, setListo] = useState(false);
  useEffect(() => {
    const a = new FontFace(SANS, `url(${archivoUrl})`);
    const b = new FontFace(SERIF, `url(${serifUrl})`, { style: "italic" });
    Promise.all([a.load(), b.load()]).then(([x, y]) => {
      (document as any).fonts.add(x);
      (document as any).fonts.add(y);
      setListo(true); // vuelve a pintar el texto ya con las fuentes buenas
    });
  }, [h]);
  useEffect(() => { if (listo) requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))); }, [listo, h]);
  return listo;
}

// ───────── Texto en lienzo (se pega a un plano 3D) ─────────
type Palabra = { w: string; clave: boolean };
type Linea = { palabras: Palabra[]; tam: number };

function fuente(p: Palabra, tam = TAM.M) {
  return p.clave ? `italic 400 ${Math.round(tam * (TAM.L / TAM.M))}px ${SERIF}` : `400 ${tam}px ${SANS}`;
}

function medirLinea(ctx: CanvasRenderingContext2D, l: Linea, espaciado: number) {
  let w = 0;
  l.palabras.forEach((p, i) => {
    ctx.font = fuente(p, l.tam);
    (ctx as any).letterSpacing = `${espaciado}px`;
    w += ctx.measureText(p.w).width + (i ? l.tam * 0.28 : 0);
  });
  return w;
}

/** Dibuja la frase activa. prog: 0→1 entrada; salida: 0→1 al final. */
function dibujarFrase(
  ctx: CanvasRenderingContext2D, cw: number, ch: number, lineas: Linea[], alinear: string,
  entrada: string, prog: number, salida: number, pal: { texto: string; clave: string; luz: string }, sombra: [number, number], t: number,
) {
  ctx.clearRect(0, 0, cw, ch);
  const alto = lineas.reduce((s, l) => s + (l.palabras.some((p) => p.clave) ? TAM.L * 1.0 : l.tam * 1.12), 0);
  // Si una línea no cabe (fuentes anchas), se reduce toda la frase igual: la escala se mantiene.
  const anchoMax = Math.max(...lineas.map((l) => medirLinea(ctx, l, -1)));
  const k = Math.min(1, (cw - 16) / anchoMax, (ch - 16) / alto);
  ctx.save();
  ctx.translate(alinear === "centro" ? cw / 2 : 8, ch / 2);
  ctx.scale(k, k);
  ctx.translate(alinear === "centro" ? 0 : 0, -alto / 2);
  const a = clamp(prog) * (1 - clamp(salida));
  const subida = -ease(salida) * 30;
  // Escala con estela: copias fantasma mientras llega.
  const copias = entrada === "escala" && prog < 0.7 ? [1.45, 1.3, 1.15] : [];
  const pasadas: { esc: number; alfa: number; fantasma: boolean }[] = [
    ...copias.map((e, i) => ({ esc: 1 + (e - 1) * (1 - ease(prog)), alfa: 0.16 * (1 - prog) * (i + 1), fantasma: true })),
    { esc: entrada === "escala" ? 1 + 0.35 * (1 - ease(prog)) : entrada === "foco" ? 1 + 0.06 * (1 - ease(prog)) : 1, alfa: 1, fantasma: false },
  ];
  for (const pasada of pasadas) {
    let y = 0;
    let iLetra = 0;
    lineas.forEach((l, li) => {
      const conClave = l.palabras.some((p) => p.clave);
      const altoL = conClave ? TAM.L * 1.0 : l.tam * 1.12;
      const base = y + altoL * 0.8;
      const pl = clamp(prog * 1.6 - li * 0.25); // cada línea entra un poco después
      const esp = entrada === "tracking" ? 28 * (1 - ease(pl)) - 1 : -1;
      const anchoL = medirLinea(ctx, l, esp);
      let x = alinear === "centro" ? -anchoL / 2 : 0;
      ctx.save();
      ctx.translate(0, subida);
      ctx.scale(pasada.esc, pasada.esc);
      if (entrada === "mascara") {
        ctx.beginPath();
        ctx.rect(-cw, y - 4, cw * 3, altoL + 8);
        ctx.clip();
        ctx.translate(0, (1 - ease(pl)) * altoL * 1.05);
      }
      if (entrada === "foco") (ctx as any).filter = `blur(${(1 - ease(pl)) * 14}px)`;
      for (const p of l.palabras) {
        ctx.font = fuente(p, l.tam);
        (ctx as any).letterSpacing = `${p.clave ? 0 : esp}px`;
        const w = ctx.measureText(p.w).width;
        const grad = ctx.createLinearGradient(0, base - altoL, 0, base + 10);
        if (p.clave) { grad.addColorStop(0, "#FFFFFF"); grad.addColorStop(1, pal.clave); }
        else { grad.addColorStop(0, pal.texto); grad.addColorStop(1, mezclar(pal.texto, pal.luz, 0.32)); }
        const letras = entrada === "caida" ? [...p.w] : [p.w];
        let xl = x;
        for (const s of letras) {
          const ws = letras.length > 1 ? ctx.measureText(s).width + (p.clave ? 0 : esp) : w;
          let dy = 0, al = a * pasada.alfa * (entrada === "mascara" || entrada === "caida" ? 1 : ease(pl));
          if (entrada === "caida") {
            const pi = clamp(prog * 2.2 - iLetra * 0.035);
            dy = -(1 - resorte(pi)) * 90;
            al *= clamp(pi * 3);
            iLetra++;
          }
          ctx.globalAlpha = al;
          // Sombra suave de la luz principal (la luz viene de arriba a la izquierda).
          if (!pasada.fantasma) {
            ctx.shadowColor = "rgba(0,0,0,0.55)";
            ctx.shadowBlur = 22;
            ctx.shadowOffsetX = sombra[0];
            ctx.shadowOffsetY = sombra[1];
          }
          ctx.fillStyle = grad;
          ctx.fillText(s, xl, base + dy);
          ctx.shadowColor = "transparent";
          if (p.clave && !pasada.fantasma) {
            // Brillo interior de la palabra clave (respira suave).
            ctx.shadowColor = pal.clave;
            ctx.shadowBlur = 26 + Math.sin(t * 3) * 6;
            ctx.shadowOffsetX = ctx.shadowOffsetY = 0;
            ctx.globalAlpha = al * 0.7;
            ctx.fillText(s, xl, base + dy);
            ctx.shadowColor = "transparent";
          }
          xl += ws;
        }
        x += w + l.tam * 0.28;
      }
      (ctx as any).filter = "none";
      ctx.restore();
      y += altoL;
    });
  }
  // Barrido de luz: una franja clara cruza el texto ya escrito.
  if (entrada === "barrido" && prog < 1) {
    ctx.globalCompositeOperation = "source-atop";
    const bx = -cw + ease(prog) * cw * 2.4;
    const g = ctx.createLinearGradient(bx - 160, 0, bx + 160, 0);
    g.addColorStop(0, "rgba(255,255,255,0)");
    g.addColorStop(0.5, "rgba(255,255,255,0.85)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.globalAlpha = 1;
    ctx.fillStyle = g;
    ctx.fillRect(-cw, -50, cw * 3, alto + 100);
    ctx.globalCompositeOperation = "source-over";
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

/** CTA: "Comenta" + palabra extruida + subtítulo. */
function dibujarCta(ctx: CanvasRenderingContext2D, cw: number, ch: number, cta: string, sub: string, prog: number, pal: { texto: string; clave: string; luz: string }, t: number) {
  ctx.clearRect(0, 0, cw, ch);
  ctx.textAlign = "center";
  const a = ease(prog);
  ctx.globalAlpha = a;
  ctx.font = `400 ${TAM.M}px ${SANS}`;
  ctx.fillStyle = pal.texto;
  ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 18; ctx.shadowOffsetX = 6; ctx.shadowOffsetY = 8;
  ctx.fillText("Comenta", cw / 2, ch * 0.22 + (1 - a) * 30);
  // Palabra clave extruida: capas hacia atrás más oscuras (relieve 3D) + cara con degradado.
  const tam = TAM.L * 1.5;
  ctx.font = `400 ${tam}px ${SANS}`;
  (ctx as any).letterSpacing = `${(1 - ease(prog * 1.3)) * 30}px`;
  const yC = ch * 0.56;
  const e = resorte(prog * 1.2);
  ctx.save();
  ctx.translate(cw / 2, yC);
  ctx.scale(0.7 + 0.3 * e, 0.7 + 0.3 * e);
  ctx.shadowColor = "transparent";
  for (let i = 12; i > 0; i--) {
    ctx.fillStyle = mezclar(pal.clave, "#05070B", 0.55 + i * 0.025);
    ctx.fillText(cta, i * 1.4, i * 1.9);
  }
  const g = ctx.createLinearGradient(0, -tam * 0.8, 0, tam * 0.1);
  g.addColorStop(0, "#FFFFFF");
  g.addColorStop(1, pal.clave);
  ctx.fillStyle = g;
  ctx.shadowColor = pal.clave; ctx.shadowBlur = 30 + Math.sin(t * 4) * 8;
  ctx.fillText(cta, 0, 0);
  ctx.restore();
  (ctx as any).letterSpacing = "0px";
  ctx.shadowColor = "transparent";
  ctx.font = `400 ${TAM.S}px ${SANS}`;
  ctx.fillStyle = mezclar(pal.texto, pal.luz, 0.25);
  ctx.globalAlpha = ease(prog * 1.5 - 0.4);
  ctx.fillText(sub, cw / 2, ch * 0.84);
  ctx.globalAlpha = 1;
  ctx.textAlign = "left";
}

function dibujarEtiqueta(ctx: CanvasRenderingContext2D, texto: string) {
  ctx.font = `400 26px ${SANS}`;
  const w = ctx.measureText(texto).width + 28;
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = "rgba(15,23,42,0.75)";
  ctx.strokeStyle = "rgba(148,163,184,0.5)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  (ctx as any).roundRect(4, 4, w, 40, 20);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#CBD5E1";
  ctx.fillText(texto, 18, 34);
  ctx.globalAlpha = 1;
}

/** Pantalla del celular con el chat (mensajes que llegan durante el plano). */
function dibujarChat(ctx: CanvasRenderingContext2D, chat: any, u: number, pal: Paleta) {
  const cw = ctx.canvas.width, ch = ctx.canvas.height;
  ctx.fillStyle = "#0B1220"; ctx.fillRect(0, 0, cw, ch);
  ctx.fillStyle = "#111A2E"; ctx.fillRect(0, 0, cw, 150);
  ctx.fillStyle = pal.luz; ctx.beginPath(); ctx.arc(70, 90, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#F8FAFC"; ctx.font = `400 34px ${SANS}`; ctx.fillText(chat.titulo ?? "Negocio", 120, 102);
  let y = 230;
  (chat.mensajes ?? []).forEach((m: any, i: number) => {
    const aparece = 0.08 + i * 0.36;
    if (u < aparece) {
      if (m.de === "bot" && u > aparece - 0.18) { // "escribiendo…"
        ctx.fillStyle = "#1E293B"; ctx.beginPath(); (ctx as any).roundRect(cw - 200, y, 150, 70, 30); ctx.fill();
        for (let d = 0; d < 3; d++) { ctx.fillStyle = `rgba(226,232,240,${0.4 + 0.6 * Math.abs(Math.sin(u * 30 + d))})`; ctx.beginPath(); ctx.arc(cw - 160 + d * 35, y + 35, 9, 0, Math.PI * 2); ctx.fill(); }
      }
      return;
    }
    const a = ease((u - aparece) / 0.08);
    ctx.font = `400 36px ${SANS}`;
    const palabras = String(m.t).split(" ");
    const lineas: string[] = [];
    let cur = "";
    for (const p of palabras) { const prueba = cur ? cur + " " + p : p; if (ctx.measureText(prueba).width > cw * 0.62 && cur) { lineas.push(cur); cur = p; } else cur = prueba; }
    if (cur) lineas.push(cur);
    const bw = Math.max(...lineas.map((l) => ctx.measureText(l).width)) + 56, bh = lineas.length * 48 + 36;
    const bx = m.de === "bot" ? cw - bw - 40 : 40;
    ctx.globalAlpha = a;
    ctx.fillStyle = m.de === "bot" ? pal.luz : "#1E293B";
    ctx.beginPath(); (ctx as any).roundRect(bx, y + (1 - a) * 30, bw, bh, 28); ctx.fill();
    ctx.fillStyle = "#F8FAFC";
    lineas.forEach((l, j) => ctx.fillText(l, bx + 28, y + (1 - a) * 30 + 56 + j * 48));
    ctx.globalAlpha = 1;
    y += bh + 30;
  });
}

// ───────── Elementos hero ─────────
const Hero: React.FC<{ tipo: string; color: string; acento: string; t: number; semilla: number; detras?: [number, number, number]; mira?: THREE.Quaternion }> = ({ tipo, color, acento, t, semilla, detras, mira }) => {
  const r = useMemo(() => mulberry32(semilla), [semilla]);
  const punto = useMemo(texturaPunto, []);
  const datos = useMemo(() => {
    if (tipo === "particulas") {
      const n = 900, p = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, rr = 2.2 + r() * 6; p[i * 3] = Math.cos(a) * rr; p[i * 3 + 1] = (r() - 0.5) * 12; p[i * 3 + 2] = Math.sin(a) * rr; }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); return { g };
    }
    if (tipo === "cinta") {
      const pts = Array.from({ length: 120 }, (_, i) => { const a = i * 0.16; return new THREE.Vector3(Math.cos(a) * (2.4 + Math.sin(i * 0.05)), -4 + i * 0.07, Math.sin(a) * (2.4 + Math.sin(i * 0.05))); });
      return { g: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 0.05, 8) };
    }
    if (tipo === "tela") return { g: new THREE.PlaneGeometry(34, 46, 90, 110) };
    if (tipo === "liquido") return { g: new THREE.IcosahedronGeometry(1.4, 24) };
    if (tipo === "prismas") return { items: Array.from({ length: 12 }, () => ({ p: [(r() - 0.5) * 12, (r() - 0.5) * 14, -4 - r() * 7], v: 0.3 + r(), f: r() * 6, s: 0.2 + r() * 0.3 })) };
    return {};
  }, [tipo, r]);
  const base = useMemo(() => (datos.g && tipo === "tela" ? (datos.g.attributes.position.array as Float32Array).slice() : null), [datos, tipo]);
  const baseLiq = useMemo(() => (datos.g && tipo === "liquido" ? (datos.g.attributes.position.array as Float32Array).slice() : null), [datos, tipo]);
  if (tipo === "tela" && datos.g && base) {
    const pos = datos.g.attributes.position.array as Float32Array;
    for (let i = 0; i < pos.length; i += 3) pos[i + 2] = Math.sin(base[i] * 0.45 + t * 1.2) * 0.9 + Math.cos(base[i + 1] * 0.35 + t * 0.8) * 0.7;
    datos.g.attributes.position.needsUpdate = true;
    datos.g.computeVertexNormals();
  }
  if (tipo === "liquido" && datos.g && baseLiq) {
    const pos = datos.g.attributes.position.array as Float32Array;
    for (let i = 0; i < pos.length; i += 3) {
      const x = baseLiq[i], y = baseLiq[i + 1], z = baseLiq[i + 2];
      const n = 1 + 0.12 * Math.sin(x * 2.2 + t * 2) * Math.cos(y * 2.6 + t * 1.6) + 0.06 * Math.sin(z * 4 + t * 3);
      pos[i] = x * n; pos[i + 1] = y * n; pos[i + 2] = z * n;
    }
    datos.g.attributes.position.needsUpdate = true;
    datos.g.computeVertexNormals();
  }
  switch (tipo) {
    case "particulas":
      return <points geometry={datos.g} rotation={[0, t * 0.12, 0]} position={[0, Math.sin(t * 0.3) * 0.3, 0]}><pointsMaterial map={punto} color={color} size={0.08} transparent opacity={0.85} depthWrite={false} toneMapped={false} /></points>;
    case "cinta":
      return <mesh geometry={datos.g} rotation={[0.15, t * 0.35, 0]}><meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.6} toneMapped={false} /></mesh>;
    case "tela":
      return <mesh geometry={datos.g} position={detras ?? [0, 0, -5]} quaternion={mira ?? undefined}><meshLambertMaterial color={mezclar("#05070B", color, 0.12)} side={THREE.DoubleSide} /></mesh>;
    case "liquido":
      return <mesh geometry={datos.g} position={[2.2, -1.6, -3.2]}><meshPhysicalMaterial color={color} transmission={0.9} thickness={1.5} roughness={0.05} ior={1.33} iridescence={0.4} /></mesh>;
    case "grid":
      return (
        <group position={[0, -2.2, 0]}>
          <gridHelper args={[60, 60, acento, color]} position={[0, 0, (t * 0.8) % 1]} />
          <gridHelper args={[60, 30, color, color]} position={[0, 8, -8]} rotation={[Math.PI / 2, 0, 0]} />
        </group>
      );
    case "anillos":
      return (
        <group rotation={[0.4, t * 0.25, 0.2]}>
          {[2.4, 3.1, 3.9].map((rr, i) => (
            <mesh key={i} rotation={[Math.PI / 2 + i * 0.35 + t * 0.2 * (i % 2 ? 1 : -1), i * 0.6, 0]}>
              <torusGeometry args={[rr, 0.025, 12, 160]} />
              <meshStandardMaterial color={i === 1 ? acento : color} emissive={i === 1 ? acento : color} emissiveIntensity={1.8} toneMapped={false} />
            </mesh>
          ))}
        </group>
      );
    case "prismas":
      return (
        <group>
          {(datos.items ?? []).map((it: any, i: number) => (
            <mesh key={i} position={[it.p[0], it.p[1] + Math.sin(t * it.v + it.f) * 0.4, it.p[2]]} rotation={[t * it.v * 0.5 + it.f, t * it.v * 0.7, 0.3]} scale={it.s}>
              <cylinderGeometry args={[1, 1, 1.6, 3]} />
              <meshPhysicalMaterial color={i % 3 ? color : acento} transmission={0.85} thickness={0.6} roughness={0.08} iridescence={0.5} />
            </mesh>
          ))}
        </group>
      );
    default:
      return null;
  }
};

// ───────── Cámara: copia la cámara resuelta del cuadro ─────────
const Camara: React.FC<{ cam: THREE.PerspectiveCamera }> = ({ cam }) => {
  const { camera } = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.position.copy(cam.position);
  c.quaternion.copy(cam.quaternion);
  c.fov = cam.fov;
  c.near = 0.1; c.far = 200;
  c.updateProjectionMatrix();
  c.updateMatrixWorld();
  return null;
};

export const AnuncioPro3D: React.FC<AnuncioPro3DProps> = ({ plan, paleta, material: materialPedido, hero, ejemplo = "Ejemplo", audio, ligero = false }) => {
  // Versión ligera (respaldo sin GPU): mismo plan, encuadre y texto; sin vidrio transmisivo ni desenfoque de lente.
  const material = ligero && materialPedido === "vidrio" ? "ceramica" : materialPedido;
  const fuentesListas = useFuentes();
  void fuentesListas;
  const f = useCurrentFrame();
  // Un objeto 3D por sujeto distinto del plan (los secundarios también salen de aquí).
  const objetos = useMemo(() => {
    const m = new Map<string, THREE.Group>();
    for (const p of plan.planos) for (const id of [p.sujeto, ...p.secundarios]) if (!m.has(id)) m.set(id, crearObjeto(id, material, paleta));
    return m;
  }, [plan, material, paleta]);
  const mitadDe = (id: string) => objetos.get(id)!.userData.mitad as number[];
  const e = estadoCuadro(plan, f, mitadDe);
  const p = e.plano;
  const t = e.t;
  const cal = calidez(plan, t);
  // Color script: frío en el problema, la paleta completa desde el giro.
  const luz = mezclar(mezclar(paleta.luz, "#7FA6E0", 0.45), paleta.luz, cal);
  const acento = mezclar(mezclar(paleta.acento, "#9DB7DD", 0.4), paleta.acento, cal);
  const fondo = useMemo<[string, string, string]>(() => [paleta.fondo[0], paleta.fondo[1], "#05070B"], [paleta]);

  // Sujeto
  const sujeto = objetos.get(p.sujeto)!;
  sujeto.rotation.set(e.rot.pitch, e.rot.yaw, e.rot.roll, "YXZ");
  sujeto.position.set(0, 0, 0);
  const escNorm = sujeto.userData.escNorm ?? (sujeto.userData.escNorm = sujeto.scale.x);
  sujeto.scale.setScalar(escNorm * e.escala);

  // Pantalla del celular (chat) en el plano de interfaz.
  const chat = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 540; c.height = 1150;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return { c, tex };
  }, []);
  if (!p.chat) sujeto.traverse((o: any) => {
    if (o.material?.userData?.rol === "pantalla" && o.material.map) {
      o.material.map = null; o.material.emissiveMap = null;
      o.material.emissive = new THREE.Color(luz); o.material.emissiveIntensity = 0.25; o.material.needsUpdate = true;
    }
  });
  if (p.chat) {
    dibujarChat(chat.c.getContext("2d")!, p.chat, e.u, paleta);
    chat.tex.needsUpdate = true;
    sujeto.traverse((o: any) => {
      if (o.material?.userData?.rol === "pantalla" && o.material.map !== chat.tex) {
        o.material.map = chat.tex;
        o.material.emissiveMap = chat.tex;
        o.material.emissive = new THREE.Color("#FFFFFF");
        o.material.emissiveIntensity = 0.7;
        o.material.needsUpdate = true;
      }
    });
  }

  // Texto: lienzo del tamaño exacto de la caja reservada, en un plano 3D a la distancia del sujeto.
  const caja = e.texto;
  const cw = Math.round(caja.x1 - caja.x0), ch = Math.round(caja.y1 - caja.y0);
  const lienzo = useMemo(() => {
    const c = document.createElement("canvas");
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    return { c, tex };
  }, []);
  if (lienzo.c.width !== cw || lienzo.c.height !== ch) { lienzo.c.width = cw; lienzo.c.height = ch; lienzo.tex.dispose(); }
  const ctx = lienzo.c.getContext("2d")!;
  const frase = fraseEn(plan, t);
  const durF = frase.fin - frase.ini;
  const prog = clamp((t - frase.ini) / 0.45 + (frase === plan.frases[0] ? 0.35 : 0));
  const salida = frase.cta ? 0 : clamp((t - (frase.fin - 0.12)) / 0.12);
  const pal = { texto: paleta.texto, clave: paleta.clave, luz };
  if (frase.cta) dibujarCta(ctx, cw, ch, plan.cta, plan.ctaSub, clamp((t - frase.ini) / 0.6), pal, t);
  else {
    const lineas: Linea[] = frase.lineas.map((l: number[]) => ({ palabras: l.map((j) => ({ w: frase.palabras[j].w, clave: frase.palabras[j].clave })), tam: TAM.M }));
    dibujarFrase(ctx, cw, ch, lineas, e.alinear, frase.entrada, prog, salida, pal, [7, 10], t);
  }
  // "Ejemplo": una sola vez, pequeño, en el plano del chat.
  if (p.chat && !frase.cta) dibujarEtiqueta(ctx, ejemplo);
  lienzo.tex.needsUpdate = true;
  void durF;
  const dTexto = e.distancia;
  const centro = puntoEnPantalla(e.cam, (caja.x0 + caja.x1) / 2, (caja.y0 + caja.y1) / 2, dTexto);
  const ppu = pxPorUnidad(e.cam, dTexto);

  // Objeto en primer plano que cruza (desenfocado) cada 3 planos: pasa por delante del texto.
  const cruce = p.i % 3 === 1 && p.secundarios.length ? (() => {
    const v = clamp((e.u - 0.5) / 0.35); // cruza rápido al final del plano
    const px = -250 + v * (W + 500), py = caja.y1 + 120 + Math.sin(v * Math.PI) * 80; // roza el borde de la caja de texto
    const pos = puntoEnPantalla(e.cam, px, py, e.distancia * 0.45);
    return { id: p.secundarios[0], pos, rot: t * 1.3 };
  })() : null;
  const cruceObj = useMemo(() => {
    const m = new Map<string, THREE.Group>();
    for (const pl of plan.planos) if (pl.secundarios[0] && !m.has(pl.secundarios[0])) m.set(pl.secundarios[0], crearObjeto(pl.secundarios[0], material, paleta));
    return m;
  }, [plan, material, paleta]);

  // Secundarios de fondo: otros objetos del nicho, lejos y desenfocados, a la deriva.
  const fondoObjs = useMemo(() => {
    const r = mulberry32(plan.eleccion.semilla + 5);
    return plan.planos[0].secundarios.slice(0, 3).map((id: string, i: number) => {
      const o = crearObjeto(id, material, paleta);
      const a = (i / 3) * Math.PI * 2 + r();
      return { o, base: [Math.cos(a) * 5, (r() - 0.5) * 6, Math.sin(a) * 5 - 3], v: 0.3 + r() * 0.4, f: r() * 6 };
    });
  }, [plan, material, paleta]);

  // Transiciones superpuestas (2D) en los primeros cuadros del plano.
  const k = e.k;
  const tr = p.transicion;
  let filtro = `saturate(${0.78 + 0.32 * cal}) brightness(${0.96 + 0.06 * cal})`;
  if (k > 0 && (tr === "desenfoque" || tr === "zoom-a-traves")) filtro += ` blur(${k * (tr === "desenfoque" ? 22 : 10)}px)`;
  if (k > 0 && tr === "whip-pan") filtro += ` blur(${k * 14}px)`;
  const escalaCss = k > 0 && tr === "corte-seco" ? 1 + 0.05 * k : 1;
  const dirLuz = new THREE.Vector3(-1, 1.2, 0.6).applyQuaternion(e.cam.quaternion).multiplyScalar(e.distancia);

  return (
    <AbsoluteFill style={{ background: "#05070B" }}>
      <AbsoluteFill style={{ filter: filtro, transform: `scale(${escalaCss})` }}>
        <ThreeCanvas width={W} height={H} camera={{ fov: 32, position: [0, 0, 9], near: 0.1, far: 200 }} gl={{ antialias: true }}>
          <Entorno fondo={fondo} intensidad={0.05} />
          <Camara cam={e.cam} />
          <fog attach="fog" args={[paleta.fondo[1], e.distancia + 4, e.distancia + 22]} />
          <ambientLight intensity={0.12} />
          <directionalLight position={dirLuz.toArray()} intensity={2.6} color={luz} />
          <pointLight position={e.cam.position.clone().add(new THREE.Vector3(3, -2, 0).applyQuaternion(e.cam.quaternion)).toArray()} intensity={18} color={acento} />
          <pointLight position={new THREE.Vector3(0, 2.5, 0).sub(e.cam.position.clone().normalize().multiplyScalar(3)).toArray()} intensity={40} color={acento} />
          <primitive object={sujeto} />
          {fondoObjs.map((s: any, i: number) => {
            s.o.position.set(s.base[0], s.base[1] + Math.sin(t * s.v + s.f) * 0.4, s.base[2]);
            s.o.rotation.set(t * 0.2 + s.f, t * s.v, 0.2);
            s.o.scale.setScalar(0.55);
            return <primitive key={i} object={s.o} />;
          })}
          {cruce ? (() => { const o = cruceObj.get(cruce.id)!; o.position.copy(cruce.pos); o.rotation.set(cruce.rot, cruce.rot * 0.7, 0); o.scale.setScalar(0.36); o.visible = v0(e.u); return <primitive object={o} />; })() : null}
          <Hero tipo={ligero && (hero === "prismas" || hero === "liquido") ? "anillos" : hero} color={luz} acento={acento} t={t} semilla={plan.eleccion.semilla} detras={e.cam.position.clone().normalize().multiplyScalar(-7).toArray() as any} mira={e.cam.quaternion.clone()} />
          <mesh position={centro.toArray()} quaternion={e.cam.quaternion.clone()} renderOrder={5}>
            <planeGeometry args={[cw / ppu, ch / ppu]} />
            <meshBasicMaterial map={lienzo.tex} transparent toneMapped={false} depthWrite={false} color={mezclar("#FFFFFF", luz, 0.12)} />
          </mesh>
          {ligero ? (
            <EffectComposer multisampling={0}>
              <Bloom luminanceThreshold={0.9} luminanceSmoothing={0.15} intensity={0.6} mipmapBlur radius={0.6} />
              <Vignette offset={0.25} darkness={0.75} />
            </EffectComposer>
          ) : (
            <EffectComposer multisampling={0}>
              <DepthOfField target={[0, 0, 0]} focalLength={0.05} bokehScale={2 + e.pose.desenfoque * 4} />
              <Bloom luminanceThreshold={0.9} luminanceSmoothing={0.15} intensity={0.6} mipmapBlur radius={0.6} />
              <Noise opacity={0.05} blendFunction={BlendFunction.OVERLAY} />
              <Vignette offset={0.25} darkness={0.75} />
            </EffectComposer>
          )}
        </ThreeCanvas>
      </AbsoluteFill>
      <Transicion tipo={tr} k={k} fondo={paleta.fondo[1]} luz={luz} />
      {audio ? <Audio src={staticFile(audio.voz)} /> : null}
      {audio?.sfx.map((s, i) => (
        <Sequence key={i} from={s.f} durationInFrames={45}>
          <Audio src={staticFile(s.archivo)} volume={s.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

const Transicion: React.FC<{ tipo: string | null; k: number; fondo: string; luz: string }> = ({ tipo, k, fondo, luz }) => {
  if (!tipo || k <= 0) return null;
  const e = 1 - k; // avance 0→1
  switch (tipo) {
    case "mascara-circular": {
      const r = ease(e) * 1300;
      return <AbsoluteFill style={{ background: fondo, WebkitMaskImage: `radial-gradient(circle at 50% 45%, transparent ${r}px, black ${r + 2}px)` }} />;
    }
    case "mascara-diagonal": {
      const x = ease(e) * 180;
      return <AbsoluteFill style={{ background: fondo, clipPath: `polygon(${x}% 0, 100% 0, 100% 100%, ${x - 60}% 100%)` }} />;
    }
    case "persiana":
      return (
        <AbsoluteFill>
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} style={{ position: "absolute", left: 0, right: 0, top: `${i * 12.5}%`, height: `${12.5 * (1 - ease(e * 1.2 - i * 0.03))}%`, background: fondo }} />
          ))}
        </AbsoluteFill>
      );
    case "barrido-luz":
      return <AbsoluteFill style={{ background: `linear-gradient(105deg, transparent ${ease(e) * 140 - 40}%, ${luz}AA ${ease(e) * 140 - 20}%, transparent ${ease(e) * 140}%)`, mixBlendMode: "screen" }} />;
    case "destello":
      return <AbsoluteFill style={{ background: "#FFFFFF", opacity: k * 0.45 }} />;
    case "corte-match":
      return <AbsoluteFill style={{ background: luz, opacity: k * 0.15, mixBlendMode: "screen" }} />;
    default:
      return null;
  }
};
void TRANS_CUADROS;

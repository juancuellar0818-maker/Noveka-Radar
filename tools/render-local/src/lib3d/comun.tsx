// Piezas comunes de las escenas 3D: formas de los iconos propios, entorno de reflejos y utilidades.
// Todo es determinista (sin Math.random ni reloj).
import React, { useEffect, useMemo, useState } from "react";
import { continueRender, delayRender } from "remotion";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rounded(w: number, h: number, r: number, x = 0, y = 0) {
  const s = new THREE.Shape();
  roundedPath(s, w, h, r, x, y);
  return s;
}
function roundedPath(s: THREE.Shape | THREE.Path, w: number, h: number, r: number, x = 0, y = 0) {
  s.moveTo(x - w / 2 + r, y - h / 2);
  s.lineTo(x + w / 2 - r, y - h / 2);
  s.quadraticCurveTo(x + w / 2, y - h / 2, x + w / 2, y - h / 2 + r);
  s.lineTo(x + w / 2, y + h / 2 - r);
  s.quadraticCurveTo(x + w / 2, y + h / 2, x + w / 2 - r, y + h / 2);
  s.lineTo(x - w / 2 + r, y + h / 2);
  s.quadraticCurveTo(x - w / 2, y + h / 2, x - w / 2, y + h / 2 - r);
  s.lineTo(x - w / 2, y - h / 2 + r);
  s.quadraticCurveTo(x - w / 2, y - h / 2, x - w / 2 + r, y - h / 2);
}
function hueco(w: number, h: number, r: number, x: number, y: number) {
  const p = new THREE.Path();
  // Los huecos van en sentido contrario al contorno.
  p.moveTo(x - w / 2 + r, y - h / 2);
  p.quadraticCurveTo(x - w / 2, y - h / 2, x - w / 2, y - h / 2 + r);
  p.lineTo(x - w / 2, y + h / 2 - r);
  p.quadraticCurveTo(x - w / 2, y + h / 2, x - w / 2 + r, y + h / 2);
  p.lineTo(x + w / 2 - r, y + h / 2);
  p.quadraticCurveTo(x + w / 2, y + h / 2, x + w / 2, y + h / 2 - r);
  p.lineTo(x + w / 2, y - h / 2 + r);
  p.quadraticCurveTo(x + w / 2, y - h / 2, x + w / 2 - r, y - h / 2);
  p.lineTo(x - w / 2 + r, y - h / 2);
  return p;
}
function circulo(r: number, x = 0, y = 0, agujero = false) {
  const p = agujero ? new THREE.Path() : new THREE.Shape();
  p.absarc(x, y, r, 0, Math.PI * 2, agujero);
  return p;
}

export type Icono = "chat" | "calendario" | "campana" | "carrito" | "engranaje";
export const ICONOS: Icono[] = ["chat", "calendario", "campana", "carrito", "engranaje"];

/** Formas 2D de los iconos propios de Noveka (~0.9 unidades de ancho), para extruir. */
export function formasIcono(icono: Icono): THREE.Shape[] {
  switch (icono) {
    case "chat": {
      const b = rounded(0.9, 0.62, 0.24, 0, 0.05);
      const cola = new THREE.Shape();
      cola.moveTo(-0.26, -0.24);
      cola.lineTo(-0.38, -0.44);
      cola.lineTo(-0.04, -0.24);
      // tres puntos de "escribiendo" calados
      [-0.22, 0, 0.22].forEach((x) => b.holes.push(circulo(0.06, x, 0.05, true) as THREE.Path));
      return [b, cola];
    }
    case "calendario": {
      const b = rounded(0.86, 0.8, 0.14, 0, -0.04);
      for (let fila = 0; fila < 2; fila++)
        for (let col = 0; col < 3; col++) b.holes.push(hueco(0.16, 0.14, 0.03, -0.24 + col * 0.24, -0.08 - fila * 0.2));
      b.holes.push(hueco(0.7, 0.1, 0.03, 0, 0.2));
      const a1 = rounded(0.09, 0.24, 0.04, -0.2, 0.4);
      const a2 = rounded(0.09, 0.24, 0.04, 0.2, 0.4);
      return [b, a1, a2];
    }
    case "campana": {
      const s = new THREE.Shape();
      s.moveTo(-0.44, -0.24);
      s.quadraticCurveTo(-0.32, -0.12, -0.3, 0.06);
      s.bezierCurveTo(-0.3, 0.36, -0.16, 0.44, 0, 0.44);
      s.bezierCurveTo(0.16, 0.44, 0.3, 0.36, 0.3, 0.06);
      s.quadraticCurveTo(0.32, -0.12, 0.44, -0.24);
      s.lineTo(-0.44, -0.24);
      const asa = circulo(0.07, 0, 0.48) as THREE.Shape;
      const badajo = circulo(0.1, 0, -0.34) as THREE.Shape;
      return [s, asa, badajo];
    }
    case "carrito": {
      const c = new THREE.Shape();
      c.moveTo(-0.34, 0.24);
      c.lineTo(0.44, 0.24);
      c.lineTo(0.34, -0.12);
      c.lineTo(-0.26, -0.12);
      c.lineTo(-0.34, 0.24);
      c.holes.push(hueco(0.16, 0.12, 0.02, -0.12, 0.08), hueco(0.16, 0.12, 0.02, 0.1, 0.08));
      const asa = rounded(0.26, 0.07, 0.03, -0.43, 0.32);
      const barra = rounded(0.64, 0.06, 0.03, 0.02, -0.21);
      const r1 = circulo(0.07, -0.18, -0.36) as THREE.Shape;
      const r2 = circulo(0.07, 0.24, -0.36) as THREE.Shape;
      return [c, asa, barra, r1, r2];
    }
    case "engranaje": {
      const s = new THREE.Shape();
      const dientes = 9;
      const rExt = 0.46, rInt = 0.36;
      for (let i = 0; i < dientes * 4; i++) {
        const a = (i / (dientes * 4)) * Math.PI * 2;
        const r = i % 4 === 1 || i % 4 === 2 ? rExt : rInt;
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        if (i === 0) s.moveTo(x, y);
        else s.lineTo(x, y);
      }
      s.closePath();
      s.holes.push(circulo(0.15, 0, 0, true) as THREE.Path);
      return [s];
    }
  }
}

export function geoFicha() {
  return new THREE.ExtrudeGeometry(rounded(1.4, 1.4, 0.42), { depth: 0.34, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.09, bevelSegments: 8, curveSegments: 20 });
}
export function geoIcono(icono: Icono) {
  const g = new THREE.ExtrudeGeometry(formasIcono(icono), { depth: 0.1, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 3, curveSegments: 14 });
  g.center();
  return g;
}

/** Entorno de reflejos. Con `fondo` pinta un degradado (planos opacos); sin él, fondo transparente (piezas con alfa). */
export const Entorno: React.FC<{ fondo?: [string, string, string]; intensidad?: number }> = ({ fondo, intensidad = 0.04 }) => {
  const { gl, scene } = useThree();
  const [h] = useState(() => delayRender("entorno"));
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), intensidad).texture;
    if (fondo) {
      const c = document.createElement("canvas");
      c.width = 64;
      c.height = 256;
      const g = c.getContext("2d")!;
      const grad = g.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, fondo[0]);
      grad.addColorStop(0.55, fondo[1]);
      grad.addColorStop(1, fondo[2]);
      g.fillStyle = grad;
      g.fillRect(0, 0, 64, 256);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      scene.background = tex;
    } else {
      scene.background = null;
      gl.setClearColor(0x000000, 0);
    }
    const ctx = gl.getContext();
    const ext = ctx.getExtension("WEBGL_debug_renderer_info");
    console.log("NOVEKA_GPU " + String(ext ? ctx.getParameter(ext.UNMASKED_RENDERER_WEBGL) : ctx.getParameter(ctx.RENDERER)));
    continueRender(h);
  }, [gl, scene, h, fondo, intensidad]);
  return null;
};

/** Textura redonda suave para partículas (bokeh). */
export function texturaPunto() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "rgba(255,255,255,1)");
  r.addColorStop(0.35, "rgba(255,255,255,0.55)");
  r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export const useMemoGeo = <T,>(f: () => T, deps: unknown[] = []) => useMemo(f, deps); // eslint-disable-line

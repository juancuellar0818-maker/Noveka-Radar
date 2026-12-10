// Cámara, suelo, foco y pose del sujeto de un plano 3D del Anuncio Pro. JS puro: lo usan la escena
// de three.js (Escena3D.tsx) y Node (lib/blender.mjs), para que Blender ruede el plano con la MISMA
// cámara, la misma luz y la misma animación que three.js.
import * as THREE from "three";
import { CURVAS, LAYOUTS, clamp, mezclar, W, H } from "./diseno.js";
import { gruposEn, modeloDe, SUJETOS_DECLARATIVOS, tamDeclarativo } from "./piezas.js";
const esDecl = (p) => SUJETOS_DECLARATIVOS.has(p.sujeto);
/** Modelo declarativo armado del plano (con el acento del video). */
export const armadoDe = (p) => modeloDe(p, p.acento ?? "#5B9BFF");

export const FOV = 30;
export const ease = (nombre, x) => CURVAS[nombre](clamp(x));
export const rect = (r) => ({ x: r.x0, y: r.y0, w: r.x1 - r.x0, h: r.y1 - r.y0, cx: (r.x0 + r.x1) / 2, cy: (r.y0 + r.y1) / 2 });
/** Rectángulo del sujeto en un plano 3D (los planos 3D siempre usan el del layout). */
export const cajaPlano = (p) => rect(LAYOUTS[p.layout].sujeto);

/** Tamaño aproximado (ancho, alto) de cada sujeto para encuadrarlo en su rectángulo. */
export function tamSujeto(p) {
  const m = p.modelo ?? {};
  switch (p.sujeto) {
    case "celular": return p.visual === "celular-vibra" ? [m.alto * 0.72, m.alto * 0.7] : [m.ancho * 1.15, m.alto * 1.08];
    case "caja-celular": return [m.ancho * 1.5, m.alto * 1.25];
    case "hamburguesa": return [m.radio * 2.3, 1.7];
    case "comanda": return [m.ancho * 1.5, m.largo + 0.7];
    case "etiqueta": return [m.ancho * 1.4, m.alto + 1.2];
    case "tazon-tinte": return [m.radio * 2.25, m.alto * 1.9 + 0.25];
    case "tijeras": return [m.largo * 0.95, m.largo * 0.95 + 0.25];
    default: return esDecl(p) ? tamDeclarativo(p) : [1.5, 1.5];
  }
}

/** Pose de cámara del plano: una sola curva de inicio a fin, diseñada para su duración. */
export function poseCamara(p, u) {
  const a = p.anim; const k = ease(a.easing, u);
  let az = mezclar(a.ang0, a.ang1, k) * 0.5, el = mezclar(a.elev0, a.elev1, k), dist = 1, lat = 0, yaw = 0;
  const elBase = p.sujeto === "caja-celular" ? 34 : p.visual === "celular-vibra" ? 52 : ({ consola: 24, llaves: 30, plato: 26 })[p.sujeto] ?? 0; // la caja y el celular acostado se miran desde arriba
  switch (a.tipo) {
    case "giro-revela": az = 0; yaw = mezclar(a.ang0, a.ang1, ease("back-suave", u)) * 1.4; break; // gira el objeto, no la cámara
    case "dolly-arco": dist = mezclar(1.18, 0.96, k); break;
    case "grua-baja": el = mezclar(Math.max(18, a.elev1 + 8), -4, k); break;
    case "push-macro": dist = mezclar(1.25, 0.82, k); az *= 0.4; break;
    case "orbita-corta": az = mezclar(a.ang0, a.ang1, k) * 0.8; break;
    case "elevacion": el = mezclar(-6, Math.max(14, a.elev1), k); break;
    case "inclinacion-luz": az *= 0.3; el = mezclar(a.elev0, a.elev0 + 4, k); break;
    case "travelling-lateral": lat = mezclar(-0.35, 0.35, k); az *= 0.3; break;
  }
  if (a.secundarias?.includes("deriva")) { az += u * 3; el += u * 1.5; }
  return { az, el: el + elBase, dist, lat, yaw };
}

/** Altura del piso según el sujeto. */
export function sueloDe(p) {
  const m = p.modelo ?? {};
  if (esDecl(p)) return -armadoDe(p).alto * 0.5;
  return p.sujeto === "hamburguesa" ? -0.56 : p.sujeto === "comanda" ? -(m.largo * 0.6) - 0.2 : p.sujeto === "etiqueta" ? -m.alto / 2 - 0.6 : p.sujeto === "tazon-tinte" ? -m.alto * 0.6 : p.sujeto === "tijeras" ? -0.78 : -0.95;
}

/** Cámara del plano en el instante u: posición, punto al que mira y desplazamiento del lente (px). */
export function camaraPlano(p, u, caja, foco) {
  const [sw, sh] = tamSujeto(p);
  const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  const dH = (sh * 0.5) / tan * (H / caja.h);
  const dW = (sw * 0.5) / (tan * (W / H)) * (W / caja.w);
  const pose = poseCamara(p, u);
  const d = Math.max(dH, dW) * pose.dist;
  const az = THREE.MathUtils.degToRad(pose.az), el = THREE.MathUtils.degToRad(pose.el);
  return {
    pos: [Math.sin(az) * Math.cos(el) * d + pose.lat, Math.sin(el) * d + foco[1], Math.cos(az) * Math.cos(el) * d],
    mira: [foco[0] + pose.lat, foco[1], foco[2]],
    // Desplaza el lente para que el sujeto quede en el centro de su rectángulo del layout.
    offset: [W / 2 - caja.cx, H / 2 - caja.cy],
  };
}

/** Luz del plano (la misma en three.js y en Blender). */
export function luzPlano(p, u) {
  const luz = p.luz ?? { lado: 1, altura: 0.7, rimFuerza: 3, temperatura: "neutra" };
  const temp = { fria: "#DCE8FF", neutra: "#FFFFFF", calida: "#FFE6C7" }[luz.temperatura] ?? "#FFFFFF";
  const recorre = p.anim.secundarias?.includes("luz-recorre") || p.anim.tipo === "inclinacion-luz";
  const azLuz = recorre ? mezclar(-0.9, 0.9, ease("cubic-inout", u)) * luz.lado : 0.6 * luz.lado;
  return { luz, temp, azLuz, llave: [Math.sin(azLuz) * 4, 3 + luz.altura * 3, Math.cos(azLuz) * 4] };
}

/** Sujetos que Blender sabe armar (el resto de protagonistas cae a three.js). */
export const SUJETOS_BLENDER = new Set(["tazon-tinte", "tijeras", ...SUJETOS_DECLARATIVOS]);

/**
 * Pose y animación del sujeto protagonista en el tiempo t (s) del plano: grupo exterior
 * (posición y rotación XYZ de three.js), foco de la cámara y parámetros de la animación.
 * Devuelve null si el sujeto no está en SUJETOS_BLENDER.
 */
export function sujetoProtagonista(p, t, dur, u) {
  const m = p.modelo;
  const luz = p.luz ?? { lado: 1 };
  const yaw = THREE.MathUtils.degToRad(poseCamara(p, u).yaw);
  if (p.sujeto === "tazon-tinte") {
    // La brocha remueve la mezcla una sola vez a lo largo del plano.
    return { pos: [0, -m.alto * 0.6, 0], rot: [0, yaw * 0.5 + 0.4 * luz.lado, 0], foco: [0, -m.alto * 0.1, 0], anim: { mezcla: ease("cubic-inout", clamp(t / (dur * 0.9))) } };
  }
  if (p.sujeto === "tijeras") {
    // Se abren una vez y quedan entreabiertas: el gesto de cortar, sin repetirse.
    const abre = ease("back-suave", clamp((t - 0.2) / 0.9)) * (1 - 0.45 * ease("cubic-inout", clamp((t - 1.3) / 0.8)));
    return { pos: [0, 0, 0], rot: [0.35, -0.5 * luz.lado + yaw * 0.4, 0.95], foco: [0, 0, 0], anim: { abre } };
  }
  if (esDecl(p)) {
    // Recetas declarativas: el objeto apoya en el piso, gira con la cámara y anima sus grupos.
    const b = armadoDe(p); const suelo = -b.alto * 0.5;
    const giro = p.visual === "producto-cierre" ? 0.75 * luz.lado : 0.35 * luz.lado;
    return { pos: [0, suelo, 0], rot: [0, yaw * 0.5 + giro, 0], foco: [0, suelo + b.alto * 0.45, 0], anim: { grupos: gruposEn(p, b, t, dur) } };
  }
  return null;
}

// Estado de cada cuadro del Anuncio Pro 3D: cámara, sujeto, zonas y transición.
// Lo usan la escena (AnuncioPro3D.tsx) y el chequeo de encuadre (revisar-encuadre.mjs):
// lo que se revisa es exactamente lo que se pinta.
import * as THREE from "three";
import { LAYOUT, SEGURA, cajaEnPantalla, resolverCamara, rotacionSujeto } from "./encuadre.js";
import { TRANS_CUADROS, planoEn } from "./plan.js";

const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const resorte = (t) => { t = Math.min(1, Math.max(0, t)); return 1 - Math.exp(-6 * t) * Math.cos(9 * t); };
export const interseccion = (a, b) => ({ x0: Math.max(a.x0, b.x0), x1: Math.min(a.x1, b.x1), y0: Math.max(a.y0, b.y0), y1: Math.min(a.y1, b.y1) });
/** Transiciones que mueven la cámara en sus primeros cuadros (el sujeto puede salir a propósito). */
export const TRANS_MUEVEN = new Set(["whip-pan", "zoom-a-traves", "deslizar"]);

/** mitadDe(id) → medio tamaño del objeto normalizado. */
export function estadoCuadro(plan, f, mitadDe) {
  const t = f / plan.fps;
  const p = planoEn(plan, t);
  const u = Math.min(1, Math.max(0, (t - p.ini) / Math.max(0.01, p.fin - p.ini)));
  const lf = f - Math.round(p.ini * plan.fps);
  const lado = Math.sign(p.a0) || 1;
  const mitad = mitadDe(p.sujeto);
  const rel = rotacionSujeto({ plano: p.plano, lado, u, t, giroCompleto: p.giroCompleto });
  const relFijo = rotacionSujeto({ plano: p.plano, lado, u, t, giroCompleto: null });
  const lay = LAYOUT[p.layout];
  const zona = interseccion(lay.sujeto, SEGURA);
  const sol = resolverCamara({ mov: p.mov, u, t, a0: p.a0, mitad, rotRel: relFijo, zona, escala: 1 });
  const cam = sol.cam;
  // Entrada del sujeto: pequeño resorte de escala (en el cuadro 0 ya está casi completo).
  const escala = p.i === 0 ? 0.94 + 0.06 * ease(lf / 10) : 0.9 + 0.1 * resorte(lf / 9);
  // Transición: la cámara se mueve en los primeros cuadros del plano.
  const k = p.transicion && lf < TRANS_CUADROS ? Math.pow(1 - lf / TRANS_CUADROS, 2) : 0;
  if (k > 0 && TRANS_MUEVEN.has(p.transicion)) {
    if (p.transicion === "whip-pan") cam.rotateY(0.55 * k * (lado > 0 ? 1 : -1));
    if (p.transicion === "zoom-a-traves") cam.translateZ(-sol.distancia * 0.45 * k);
    if (p.transicion === "deslizar") cam.translateX(sol.distancia * 0.35 * k * -lado);
    cam.updateMatrixWorld();
  }
  const rot = { pitch: rel.pitch, yaw: sol.pose.az + rel.yaw, roll: rel.roll };
  const caja = cajaEnPantalla(cam, mitad, rot, escala);
  return {
    t, f, u, lf, plano: p, cam, caja, rot, rel, zona, texto: lay.texto, alinear: lay.alinear, objetivo: sol.objetivo,
    distancia: sol.distancia, pose: sol.pose, escala, k,
    girando: rel.girando,
    exento: rel.girando || (k > 0 && TRANS_MUEVEN.has(p.transicion)),
  };
}

/** Mezcla de color del "color script": frío y desaturado en la lucha, cálido desde el giro. */
export function calidez(plan, t) {
  if (plan.tGiro == null) return 0.6;
  return ease((t - plan.tGiro + 0.2) / 0.8);
}
export const mezclar = (a, b, k) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();

// Encuadre automático (fase A1). JS puro con three: lo usan la escena y el chequeo en Node,
// así lo que se revisa es exactamente lo que se renderiza.
// Idea: cada movimiento de cámara define ángulos, cuánto llena el sujeto su zona y el lente;
// la distancia y el desplazamiento de la cámara se calculan en cada cuadro para que la caja del
// sujeto proyectada en pantalla quede dentro de su zona (márgenes del 8 %, fuera del 20 % inferior
// y de la franja derecha de botones de TikTok).
import * as THREE from "three";

export const W = 1080, H = 1920;
/** Zona segura: 8 % de margen, sin el 20 % inferior ni la franja derecha (150 px) de botones. */
export const SEGURA = { x0: Math.round(W * 0.08), x1: W - 150, y0: Math.round(H * 0.08), y1: Math.round(H * 0.8) };

/** Layouts: zona reservada para el texto y zona del sujeto (nunca se pisan). */
export const LAYOUT = {
  "arriba-centro": { texto: { x0: 86, x1: 930, y0: 210, y1: 600 }, alinear: "centro", sujeto: { x0: 86, x1: 930, y0: 650, y1: 1536 } },
  "arriba-izquierda": { texto: { x0: 86, x1: 830, y0: 210, y1: 620 }, alinear: "izquierda", sujeto: { x0: 86, x1: 930, y0: 670, y1: 1536 } },
  "abajo-centro": { texto: { x0: 86, x1: 930, y0: 1110, y1: 1500 }, alinear: "centro", sujeto: { x0: 86, x1: 930, y0: 154, y1: 1060 } },
  "medio-izquierda": { texto: { x0: 86, x1: 640, y0: 230, y1: 720 }, alinear: "izquierda", sujeto: { x0: 250, x1: 930, y0: 770, y1: 1536 } },
  cta: { texto: { x0: 86, x1: 930, y0: 250, y1: 780 }, alinear: "centro", sujeto: { x0: 160, x1: 860, y0: 830, y1: 1500 } },
};

const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const suave = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };

/**
 * Pose de un movimiento en u ∈ [0,1]. Devuelve az/el (radianes), roll, fill (fracción de la zona
 * que ocupa el sujeto), fov (grados), ox/oy (desplazamiento dentro de la zona, en tercios) y
 * desenfoque (0–1, cuánto bokeh pide).
 */
export function poseMovimiento(mov, u, a0 = 0.4, t = 0) {
  const mano = { az: Math.sin(t * 1.7) * 0.012 + Math.sin(t * 3.1) * 0.006, el: Math.sin(t * 2.3) * 0.01 };
  let p = { az: a0, el: 0.12, roll: 0, fill: 0.78, fov: 32, ox: 0, oy: 0, desenfoque: 0.25 };
  const e = ease(u), s = suave(u);
  switch (mov) {
    case "orbita": p = { ...p, az: a0 - 0.55 + 1.1 * s, el: 0.18 }; break;
    case "dolly-in": p = { ...p, az: a0 + 0.15 * s, fill: lerp(0.6, 0.9, e) }; break;
    case "dolly-out": p = { ...p, az: a0 - 0.15 * s, fill: lerp(0.92, 0.66, s) }; break;
    case "grua-sube": p = { ...p, el: lerp(-0.2, 0.55, s), fill: lerp(0.72, 0.8, s) }; break;
    case "grua-baja": p = { ...p, el: lerp(0.65, 0.05, s), fill: 0.78 }; break;
    case "push-in": p = { ...p, fill: lerp(0.68, 0.95, e), roll: lerp(-0.03, 0.02, s) }; break;
    case "travelling": p = { ...p, az: a0 + 0.25 * s, ox: lerp(-0.8, 0.8, s), fill: 0.7 }; break;
    case "arco-bajo": p = { ...p, az: a0 - 0.4 + 0.8 * s, el: -0.22, fov: 38, fill: 0.82 }; break;
    case "espiral": p = { ...p, az: a0 - 0.7 + 1.4 * s, el: lerp(0.45, 0.02, s), fill: lerp(0.64, 0.86, s), roll: Math.sin(u * Math.PI) * 0.05 }; break;
    case "dolly-zoom": p = { ...p, fov: lerp(22, 52, s), fill: 0.8, az: a0 + 0.1 * s }; break;
    case "macro": p = { ...p, fov: 22, fill: lerp(0.94, 0.99, s), az: a0 - 0.12 + 0.24 * s, desenfoque: 0.9 }; break;
    case "rack-focus": p = { ...p, fill: 0.76, az: a0 + 0.2 * s, desenfoque: 0.7 }; break;
  }
  p.az += mano.az; p.el += mano.el;
  return p;
}

/**
 * Rotación del sujeto (en su propio eje Y) respecto a la cámara. Un objeto plano nunca pasa de ±30°
 * (no se ve de canto). Un giro completo y rápido (0,55 s) es la única excepción, y va marcado.
 */
export function rotacionSujeto({ plano, lado, u, t, giroCompleto }) {
  const base = plano ? lado * 0.18 : lado * 0.5;
  const amp = plano ? 0.25 : 0.3;
  let yaw = base + Math.sin(u * Math.PI * 0.9 + t * 0.3) * amp * 0.6;
  if (plano) yaw = Math.max(-0.52, Math.min(0.52, yaw)); // ±30°
  let girando = false;
  if (giroCompleto != null && t >= giroCompleto && t < giroCompleto + 0.55) {
    yaw += ease((t - giroCompleto) / 0.55) * Math.PI * 2;
    girando = true;
  }
  const pitch = plano ? -0.06 : 0.08 + Math.sin(t * 0.8) * 0.04;
  return { yaw, pitch, roll: plano ? 0 : Math.sin(t * 0.6) * 0.05, girando };
}

const _v = new THREE.Vector3();
/** Caja del objeto proyectada en píxeles (8 esquinas). */
export function cajaEnPantalla(cam, mitad, rot, escala = 1, pos = [0, 0, 0]) {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(rot.pitch, rot.yaw, rot.roll, "YXZ")), new THREE.Vector3(escala, escala, escala));
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
    _v.set(sx * mitad[0], sy * mitad[1], sz * mitad[2]).applyMatrix4(m).project(cam);
    const px = ((_v.x + 1) / 2) * W, py = ((1 - _v.y) / 2) * H;
    x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
  }
  return { x0, y0, x1, y1 };
}

/**
 * Resuelve la cámara para un cuadro. Devuelve { cam (PerspectiveCamera), caja (px), objetivo, distancia, pose, rot (giro del sujeto en el mundo) }.
 * zona: rectángulo en px donde debe quedar el sujeto. escala: escala del sujeto (entrada con resorte).
 */
export function resolverCamara({ mov, u, t, a0, mitad, rotRel, zona, escala = 1 }) {
  const pose = poseMovimiento(mov, u, a0, t);
  // El sujeto mira a la cámara: su giro en el mundo = ángulo de la cámara + giro relativo.
  const rot = { pitch: rotRel.pitch, yaw: pose.az + rotRel.yaw, roll: rotRel.roll };
  const cam = new THREE.PerspectiveCamera(pose.fov, W / H, 0.1, 200);
  const zw = zona.x1 - zona.x0, zh = zona.y1 - zona.y0;
  const tx = (zona.x0 + zona.x1) / 2 + pose.ox * zw / 6, ty = (zona.y0 + zona.y1) / 2 + pose.oy * zh / 6;
  const dir = new THREE.Vector3(Math.cos(pose.el) * Math.sin(pose.az), Math.sin(pose.el), Math.cos(pose.el) * Math.cos(pose.az));
  let d = 7, a = 0, b = 0, caja = null;
  const base = new THREE.PerspectiveCamera(pose.fov, W / H, 0.1, 200);
  for (let i = 0; i < 4; i++) {
    base.position.copy(dir).multiplyScalar(d);
    base.up.set(0, 1, 0);
    base.lookAt(0, 0, 0);
    base.rotateZ(pose.roll);
    base.updateMatrixWorld();
    const derecha = new THREE.Vector3().setFromMatrixColumn(base.matrixWorld, 0);
    const arriba = new THREE.Vector3().setFromMatrixColumn(base.matrixWorld, 1);
    cam.position.copy(base.position).addScaledVector(derecha, a).addScaledVector(arriba, b);
    cam.quaternion.copy(base.quaternion);
    cam.updateMatrixWorld();
    caja = cajaEnPantalla(cam, mitad, rot, escala);
    const bw = caja.x1 - caja.x0, bh = caja.y1 - caja.y0;
    const k = Math.max(bw / (pose.fill * zw), bh / (pose.fill * zh));
    d = Math.max(1.2, d * k);
    const wpp = (2 * d * Math.tan(THREE.MathUtils.degToRad(pose.fov) / 2)) / H;
    a += ((caja.x0 + caja.x1) / 2 - tx) * wpp;
    b -= ((caja.y0 + caja.y1) / 2 - ty) * wpp;
  }
  return { cam, caja, objetivo: [tx, ty], distancia: d, pose, rot };
}

/** Punto 3D a una distancia dada de la cámara que cae en el píxel (px, py). Para colocar el texto en la escena. */
export function puntoEnPantalla(cam, px, py, distancia) {
  const ndc = new THREE.Vector3((px / W) * 2 - 1, 1 - (py / H) * 2, 0.5).unproject(cam);
  const dirp = ndc.sub(cam.position).normalize();
  const adelante = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
  return cam.position.clone().addScaledVector(dirp, distancia / dirp.dot(adelante));
}
/** Píxeles por unidad de mundo a una distancia (para dar tamaño en px al texto 3D). */
export const pxPorUnidad = (cam, distancia) => H / (2 * distancia * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2));

// ───────── Chequeo de un cuadro ─────────
/**
 * Revisa el encuadre de un cuadro. Devuelve lista de fallas (texto) y medidas.
 * exento: true durante transiciones y giros completos (el sujeto puede salir a propósito).
 */
export function revisarCuadro({ caja, zona, texto, objetivo, plano, rot, girando, exento }) {
  const fallas = [];
  if (exento) return fallas;
  const m = 2; // tolerancia de redondeo en px
  if (caja.x0 < SEGURA.x0 - m || caja.x1 > SEGURA.x1 + m || caja.y0 < SEGURA.y0 - m || caja.y1 > SEGURA.y1 + m) fallas.push("recorte: el sujeto sale de la zona segura");
  if (caja.x0 < 0 || caja.x1 > W || caja.y0 < 0 || caja.y1 > H) fallas.push("recorte: el sujeto toca el borde del cuadro");
  const cx = (caja.x0 + caja.x1) / 2, cy = (caja.y0 + caja.y1) / 2;
  const zw = zona.x1 - zona.x0, zh = zona.y1 - zona.y0;
  if (Math.abs(cx - objetivo[0]) > zw * 0.06 || Math.abs(cy - objetivo[1]) > zh * 0.06) fallas.push("descentrado: el sujeto no está en su punto de la retícula");
  if (texto && !(caja.x1 <= texto.x0 || caja.x0 >= texto.x1 || caja.y1 <= texto.y0 || caja.y0 >= texto.y1)) fallas.push("solape: el texto pisa al sujeto");
  if (plano && !girando && Math.abs(rot.yaw) > THREE.MathUtils.degToRad(35)) fallas.push("de canto: objeto plano girado más de 35°");
  return fallas;
}

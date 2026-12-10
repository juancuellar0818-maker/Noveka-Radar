// Variación con semilla por video (fase A2). Elige paleta, material, set de objetos, guion de
// cámara, transiciones, layouts, entradas de texto y elemento hero. Reglas:
// - ninguna combinación paleta+material+hero se repite en los últimos 10 videos;
// - la similitud de elecciones contra cada uno de los últimos 10 no pasa de 20 % (si pasa, otra semilla).
import { CAMARAS, ENTRADAS, HEROES, LAYOUTS, MATERIALES, NICHOS, PALETAS, TRANSICIONES } from "./catalogo.js";

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const barajar = (arr, r) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

/** Elecciones para una semilla (sin mirar el historial). */
export function eleccionesDe(nicho, semilla, mes) {
  const n = NICHOS[nicho];
  if (!n) throw new Error(`Nicho desconocido: ${nicho}. Ver src/pro/catalogo.js`);
  const r = rng(semilla * 2654435761);
  const paletas = n.paletas.filter((p) => !PALETAS[p].temporada || PALETAS[p].temporada === mes);
  return {
    nicho, semilla,
    paleta: paletas[Math.floor(r() * paletas.length)],
    material: MATERIALES[Math.floor(r() * MATERIALES.length)],
    hero: HEROES[Math.floor(r() * HEROES.length)],
    objetos: barajar(n.objetos, r),
    camaras: barajar(CAMARAS, r),
    transiciones: barajar(TRANSICIONES, r),
    layouts: barajar(LAYOUTS, r).slice(0, 2),
    entradas: barajar(ENTRADAS, r),
    lado: r() < 0.5 ? -1 : 1, // hacia dónde mira el sujeto (3/4 izquierdo o derecho)
  };
}

const jac = (a, b) => { const A = new Set(a), Bs = new Set(b), u = new Set([...A, ...Bs]); let i = 0; for (const x of A) if (Bs.has(x)) i++; return u.size ? i / u.size : 0; };
const mismoOrden = (a, b, n) => { let s = 0; for (let i = 0; i < n; i++) if (a[i] === b[i]) s++; return s / n; };

/** Similitud (0–100) entre dos elecciones: qué tanto se van a parecer los videos antes de renderizar. */
export function similitudElecciones(x, y) {
  const partes = {
    paleta: x.paleta === y.paleta ? 1 : 0,
    material: x.material === y.material ? 1 : 0,
    hero: x.hero === y.hero ? 1 : 0,
    objetos: jac(x.objetos, y.objetos) * (x.nicho === y.nicho ? 1 : 0.5),
    camaras: mismoOrden(x.camaras, y.camaras, 6),
    transiciones: mismoOrden(x.transiciones, y.transiciones, 5),
    layouts: jac(x.layouts, y.layouts),
    entradas: mismoOrden(x.entradas, y.entradas, 6),
  };
  const pesos = { paleta: 0.18, material: 0.14, hero: 0.14, objetos: 0.2, camaras: 0.1, transiciones: 0.08, layouts: 0.08, entradas: 0.08 };
  return { total: 100 * Object.entries(partes).reduce((s, [k, v]) => s + v * pesos[k], 0), partes };
}

/**
 * Elige con semilla respetando la rotación. historial: elecciones de los últimos videos (más nuevo al final).
 * Devuelve { eleccion, intentos, contra: [{id, similitud}] }.
 */
export function elegir({ nicho, semilla, historial = [], fecha = new Date() }) {
  const mes = MESES[fecha.getMonth()];
  const ultimos = historial.slice(-10);
  const combos = new Set(ultimos.map((h) => `${h.paleta}|${h.material}|${h.hero}`));
  for (let k = 0; k < 400; k++) {
    const s = semilla + k * 7919;
    const e = eleccionesDe(nicho, s, mes);
    if (combos.has(`${e.paleta}|${e.material}|${e.hero}`)) continue;
    // Los 3 videos más recientes no comparten paleta ni hero (se ven seguidos en el perfil).
    const recientes = ultimos.slice(-3);
    if (recientes.some((h) => h.paleta === e.paleta || h.hero === e.hero)) continue;
    const contra = ultimos.map((h) => ({ id: h.id, similitud: Math.round(similitudElecciones(e, h).total) }));
    if (contra.some((c) => c.similitud > 20)) continue;
    return { eleccion: e, intentos: k + 1, contra };
  }
  throw new Error("No encontré una combinación nueva en 400 intentos: amplía paletas o heroes del nicho.");
}

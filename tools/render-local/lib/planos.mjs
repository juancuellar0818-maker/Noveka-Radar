// Qué planos 3D únicos lleva un video y con qué duración exacta (sale de la voz).
// Lo usan plano.mjs (a mano) y worker.mjs (automático).
import path from "node:path";
import { renderizar } from "./motor.mjs";

// Máximo de 3D único por plano. Medido en la RTX 4060: ~2,7 s de render por segundo de video,
// así que 2 planos de 6 s ≈ 35 s de render por video. Más largo no aporta: el plano 3D es el golpe.
export const MAX_SEG_PLANO = 6;
const ICONOS = ["chat", "calendario", "campana", "carrito", "engranaje"];

// Semilla estable a partir del id del trabajo (cada video sale distinto, y el mismo video siempre igual).
export function semillaDe(texto) {
  let h = 2166136261;
  for (const c of String(texto)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0) % 100000;
}

/**
 * escenas: [{ estilo, ini, fin }] en segundos (de la voz). estilo: hook|problema|giro|prueba|cierre.
 * estilo: { semilla, icono, luz1, luz2 } (del archivo del video).
 * Devuelve la lista de planos a renderizar: [{ id: "gancho"|"giro", cuadros, props }].
 */
export function planosDeVideo(escenas, estilo) {
  const out = [];
  const camaras = ["dolly", "orbita", "inclinacion"];
  for (const [id, est] of [["gancho", "hook"], ["giro", "giro"]]) {
    const e = escenas.find((x) => x.estilo === est);
    if (!e) continue;
    const seg = Math.min(MAX_SEG_PLANO, Math.max(1.2, e.fin - e.ini));
    const s = (estilo.semilla ?? 1) + (id === "giro" ? 17 : 0);
    out.push({
      id,
      segundos: +seg.toFixed(2),
      props: {
        tipo: id,
        cuadros: Math.round(seg * 30),
        semilla: s,
        icono: ICONOS.includes(estilo.icono) ? estilo.icono : "chat",
        luz1: estilo.luz1 ?? "#3B82F6",
        luz2: estilo.luz2 ?? "#F59E0B",
        camara: camaras[s % 3],
      },
    });
  }
  return out;
}

export async function renderPlano(plano, carpeta, alProgreso) {
  const salida = path.join(carpeta, `${plano.id}.mp4`);
  const seg = await renderizar({ id: "Plano3D", props: plano.props, salida, alProgreso });
  return { salida, segundos_render: +seg.toFixed(1) };
}

/** Escenas (estilo, ini, fin) desde un voz.json (tiempos por palabra) y la lista de estilos del video. */
export function escenasDesdeVoz(voz, estilos) {
  const n = estilos.length;
  const ini = (i) => {
    if (i <= 0) return 0;
    const w = voz.words.find((x) => x.scene === i);
    return w ? Math.max(0, w.start - 0.12) : (voz.durationSec * i) / n;
  };
  return estilos.map((estilo, i) => ({ estilo, ini: ini(i), fin: i >= n - 1 ? voz.durationSec + 0.9 : ini(i + 1) }));
}

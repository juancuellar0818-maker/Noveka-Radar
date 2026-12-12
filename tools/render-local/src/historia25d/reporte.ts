// Reporte del storyboard (corre en Node con esbuild): zonas, ángulos, % de tiempo con cámara en movimiento,
// plano quieto más largo, coherencia por beat, cambios de vista de cada personaje y transiciones.
import { calcularTiempos, camaraEn, chequearCoherencia, personajesEn, Storyboard } from "./storyboard";
import { vistaPorAngulo } from "./personaje2d";
import { recetaSet } from "./receta";

const FPS = 30;

export function reporte(sb: Storyboard) {
  const tm = calcularTiempos(sb);
  const n = Math.ceil(tm.total * FPS);
  let movimiento = 0, quieto = 0, quietoMax = 0, quietoDesde = 0, quietoMaxEn = 0;
  let prev: any = null;
  const vistas: Record<string, { cuadro: number; vista: string }[]> = {};
  const cambios: { t: number; quien: string; de: string; a: string; como: string }[] = [];
  const espaldas: { t: number; quien: string; grados: number }[] = [];
  const ultimo: Record<string, { vista: string; beat: number }> = {};
  for (let f = 0; f < n; f++) {
    const t = f / FPS;
    const { cam, beat } = camaraEn(sb, tm, t);
    if (prev) {
      const dp = Math.hypot(cam.pos[0] - prev.pos[0], cam.pos[1] - prev.pos[1], cam.pos[2] - prev.pos[2]);
      const dm = Math.hypot(cam.mira[0] - prev.mira[0], cam.mira[1] - prev.mira[1], cam.mira[2] - prev.mira[2]);
      const df = Math.abs(cam.fov - prev.fov);
      const mueve = dp > 0.0015 || dm > 0.003 || df > 0.02 || beat !== prev.beat;
      if (mueve) { movimiento++; quieto = 0; } else { if (quieto === 0) quietoDesde = t; quieto++; if (quieto > quietoMax) { quietoMax = quieto; quietoMaxEn = quietoDesde; } }
    }
    prev = { ...cam, beat };
    for (const p of personajesEn(sb, tm, t, cam)) {
      const v = vistaPorAngulo(p.rumbo, Math.atan2(cam.pos[0] - p.pos[0], cam.pos[2] - p.pos[2]));
      const vista = p.vista ?? v.vista;
      // solo cuenta si el personaje está dentro del cuadro (delante de la cámara y dentro del ángulo horizontal)
      const fw = [cam.mira[0] - cam.pos[0], cam.mira[2] - cam.pos[2]];
      const hp = [p.pos[0] - cam.pos[0], p.pos[2] - cam.pos[2]];
      const ang = Math.abs(Math.atan2(fw[0] * hp[1] - fw[1] * hp[0], fw[0] * hp[0] + fw[1] * hp[1])) * 180 / Math.PI;
      const hfov = 2 * Math.atan(Math.tan((cam.fov * Math.PI) / 360) * (9 / 16)) * 180 / Math.PI;
      const enCuadro = ang < hfov / 2 + 8;
      if (!enCuadro) continue;
      if (v.grados > 115) espaldas.push({ t: +t.toFixed(2), quien: p.quien as string, grados: Math.round(v.grados) });
      const u = ultimo[p.quien as string];
      if (u && u.vista !== vista) cambios.push({ t: +t.toFixed(2), quien: p.quien as string, de: u.vista, a: vista, como: u.beat !== beat ? "en el corte" : "en el movimiento" });
      ultimo[p.quien as string] = { vista, beat };
    }
  }
  // ángulos distintos: dirección de cámara al inicio y al final de cada beat, cuantizada (rumbo 20°, inclinación 10°, distancia 1 m)
  const angulos = new Set<string>();
  sb.beats.forEach((b, i) => {
    for (const u of [0.02, 0.5, 0.98]) {
      const t = tm.beats[i].a + u * (tm.beats[i].b - tm.beats[i].a);
      const { cam } = camaraEn(sb, tm, t);
      const d = [cam.mira[0] - cam.pos[0], cam.mira[1] - cam.pos[1], cam.mira[2] - cam.pos[2]];
      const yaw = Math.round((Math.atan2(d[0], d[2]) * 180) / Math.PI / 20);
      const pitch = Math.round((Math.atan2(d[1], Math.hypot(d[0], d[2])) * 180) / Math.PI / 10);
      angulos.add(`${b.zona}:${yaw}:${pitch}:${Math.round(cam.pos[1])}`);
    }
  });
  const zonas = new Set(sb.beats.flatMap((b) => [b.zona]));
  const zonasTodas = new Set(sb.beats.flatMap((b) => [b.zona, ...(b.zonasExtra ?? [])]));
  const palabras = tm.palabras.length;
  return {
    duracion_s: +tm.total.toFixed(2), cuadros: n, palabras, palabras_por_segundo: sb.palabrasPorSegundo,
    zonas_principales: [...zonas], zonas_visibles: [...zonasTodas], conteo_zonas: zonasTodas.size, conteo_angulos: angulos.size,
    camara_en_movimiento_pct: +((100 * movimiento) / Math.max(1, n - 1)).toFixed(1),
    plano_quieto_mas_largo_s: +(quietoMax / FPS).toFixed(2), plano_quieto_mas_largo_en_s: +quietoMaxEn.toFixed(2),
    transiciones: sb.beats.slice(0, -1).map((b, i) => ({ de: b.id, a: sb.beats[i + 1].id, tipo: b.transicion.tipo, t: +tm.beats[i].b.toFixed(2), desc: b.transicion.desc })),
    beats: sb.beats.map((b, i) => ({ id: b.id, desde: +tm.beats[i].a.toFixed(2), hasta: +tm.beats[i].b.toFixed(2), frase: b.frase, zona: b.zona, camara: b.camara.mov })),
    coherencia: chequearCoherencia(sb),
    cambios_de_vista: cambios,
    vistas_de_espalda: espaldas.length ? { cuadros: espaldas.length, primeros: espaldas.slice(0, 5) } : "ninguna",
    reglas: {
      zonas_minimo_4: zonasTodas.size >= 4,
      ningun_plano_quieto_mas_de_4s: quietoMax / FPS <= 4,
      sin_fundidos: sb.beats.every((b) => b.transicion.tipo !== ("fundido" as any)),
      duracion_35_45: tm.total >= 35 && tm.total <= 45,
    },
  };
}

// ───── ADN de la historia: lo que la hace distinta. Se compara con los últimos 10 videos. ─────
export type AdnHistoria = {
  nicho: string; semilla: number; receta: string; negocio: string;
  protagonista: string; reparto: string[];
  zonas: string[]; movimientos: string[]; transiciones: string[]; color: string[];
  expresiones: string[]; poses: string[]; props: string[]; duracion_s: number;
};

export function adnHistoria(sb: Storyboard): AdnHistoria {
  const tm = calcularTiempos(sb);
  const unicos = (xs: string[]) => [...new Set(xs)].sort();
  const pers = sb.beats.flatMap((b) => b.personajes);
  return {
    nicho: sb.nicho, semilla: sb.semilla, receta: recetaSet(sb.semilla, sb.receta).clave, negocio: sb.negocio,
    protagonista: sb.beats[0]?.personajes[0]?.quien ?? "",
    reparto: unicos(pers.map((p) => p.quien)),
    zonas: sb.beats.map((b) => b.zona),
    movimientos: sb.beats.map((b) => b.camara.mov),
    transiciones: sb.beats.map((b) => b.transicion.tipo),
    color: sb.beats.map((b) => b.hora),
    expresiones: unicos(pers.flatMap((p) => [p.expr, ...(p.cambios ?? []).map((c: any) => c.expr).filter(Boolean)])),
    poses: unicos(pers.flatMap((p) => [p.pose, ...(p.cambios ?? []).map((c: any) => c.pose).filter(Boolean)])),
    props: unicos(sb.beats.flatMap((b) => (b.set?.props ?? []).map((p) => p.tipo))),
    duracion_s: +tm.total.toFixed(1),
  };
}

/** Parecido por parte (0–100 %): secuencias por posición, conjuntos por Jaccard, valores por igualdad. */
export function compararAdn(a: AdnHistoria, b: AdnHistoria) {
  const sec = (x: string[], y: string[]) => { const n = Math.max(x.length, y.length); if (!n) return 0; let k = 0; for (let i = 0; i < n; i++) if (x[i] === y[i]) k++; return k / n; };
  const jac = (x: string[], y: string[]) => { const A = new Set(x), B = new Set(y); const i = [...A].filter((v) => B.has(v)).length; const u = new Set([...A, ...B]).size; return u ? i / u : 0; };
  const eq = (x: unknown, y: unknown) => (x === y ? 1 : 0);
  const partes: Record<string, number> = {
    nicho_y_set: (eq(a.nicho, b.nicho) + eq(a.receta, b.receta)) / 2,
    protagonista: eq(a.protagonista, b.protagonista),
    reparto: jac(a.reparto, b.reparto),
    zonas: sec(a.zonas, b.zonas),
    camara: sec(a.movimientos, b.movimientos),
    transiciones: sec(a.transiciones, b.transiciones),
    color_script: sec(a.color, b.color),
    gestos: (jac(a.expresiones, b.expresiones) + jac(a.poses, b.poses)) / 2,
    props: jac(a.props, b.props),
  };
  const pct = Object.fromEntries(Object.entries(partes).map(([k, v]) => [k, Math.round(v * 100)]));
  const repetidas = Object.entries(pct).filter(([, v]) => v > 20).map(([k]) => k);
  return { partes_pct: pct, promedio_pct: Math.round(Object.values(partes).reduce((s, v) => s + v, 0) / Object.keys(partes).length * 100), repetidas };
}

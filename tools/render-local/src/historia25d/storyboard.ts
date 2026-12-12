// Storyboard de las historias 2.5D: una fila por beat, tiempos desde el guion (sin voz: ~2,5 palabras/s),
// cámara con intención calculada a la duración exacta del plano (sin bucles), transiciones motivadas,
// color script por beat y estado del set y de los personajes en cada instante.
// Todo es puro y determinista: (storyboard, t) → estado del cuadro.
import { recetaSet } from "./receta";
import type { PoseCamara, Grado } from "./Escena25D";
import type { PersonajeEnSet } from "./Personaje3D";
import type { EstadoSet, Hora, Zona } from "./SetPanaderia";
import type { Expr, Look, Pose, Vista } from "./personaje2d";
import type { PropLocal } from "./PropsLocal";

type V3 = [number, number, number];

export type MovCamara =
  | "dolly-entrada" | "dolly-salida" | "truck" | "push-in" | "pull-out" | "grua" | "rack-focus" | "dolly-zoom" | "orbita" | "detalle";

export type CamaraBeat = {
  mov: MovCamara;
  desde: { pos: V3; mira: V3; fov: number };
  hasta: { pos: V3; mira: V3; fov: number };
  /** Foco (profundidad de campo). `focoHasta` + `focoEn` = rack focus dentro del plano. */
  foco?: V3; focoHasta?: V3; focoEn?: [number, number];
  desenfoque?: number;
  /** 0..1 cámara en mano sutil (estrés). */
  enMano?: number;
  /** Órbita: reemplaza desde/hasta.pos por un arco alrededor de `centro`. Ángulos en grados (0 = hacia +z). */
  orbita?: { centro: V3; radio: number; alto: number; angDesde: number; angHasta: number };
  /** Dolly zoom: el sujeto mantiene su tamaño mientras el fondo se comprime (fov desde→hasta) en `en`. */
  dollyZoom?: { sujeto: V3; en: [number, number] };
  /** Curva: "suave" (cubic-bezier 0.16,1,0.3,1 de Noveka), "entra-sale" o "lineal". */
  curva?: "suave" | "entra-sale" | "lineal";
};

export type CambioPersonaje = { palabra: string; nth?: number; expr?: Expr; pose?: Pose; mira?: number; vista?: Vista };

export type PersonajeBeat = {
  quien: string; pos: V3; posHasta?: V3; rumbo: number; rumboHasta?: number; expr: Expr; pose: Pose; mira?: number;
  caminando?: boolean; /** "camara": gira para mirar a cámara (cuarta pared). */ mirarCamara?: boolean;
  cambios?: CambioPersonaje[]; alto?: number;
};

export type PropSet =
  | { tipo: "servilleta"; pos: V3; rot?: number }
  | { tipo: "bandeja"; pos: V3; posHasta?: V3; quemado: number; rot?: number }
  | { tipo: "caja"; pos: V3; posHasta?: V3; rot?: number }
  | { tipo: "celular"; pos: V3; rot: V3; pantalla: "chat" | "pedidos"; brillo?: number };

export type Transicion = { tipo: "continua" | "puerta" | "vitrina" | "barrido" | "match" | "humo"; desc: string; dur?: number };

export type Beat = {
  id: string;
  frase: string;
  zona: Zona | string;
  zonasExtra?: (Zona | string)[];
  que: string;      // qué se ve
  porque: string;   // por qué (coherencia con la frase)
  hora: Hora;
  luz: string;
  camara: CamaraBeat;
  personajes: PersonajeBeat[];
  set?: Omit<EstadoSet, "t" | "hora"> & { hornoQuemadoDesde?: string; fallaDesde?: string; falla?: number; props?: (PropSet | PropLocal)[] };
  grado: Grado;
  /** Transición HACIA el beat siguiente. */
  transicion: Transicion;
  /** Dónde van los subtítulos para no tapar caras ni el objeto clave. */
  subtitulo?: "arriba" | "abajo" | "centro";
};

export type Storyboard = {
  id: string; nicho: string; titulo: string; negocio: string; semilla: number;
  /** Clave de la receta del set (menta, terracota, amarillo-pueblo, durazno); si falta, sale de la semilla. */
  receta?: string;
  palabrasPorSegundo: number; pausaFrase: number; entrada: number; cola: number;
  beats: Beat[];
  /** Lote de 15: kit del set genérico (SetLocal), reparto propio, voz real (ElevenLabs) y música. */
  kit?: string;
  reparto?: Record<string, Look>;
  voz?: { archivo: string; words: { w: string; start: number; end: number; scene: number }[] };
  musica?: { archivo: string; volumen: number };
};

// ───── tiempos desde el guion ─────
export type PalabraT = { w: string; a: number; b: number; beat: number };
export type Tiempos = { palabras: PalabraT[]; beats: { a: number; b: number; fraseA: number; fraseB: number }[]; total: number };

const limpiar = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zñ0-9]/g, "");

/** Reparte el tiempo de cada frase entre sus palabras según su largo (las cortas duran menos). */
export function calcularTiempos(sb: Storyboard): Tiempos {
  if (sb.voz) return tiemposDeVoz(sb);
  const palabras: PalabraT[] = [];
  const beats: Tiempos["beats"] = [];
  let t = sb.entrada;
  sb.beats.forEach((b, i) => {
    const ws = b.frase.split(/\s+/).filter(Boolean);
    const dur = ws.length / sb.palabrasPorSegundo;
    const pesos = ws.map((w) => limpiar(w).length + 2);
    const total = pesos.reduce((x, y) => x + y, 0);
    const a0 = t;
    let c = t;
    ws.forEach((w, k) => { const d = (dur * pesos[k]) / total; palabras.push({ w, a: c, b: c + d, beat: i }); c += d; });
    const fin = c;
    beats.push({ a: i === 0 ? 0 : a0 - sb.pausaFrase / 2, b: 0, fraseA: a0, fraseB: fin });
    t = fin + sb.pausaFrase;
  });
  const total = t - sb.pausaFrase + sb.cola;
  beats.forEach((b, i) => { b.b = i < beats.length - 1 ? beats[i + 1].a : total; });
  return { palabras, beats, total };
}

/** Tiempos desde la voz real: cada palabra con su inicio y fin; el corte entre beats cae en la mitad del silencio. */
function tiemposDeVoz(sb: Storyboard): Tiempos {
  const off = sb.entrada;
  const palabras: PalabraT[] = sb.voz!.words.map((w) => ({ w: w.w, a: w.start + off, b: w.end + off, beat: w.scene }));
  const beats: Tiempos["beats"] = sb.beats.map((_, i) => {
    const ws = palabras.filter((p) => p.beat === i);
    return { a: 0, b: 0, fraseA: ws[0]?.a ?? 0, fraseB: ws[ws.length - 1]?.b ?? 0 };
  });
  beats.forEach((b, i) => { b.a = i === 0 ? 0 : (beats[i - 1].fraseB + b.fraseA) / 2; });
  const total = beats[beats.length - 1].fraseB + sb.cola;
  beats.forEach((b, i) => { b.b = i < beats.length - 1 ? beats[i + 1].a : total; });
  return { palabras, beats, total };
}

export function tiempoPalabra(tm: Tiempos, beat: number, palabra: string, nth = 0): number {
  const hits = tm.palabras.filter((p) => p.beat === beat && limpiar(p.w) === limpiar(palabra));
  const h = hits[Math.min(nth, hits.length - 1)];
  return h ? h.a : tm.beats[beat].a;
}

// ───── curvas ─────
function bezier(x1: number, y1: number, x2: number, y2: number) {
  return (x: number) => {
    let t = x;
    for (let i = 0; i < 8; i++) {
      const cx = 3 * x1 * t * (1 - t) ** 2 + 3 * x2 * t * t * (1 - t) + t ** 3 - x;
      const d = 3 * x1 * (1 - t) ** 2 + 6 * (x2 - x1) * t * (1 - t) + 3 * (1 - x2) * t * t;
      if (Math.abs(d) < 1e-6) break;
      t -= cx / d;
    }
    t = Math.max(0, Math.min(1, t));
    return 3 * y1 * t * (1 - t) ** 2 + 3 * y2 * t * t * (1 - t) + t ** 3;
  };
}
const SUAVE = bezier(0.16, 1, 0.3, 1);
const ENTRA_SALE = bezier(0.45, 0, 0.55, 1);
const curva = (c: CamaraBeat["curva"], u: number) => (c === "lineal" ? u : c === "entra-sale" ? ENTRA_SALE(u) : SUAVE(u));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// ───── cámara ─────
const BARRIDO = 0.22; // s a cada lado del corte en un whip pan
const BARRIDO_GRADOS = 75;

function rotarMira(pos: V3, mira: V3, grados: number): V3 {
  const dx = mira[0] - pos[0], dz = mira[2] - pos[2];
  const a = (grados * Math.PI) / 180;
  return [pos[0] + dx * Math.cos(a) - dz * Math.sin(a), mira[1], pos[2] + dx * Math.sin(a) + dz * Math.cos(a)];
}

export function camaraBeat(c: CamaraBeat, u: number, t: number): PoseCamara {
  const k = curva(c.curva, u);
  let pos = lerp3(c.desde.pos, c.hasta.pos, k);
  let mira = lerp3(c.desde.mira, c.hasta.mira, k);
  let fov = lerp(c.desde.fov, c.hasta.fov, k);
  if (c.orbita) {
    const o = c.orbita;
    const a = (lerp(o.angDesde, o.angHasta, k) * Math.PI) / 180;
    pos = [o.centro[0] + Math.sin(a) * o.radio, o.alto, o.centro[2] + Math.cos(a) * o.radio];
  }
  if (c.dollyZoom) {
    const [i0, i1] = c.dollyZoom.en;
    const kz = ENTRA_SALE(clamp01((u - i0) / (i1 - i0)));
    const s = c.dollyZoom.sujeto;
    const f0 = c.desde.fov, f1 = c.hasta.fov;
    fov = lerp(f0, f1, kz);
    // distancia que mantiene el tamaño del sujeto: d = d0 * tan(f0/2) / tan(f/2)
    const base = c.desde.pos;
    const dir = [base[0] - s[0], base[1] - s[1], base[2] - s[2]];
    const d0 = Math.hypot(dir[0], dir[1], dir[2]);
    const d = d0 * Math.tan((f0 * Math.PI) / 360) / Math.tan((fov * Math.PI) / 360);
    pos = [s[0] + (dir[0] / d0) * d, s[1] + (dir[1] / d0) * d, s[2] + (dir[2] / d0) * d];
    mira = s;
  }
  let foco = c.foco ?? mira;
  if (c.focoHasta) {
    const [a, b] = c.focoEn ?? [0.35, 0.65];
    foco = lerp3(c.foco ?? mira, c.focoHasta, ENTRA_SALE(clamp01((u - a) / (b - a))));
  }
  let roll = 0;
  if (c.enMano) {
    const m = c.enMano;
    pos = [pos[0] + m * (0.018 * Math.sin(t * 1.3) + 0.009 * Math.sin(t * 3.7 + 1)), pos[1] + m * (0.014 * Math.sin(t * 1.9 + 2) + 0.007 * Math.sin(t * 4.3)), pos[2] + m * 0.01 * Math.sin(t * 1.1 + 3)];
    mira = [mira[0] + m * 0.02 * Math.sin(t * 1.6 + 4), mira[1] + m * 0.016 * Math.sin(t * 2.3 + 5), mira[2]];
    roll = m * 0.012 * Math.sin(t * 1.2 + 6);
  }
  return { pos, mira, fov, foco, desenfoque: c.desenfoque, roll };
}

/** Pose de cámara en el instante t (incluye whip pans entre beats). Devuelve también el desenfoque de movimiento 0..1. */
export function camaraEn(sb: Storyboard, tm: Tiempos, t: number): { cam: PoseCamara; beat: number; u: number; barrido: number } {
  const i = beatEn(tm, t);
  const b = sb.beats[i];
  const { a, b: fin } = tm.beats[i];
  const u = clamp01((t - a) / (fin - a));
  const cam = camaraBeat(b.camara, u, t);
  let barrido = 0;
  // cola de un whip pan (sale de este beat)
  if (b.transicion.tipo === "barrido" && i < sb.beats.length - 1 && t > fin - BARRIDO) {
    const k = clamp01((t - (fin - BARRIDO)) / BARRIDO);
    cam.mira = rotarMira(cam.pos, cam.mira, -BARRIDO_GRADOS * k * k);
    barrido = k;
  }
  // cabeza de un whip pan (entra a este beat)
  if (i > 0 && sb.beats[i - 1].transicion.tipo === "barrido" && t < a + BARRIDO) {
    const k = clamp01((t - a) / BARRIDO);
    cam.mira = rotarMira(cam.pos, cam.mira, BARRIDO_GRADOS * (1 - k) ** 2);
    barrido = 1 - k;
  }
  return { cam, beat: i, u, barrido };
}

export function beatEn(tm: Tiempos, t: number) {
  let i = 0;
  while (i < tm.beats.length - 1 && t >= tm.beats[i + 1].a) i++;
  return i;
}

/** Color script: el grado se mezcla con el beat vecino en 0,6 s alrededor del corte. */
export function gradoEn(sb: Storyboard, tm: Tiempos, t: number): Grado {
  const i = beatEn(tm, t);
  const g = sb.beats[i].grado;
  const MEZ = 0.6;
  const fin = tm.beats[i].b;
  if (i < sb.beats.length - 1 && t > fin - MEZ / 2) {
    const k = clamp01((t - (fin - MEZ / 2)) / MEZ) * 0.5;
    const n = sb.beats[i + 1].grado;
    return { sat: lerp(g.sat, n.sat, k), calidez: lerp(g.calidez, n.calidez, k), brillo: lerp(g.brillo, n.brillo, k), contraste: lerp(g.contraste, n.contraste, k) };
  }
  const ini = tm.beats[i].a;
  if (i > 0 && t < ini + MEZ / 2) {
    const k = 0.5 + clamp01((t - ini) / (MEZ / 2)) * 0.5;
    const p = sb.beats[i - 1].grado;
    return { sat: lerp(p.sat, g.sat, k), calidez: lerp(p.calidez, g.calidez, k), brillo: lerp(p.brillo, g.brillo, k), contraste: lerp(p.contraste, g.contraste, k) };
  }
  return g;
}

/** Personajes del beat en el instante t: posición, rumbo, expresión y pose (cambian en la palabra exacta). */
export function personajesEn(sb: Storyboard, tm: Tiempos, t: number, cam: PoseCamara): PersonajeEnSet[] {
  const i = beatEn(tm, t);
  const b = sb.beats[i];
  const { a, b: fin } = tm.beats[i];
  const u = clamp01((t - a) / (fin - a));
  const k = ENTRA_SALE(u);
  return b.personajes.map((p) => {
    let expr = p.expr, pose = p.pose, mira = p.mira, vista: Vista | undefined;
    let desdePose = -99;
    for (const c of p.cambios ?? []) {
      const tc = tiempoPalabra(tm, i, c.palabra, c.nth ?? 0);
      if (t >= tc) { if (c.expr) expr = c.expr; if (c.pose && c.pose !== pose) { pose = c.pose; desdePose = tc; } if (c.mira !== undefined) mira = c.mira; if (c.vista) vista = c.vista; }
    }
    const pos = p.posHasta ? lerp3(p.pos, p.posHasta, k) : p.pos;
    let rumbo = p.rumboHasta !== undefined ? lerp(p.rumbo, p.rumboHasta, k) : p.rumbo;
    if (p.mirarCamara) rumbo = Math.atan2(cam.pos[0] - pos[0], cam.pos[2] - pos[2]);
    const gesto = clamp01((t - desdePose) / 0.35);
    const caminando = !!p.caminando && u > 0.02 && u < 0.98;
    return { quien: p.quien, pos, rumbo, expr, pose, mira, vista, gesto, caminando, alto: p.alto, visema: "X" } as PersonajeEnSet;
  });
}

export function setEn(sb: Storyboard, tm: Tiempos, t: number): EstadoSet & { props?: PropSet[] } {
  const i = beatEn(tm, t);
  const b = sb.beats[i];
  const s = b.set ?? {};
  let hornoQuemado = s.hornoQuemado ?? 0;
  if (s.hornoQuemadoDesde) {
    const tc = tiempoPalabra(tm, i, s.hornoQuemadoDesde);
    hornoQuemado = clamp01((t - tc) / 0.8) * (s.hornoQuemado ?? 1);
  }
  let falla = s.falla ?? 0;
  if (s.fallaDesde) falla = clamp01((t - tiempoPalabra(tm, i, s.fallaDesde)) / 1.0) * (s.falla ?? 1);
  const { a, b: fin } = tm.beats[i];
  let k = ENTRA_SALE(clamp01((t - a) / (fin - a)));
  // si el beat tiene una palabra de arranque (abrir el horno), los props se mueven desde esa palabra
  const desde = s.fallaDesde ?? s.hornoQuemadoDesde;
  if (desde) k = ENTRA_SALE(clamp01((t - tiempoPalabra(tm, i, desde)) / 0.9));
  const props = (s.props ?? []).map((p) => ("posHasta" in p && p.posHasta ? { ...p, pos: lerp3(p.pos, p.posHasta, k) } : p)) as PropSet[];
  return { ...s, t, hora: b.hora, hornoQuemado, falla, kit: sb.kit, nombre: sb.negocio, props, receta: recetaSet(sb.semilla, sb.receta) } as any;
}

// ───── chequeos (para el reporte) ─────
/** Palabras de la frase que obligan a una zona (coherencia entre lo que se dice y lo que se ve). */
export const PALABRAS_ZONA: Record<string, Zona[]> = {
  horno: ["horno", "equipo" as Zona], olla: ["equipo" as Zona], nevera: ["vitrina", "equipo" as Zona], bandeja: ["horno", "mostrador"], calle: ["calle"], esquina: ["calle"], puerta: ["entrada", "calle"],
  vitrina: ["vitrina"], servilleta: ["mostrador"], caja: ["mostrador", "vitrina"], estanteria: ["estanteria"], trastienda: ["trastienda"],
};

export function chequearCoherencia(sb: Storyboard) {
  return sb.beats.map((b) => {
    const ws = b.frase.split(/\s+/).map(limpiar);
    const zonas = [b.zona, ...(b.zonasExtra ?? [])];
    const exigidas = ws.flatMap((w) => (PALABRAS_ZONA[w] ? [{ palabra: w, zonas: PALABRAS_ZONA[w] }] : []));
    const fallas = exigidas.filter((e) => !e.zonas.some((z) => zonas.includes(z)));
    return { beat: b.id, frase: b.frase, zona: zonas.join(" + "), porque: b.porque, ok: fallas.length === 0, fallas: fallas.map((f) => `"${f.palabra}" pide ${f.zonas.join("/")}`) };
  });
}
